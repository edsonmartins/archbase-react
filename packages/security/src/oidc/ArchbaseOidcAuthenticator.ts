import { ARCHBASE_IOC_API_TYPE, IOCContainer } from '@archbase/core';
import type { ArchbaseRemoteApiClient } from '@archbase/data';
import { ArchbaseAccessToken } from '../ArchbaseAccessToken';
import { ArchbaseAuthenticator } from '../ArchbaseAuthenticator';
import { ArchbaseTenantManager } from '../ArchbaseTenantManager';
import { decodeJWT } from '../oauth2/decodeJWT';
import { FetchError } from '../oauth2/errors';
import { postWithXForm } from '../oauth2/httpUtils';
import { generateCodeChallenge, generateRandomString } from '../oauth2/pkceUtils';

/**
 * `exchange`: o token do IdP é trocado em `/api/v1/auth/oidc/exchange` por uma sessão local curta do
 * Archbase (exige `archbase.security.oidc.exchange.enabled=true`). `direct`: o token do IdP vai direto
 * no `Authorization` das chamadas à API.
 */
export type ArchbaseOidcMode = 'exchange' | 'direct';

export interface ArchbaseOidcConfig {
	/** Emissor do IdP. Com ele, os endpoints não informados vêm de `/.well-known/openid-configuration`. */
	issuer?: string;
	authorizationEndpoint?: string;
	tokenEndpoint?: string;
	/** Usado no logout quando o backend não devolve `end_session_endpoint`. */
	endSessionEndpoint?: string;
	clientId: string;
	redirectUri: string;
	/** Para onde o IdP volta depois do logout. Padrão: a origem da aplicação. */
	postLogoutRedirectUri?: string;
	/** Padrão `['openid', 'profile', 'email']`. Para receber refresh token, quase sempre `offline_access`. */
	scopes?: string[];
	/** Padrão `exchange`. */
	mode?: ArchbaseOidcMode;
	/** Parâmetros a mais na URL de autorização (ex.: `audience` do Auth0). */
	extraAuthParams?: Record<string, string>;
	/** Cliente HTTP da API. Padrão: o registrado no IoC (`ARCHBASE_IOC_API_TYPE.ApiClient`). */
	apiClient?: ArchbaseRemoteApiClient;
	/**
	 * Onde guardar os tokens do IdP. Padrão `sessionStorage`: o refresh token do IdP é de longa duração e, no
	 * `localStorage`, sobrevive ao fechar o navegador ao alcance de qualquer XSS. O custo é cada aba ter a própria
	 * sessão do IdP; passe `localStorage` para compartilhá-la entre abas.
	 */
	storage?: Storage;
	/** Padrão `true`: depois do logout, leva o navegador ao `end_session_endpoint` do IdP. */
	redirectOnLogout?: boolean;
	/** Antecedência (s) com que o token do IdP é considerado vencido. Padrão 30. */
	expirationThreshold?: number;
	exchangeEndpoint?: string;
	logoutEndpoint?: string;
	/** Logout das sessões locais emitidas pela troca. */
	localLogoutEndpoint?: string;
}

export interface ArchbaseOidcBeginLoginOptions {
	/** Para onde voltar depois do callback. Padrão: a URL atual. */
	returnTo?: string;
	loginHint?: string;
	/** `login`, `consent`, `select_account`... */
	prompt?: string;
	extraParams?: Record<string, string>;
}

export interface ArchbaseOidcLoginResult {
	token: ArchbaseAccessToken;
	username: string;
	returnTo?: string;
}

/** Tokens do IdP guardados pelo autenticador. */
export interface ArchbaseOidcSession {
	access_token: string;
	refresh_token?: string;
	id_token?: string;
	/** Época em segundos. */
	expires_at?: number;
	scope?: string;
}

/**
 * Valor posto em `refresh_token` do {@link ArchbaseAccessToken} devolvido por este autenticador. O
 * `useArchbaseAuthenticationManager` só renova quando há refresh token; com ele, a renovação chega a
 * {@link ArchbaseOidcAuthenticator.refreshToken}, que renova com o IdP — e nunca chama o
 * `/refresh-token` do Archbase, que não conhece estas sessões.
 */
export const ARCHBASE_OIDC_SESSION_MARKER = 'archbase-oidc-session';

const CHAVE_SESSAO = 'archbase_oidc_session';
const CHAVE_PKCE = 'archbase_oidc_pkce';

/** Erro do fluxo OIDC, com o código do IdP (`error`) ou do backend (`code`). */
export class ArchbaseOidcError extends Error {
	readonly code: string;
	readonly status?: number;

	constructor(code: string, message: string, status?: number) {
		super(message);
		this.name = 'ArchbaseOidcError';
		this.code = code;
		this.status = status;
	}
}

interface Pendente {
	state: string;
	nonce: string;
	verifier: string;
	returnTo?: string;
}

interface Descoberta {
	authorization_endpoint?: string;
	token_endpoint?: string;
	end_session_endpoint?: string;
}

/**
 * Callbacks em curso, por `code`. O código de autorização vale uma vez: no StrictMode o efeito roda
 * duas vezes, e a segunda troca seria recusada pelo IdP — e apagaria a sessão que a primeira gravou.
 */
const conclusoesEmCurso = new Map<string, Promise<ArchbaseOidcLoginResult>>();

/**
 * Autenticador para IdP externo (ArchGuard, Keycloak, Entra ID, Auth0, Okta) com Authorization Code +
 * PKCE, ligado ao `archbase-security-oidc` do backend.
 *
 * <p>O login não passa por usuário e senha: {@link beginLogin} leva o navegador ao IdP e
 * {@link completeLogin} (ou o componente `ArchbaseOidcCallback`) conclui na volta. Por isso `login`,
 * `sendResetPasswordEmail` e `resetPassword` são recusados — a senha é do IdP.
 *
 * <p>Renovação: {@link refreshToken} troca de novo o token do IdP enquanto ele vale e, vencido, renova
 * com o refresh token do IdP. Sem refresh token do IdP (escopo `offline_access` ausente), a sessão
 * acaba quando o token do IdP vence.
 */
export class ArchbaseOidcAuthenticator implements ArchbaseAuthenticator {
	private readonly config: ArchbaseOidcConfig;
	private descoberta?: Promise<Descoberta>;

	constructor(config: ArchbaseOidcConfig) {
		if (!config?.clientId || !config?.redirectUri) {
			throw new Error('ArchbaseOidcAuthenticator: clientId e redirectUri são obrigatórios');
		}
		if (!config.issuer && (!config.authorizationEndpoint || !config.tokenEndpoint)) {
			throw new Error('ArchbaseOidcAuthenticator: informe issuer, ou authorizationEndpoint e tokenEndpoint');
		}
		this.config = config;
	}

	get mode(): ArchbaseOidcMode {
		return this.config.mode ?? 'exchange';
	}

	// --- ArchbaseAuthenticator ------------------------------------------------------------

	login(_username: string, _password: string): Promise<ArchbaseAccessToken> {
		return Promise.reject(
			new ArchbaseOidcError('UNSUPPORTED', 'O login é feito no provedor de identidade: use beginLogin()'),
		);
	}

	sendResetPasswordEmail(_email: string): Promise<void> {
		return Promise.reject(
			new ArchbaseOidcError('UNSUPPORTED', 'A senha é gerenciada pelo provedor de identidade'),
		);
	}

	resetPassword(_email: string, _passwordResetToken: string, _newPassword: string): Promise<void> {
		return Promise.reject(
			new ArchbaseOidcError('UNSUPPORTED', 'A senha é gerenciada pelo provedor de identidade'),
		);
	}

	/**
	 * Renova a sessão sem o `/refresh-token` do Archbase. `exchange`: troca de novo o token do IdP
	 * enquanto ele vale; vencido (ou recusado), renova no IdP e troca. `direct`: renova no IdP.
	 */
	async refreshToken(refresh_token: string): Promise<ArchbaseAccessToken> {
		if (refresh_token !== ARCHBASE_OIDC_SESSION_MARKER) {
			throw new ArchbaseOidcError('NOT_AN_OIDC_SESSION', 'Esta sessão não foi aberta pelo provedor de identidade');
		}
		const sessao = this.getSession();
		if (!sessao) {
			throw new ArchbaseOidcError('LOGIN_REQUIRED', 'Sessão do provedor de identidade não encontrada');
		}
		if (this.mode === 'exchange' && !this.idpTokenExpired(sessao)) {
			try {
				return await this.exchange(sessao);
			} catch (error) {
				// Token do IdP revogado ou vencido antes do previsto: uma renovação no IdP e nova troca.
				if (!(error instanceof ArchbaseOidcError) || error.status !== 401 || !sessao.refresh_token) {
					throw error;
				}
			}
		}
		if (this.mode === 'direct' && !sessao.refresh_token && !this.idpTokenExpired(sessao)) {
			// Sem refresh token do IdP, o token atual segue até vencer; depois disso, só um novo login.
			return this.toArchbaseToken(sessao);
		}
		const renovada = await this.refreshAtIdp(sessao);
		return this.toArchbaseToken(renovada);
	}

	// --- Login ----------------------------------------------------------------------------

	/** URL de autorização; grava `state`, `nonce` e o `code_verifier` no `sessionStorage`. */
	async buildAuthorizationUrl(options: ArchbaseOidcBeginLoginOptions = {}): Promise<string> {
		const { authorization_endpoint } = await this.endpoints();
		if (!authorization_endpoint) {
			throw new ArchbaseOidcError('CONFIGURATION', 'authorization_endpoint não encontrado');
		}
		const pendente: Pendente = {
			state: generateRandomString(32),
			nonce: generateRandomString(32),
			verifier: generateRandomString(96),
			returnTo: options.returnTo ?? currentUrl(),
		};
		sessionStorage.setItem(CHAVE_PKCE, JSON.stringify(pendente));
		const params = new URLSearchParams({
			response_type: 'code',
			client_id: this.config.clientId,
			redirect_uri: this.config.redirectUri,
			scope: (this.config.scopes ?? ['openid', 'profile', 'email']).join(' '),
			state: pendente.state,
			nonce: pendente.nonce,
			code_challenge: await generateCodeChallenge(pendente.verifier),
			code_challenge_method: 'S256',
			...this.config.extraAuthParams,
			...options.extraParams,
		});
		if (options.loginHint) params.set('login_hint', options.loginHint);
		if (options.prompt) params.set('prompt', options.prompt);
		const separador = authorization_endpoint.includes('?') ? '&' : '?';
		return `${authorization_endpoint}${separador}${params.toString()}`;
	}

	/** Leva o navegador ao IdP. */
	async beginLogin(options: ArchbaseOidcBeginLoginOptions = {}): Promise<void> {
		window.location.assign(await this.buildAuthorizationUrl(options));
	}

	/**
	 * Conclui o login na volta do IdP: confere `state` e `nonce`, troca o código por tokens no IdP e,
	 * no modo `exchange`, pelo token local do Archbase. Quem chama grava o token no
	 * `ArchbaseTokenManager` (o `ArchbaseOidcCallback` faz isso).
	 */
	completeLogin(url: string = window.location.href): Promise<ArchbaseOidcLoginResult> {
		const params = new URL(url).searchParams;
		const code = params.get('code');
		if (code && conclusoesEmCurso.has(code)) {
			return conclusoesEmCurso.get(code)!;
		}
		const conclusao = this.concluir(params);
		if (code) {
			conclusoesEmCurso.set(code, conclusao);
			conclusao.catch(() => conclusoesEmCurso.delete(code));
		}
		return conclusao;
	}

	private async concluir(params: URLSearchParams): Promise<ArchbaseOidcLoginResult> {
		const erro = params.get('error');
		if (erro) {
			throw new ArchbaseOidcError(erro, params.get('error_description') ?? erro);
		}
		const code = params.get('code');
		if (!code) {
			throw new ArchbaseOidcError('INVALID_CALLBACK', 'Retorno do provedor sem o parâmetro "code"');
		}
		const bruto = sessionStorage.getItem(CHAVE_PKCE);
		const pendente: Pendente | null = bruto ? safeParse(bruto) : null;
		if (!pendente || params.get('state') !== pendente.state) {
			throw new ArchbaseOidcError(
				'INVALID_STATE',
				'O retorno do provedor não corresponde a um login iniciado neste navegador',
			);
		}
		sessionStorage.removeItem(CHAVE_PKCE);

		const { token_endpoint } = await this.endpoints();
		const resposta = await this.postToken(token_endpoint, {
			grant_type: 'authorization_code',
			code,
			client_id: this.config.clientId,
			redirect_uri: this.config.redirectUri,
			code_verifier: pendente.verifier,
		});
		const sessao = toSession(resposta);
		if (sessao.id_token) {
			const claims = safeDecode(sessao.id_token);
			if (claims?.nonce !== pendente.nonce) {
				throw new ArchbaseOidcError('INVALID_NONCE', 'O id_token não corresponde a este login');
			}
		}
		this.saveSession(sessao);
		try {
			const token = await this.toArchbaseToken(sessao);
			return { token, username: this.usernameOf(sessao, token), returnTo: pendente.returnTo };
		} catch (error) {
			this.clearSession();
			throw error;
		}
	}

	// --- Logout ---------------------------------------------------------------------------

	/**
	 * Encerra a sessão: no modo `exchange`, revoga a sessão local recebida (`localAccessToken`); revoga
	 * o token do IdP nesta aplicação (`/api/v1/auth/oidc/logout`); apaga os tokens do IdP e, com
	 * `redirectOnLogout`, leva o navegador ao `end_session_endpoint`.
	 *
	 * <p>O redirecionamento é agendado (`setTimeout`), para que quem chamou limpe o próprio estado
	 * (`logout()` do `useArchbaseAuthenticationManager`) logo depois do `await`. Falha de rede nas
	 * revogações não impede a limpeza local.
	 *
	 * Chamado pelo `logout()` do `useArchbaseAuthenticationManager` com o token da sessão, sem esperar.
	 */
	async logout(localAccessToken?: string): Promise<void> {
		await this.logoutWithResult(localAccessToken);
	}

	/**
	 * O mesmo que {@link logout}, devolvendo a URL de logout no IdP, quando houver.
	 */
	async logoutWithResult(
		localAccessToken?: string | { access_token?: string } | null,
	): Promise<{ endSessionUrl?: string }> {
		const sessao = this.getSession();
		const local = typeof localAccessToken === 'string' ? localAccessToken : localAccessToken?.access_token;
		let endSession: string | undefined;

		if (this.mode === 'exchange' && local && local !== sessao?.access_token) {
			await this.api()
				.postNoConvertId(
					this.config.localLogoutEndpoint ?? '/api/v1/auth/logout',
					{},
					{ ...this.tenantHeaders(), Authorization: `Bearer ${local}` },
					true,
				)
				.catch(() => undefined);
		}
		if (sessao?.access_token) {
			const resposta: any = await this.api()
				.postNoConvertId(
					this.config.logoutEndpoint ?? '/api/v1/auth/oidc/logout',
					{},
					{ ...this.tenantHeaders(), Authorization: `Bearer ${sessao.access_token}` },
					true,
				)
				.catch(() => undefined);
			endSession = resposta?.end_session_endpoint;
		}
		this.clearSession();

		endSession = endSession ?? this.config.endSessionEndpoint;
		if (!endSession && this.config.issuer) {
			endSession = (await this.endpoints().catch(() => ({}) as Descoberta)).end_session_endpoint;
		}
		if (!endSession) {
			return {};
		}
		const endSessionUrl = this.buildEndSessionUrl(endSession, sessao?.id_token);
		if (this.config.redirectOnLogout !== false) {
			setTimeout(() => window.location.assign(endSessionUrl), 0);
		}
		return { endSessionUrl };
	}

	buildEndSessionUrl(endSessionEndpoint: string, idToken?: string): string {
		const params = new URLSearchParams({
			client_id: this.config.clientId,
			post_logout_redirect_uri: this.config.postLogoutRedirectUri ?? window.location.origin,
		});
		if (idToken) params.set('id_token_hint', idToken);
		const separador = endSessionEndpoint.includes('?') ? '&' : '?';
		return `${endSessionEndpoint}${separador}${params.toString()}`;
	}

	// --- Sessão do IdP --------------------------------------------------------------------

	getSession(): ArchbaseOidcSession | null {
		const bruto = this.storage().getItem(CHAVE_SESSAO);
		return bruto ? safeParse(bruto) : null;
	}

	clearSession(): void {
		this.storage().removeItem(CHAVE_SESSAO);
	}

	private saveSession(sessao: ArchbaseOidcSession): void {
		this.storage().setItem(CHAVE_SESSAO, JSON.stringify(sessao));
	}

	private idpTokenExpired(sessao: ArchbaseOidcSession): boolean {
		if (!sessao.expires_at) {
			return false;
		}
		return Date.now() / 1000 > sessao.expires_at - (this.config.expirationThreshold ?? 30);
	}

	private async refreshAtIdp(sessao: ArchbaseOidcSession): Promise<ArchbaseOidcSession> {
		if (!sessao.refresh_token) {
			throw new ArchbaseOidcError(
				'LOGIN_REQUIRED',
				'O token do provedor de identidade venceu e não há refresh token: entre de novo',
			);
		}
		const { token_endpoint } = await this.endpoints();
		const resposta = await this.postToken(token_endpoint, {
			grant_type: 'refresh_token',
			refresh_token: sessao.refresh_token,
			client_id: this.config.clientId,
		});
		const nova = toSession(resposta);
		// IdP sem rotação não devolve refresh token nem id_token: os anteriores continuam valendo.
		const renovada: ArchbaseOidcSession = {
			...nova,
			refresh_token: nova.refresh_token ?? sessao.refresh_token,
			id_token: nova.id_token ?? sessao.id_token,
		};
		this.saveSession(renovada);
		return renovada;
	}

	private async toArchbaseToken(sessao: ArchbaseOidcSession): Promise<ArchbaseAccessToken> {
		if (this.mode === 'exchange') {
			return this.exchange(sessao);
		}
		const expiresIn = sessao.expires_at ? Math.max(0, Math.round(sessao.expires_at - Date.now() / 1000)) : 0;
		return {
			access_token: sessao.access_token,
			refresh_token: ARCHBASE_OIDC_SESSION_MARKER,
			token_type: 'Bearer',
			scope: sessao.scope ?? '',
			expires_in: expiresIn,
			ext_expires_in: expiresIn,
			id_token: sessao.id_token ?? '',
		};
	}

	/** `POST /api/v1/auth/oidc/exchange`. A resposta não tem refresh token: renovar é trocar de novo. */
	private async exchange(sessao: ArchbaseOidcSession): Promise<ArchbaseAccessToken> {
		let resposta: any;
		try {
			resposta = await this.api().postNoConvertId(
				this.config.exchangeEndpoint ?? '/api/v1/auth/oidc/exchange',
				{ token: sessao.access_token },
				this.tenantHeaders(),
				true,
			);
		} catch (error: any) {
			const status = error?.response?.status ?? error?.status;
			const corpo = error?.response?.data ?? error?.data;
			throw new ArchbaseOidcError(
				corpo?.code ?? corpo?.error ?? 'EXCHANGE_FAILED',
				corpo?.message ?? 'Não foi possível trocar o token do provedor de identidade',
				status,
			);
		}
		// context e tenant ficam de fora do token guardado, como no login contextual.
		const { user, context: _context, tenant: _tenant, ...token } = resposta ?? {};
		const access: ArchbaseAccessToken & { user?: any } = {
			scope: '',
			ext_expires_in: token.expires_in,
			...token,
			refresh_token: ARCHBASE_OIDC_SESSION_MARKER,
		};
		if (user) {
			access.user = user;
		}
		return access;
	}

	private usernameOf(sessao: ArchbaseOidcSession, token: ArchbaseAccessToken & { user?: any }): string {
		const claims = (sessao.id_token && safeDecode(sessao.id_token)) || safeDecode(sessao.access_token) || {};
		return token.user?.email ?? claims.email ?? claims.preferred_username ?? claims.upn ?? claims.sub ?? '';
	}

	private async postToken(tokenEndpoint: string | undefined, corpo: Record<string, string>): Promise<any> {
		if (!tokenEndpoint) {
			throw new ArchbaseOidcError('CONFIGURATION', 'token_endpoint não encontrado');
		}
		try {
			const response = await postWithXForm(tokenEndpoint, corpo as any);
			return await response.json();
		} catch (error) {
			if (error instanceof FetchError) {
				const corpoErro = safeParse(error.message) ?? {};
				throw new ArchbaseOidcError(
					corpoErro.error ?? 'TOKEN_REQUEST_FAILED',
					corpoErro.error_description ?? `O provedor recusou o pedido de token (${error.status})`,
					error.status,
				);
			}
			throw error;
		}
	}

	private endpoints(): Promise<Descoberta> {
		const { authorizationEndpoint, tokenEndpoint, endSessionEndpoint, issuer } = this.config;
		if (authorizationEndpoint && tokenEndpoint) {
			return Promise.resolve({
				authorization_endpoint: authorizationEndpoint,
				token_endpoint: tokenEndpoint,
				end_session_endpoint: endSessionEndpoint,
			});
		}
		if (!this.descoberta) {
			const url = `${issuer!.replace(/\/$/, '')}/.well-known/openid-configuration`;
			this.descoberta = fetch(url)
				.then((r) => {
					if (!r.ok) throw new ArchbaseOidcError('DISCOVERY_FAILED', `Descoberta OIDC falhou (${r.status})`, r.status);
					return r.json();
				})
				.then((doc: Descoberta) => ({
					authorization_endpoint: authorizationEndpoint ?? doc.authorization_endpoint,
					token_endpoint: tokenEndpoint ?? doc.token_endpoint,
					end_session_endpoint: endSessionEndpoint ?? doc.end_session_endpoint,
				}))
				.catch((error) => {
					this.descoberta = undefined;
					throw error;
				});
		}
		return this.descoberta;
	}

	private api(): ArchbaseRemoteApiClient {
		return (
			this.config.apiClient ??
			IOCContainer.getContainer().get<ArchbaseRemoteApiClient>(ARCHBASE_IOC_API_TYPE.ApiClient)
		);
	}

	private tenantHeaders(): Record<string, string> {
		return ArchbaseTenantManager.getInstance().getHeaders();
	}

	private storage(): Storage {
		return this.config.storage ?? sessionStorage;
	}
}

/** Verdadeiro quando o token foi emitido por um `ArchbaseOidcAuthenticator`. */
export function isArchbaseOidcSession(token?: Pick<ArchbaseAccessToken, 'refresh_token'> | null): boolean {
	return token?.refresh_token === ARCHBASE_OIDC_SESSION_MARKER;
}

function toSession(resposta: any): ArchbaseOidcSession {
	if (!resposta?.access_token) {
		throw new ArchbaseOidcError('TOKEN_REQUEST_FAILED', 'O provedor não devolveu access_token');
	}
	let expiresAt: number | undefined;
	if (typeof resposta.expires_in === 'number') {
		expiresAt = Math.floor(Date.now() / 1000) + resposta.expires_in;
	} else {
		const exp = safeDecode(resposta.access_token)?.exp;
		expiresAt = typeof exp === 'number' ? exp : undefined;
	}
	return {
		access_token: resposta.access_token,
		refresh_token: resposta.refresh_token,
		id_token: resposta.id_token,
		scope: resposta.scope,
		expires_at: expiresAt,
	};
}

function currentUrl(): string {
	return window.location.pathname + window.location.search + window.location.hash;
}

function safeParse(texto: string): any {
	try {
		return JSON.parse(texto);
	} catch {
		return null;
	}
}

function safeDecode(token: string): any {
	if (!token || token.split('.').length !== 3) {
		return null;
	}
	try {
		return decodeJWT(token);
	} catch {
		return null;
	}
}
