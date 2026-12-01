// @vitest-environment jsdom
/**
 * <b>Sessão aberta por IdP externo não pode cair no `/refresh-token` do Archbase.</b>
 *
 * <p>A troca (`/api/v1/auth/oidc/exchange`) devolve sessão local sem refresh token; o token do IdP,
 * usado direto, nunca foi emitido pelo Archbase. Em qualquer dos dois casos, renovar pelo
 * `/refresh-token` é negado e derruba a sessão. Estes testes fixam que a renovação vai ao IdP (ou
 * repete a troca) e que o retorno do IdP só é aceito para um login iniciado neste navegador.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { webcrypto } from 'node:crypto';
import {
	ARCHBASE_OIDC_SESSION_MARKER,
	ArchbaseOidcAuthenticator,
	ArchbaseOidcConfig,
	ArchbaseOidcError,
	isArchbaseOidcSession,
} from '../src/oidc/ArchbaseOidcAuthenticator';
import { safeReturnTo } from '../src/oidc/ArchbaseOidcCallback';

const TOKEN_ENDPOINT = 'https://idp.test/token';
const AUTH_ENDPOINT = 'https://idp.test/authorize';

function b64url(obj: object): string {
	return Buffer.from(JSON.stringify(obj)).toString('base64').replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_');
}
function jwt(payload: object): string {
	return `${b64url({ alg: 'RS256' })}.${b64url(payload)}.assinatura`;
}
const agora = () => Math.floor(Date.now() / 1000);

let apiClient: { postNoConvertId: ReturnType<typeof vi.fn> };
let fetchMock: ReturnType<typeof vi.fn>;

function respostaJson(corpo: unknown, status = 200) {
	return Promise.resolve(
		new Response(JSON.stringify(corpo), { status, headers: { 'Content-Type': 'application/json' } }),
	);
}

function autenticador(extra: Partial<ArchbaseOidcConfig> = {}) {
	return new ArchbaseOidcAuthenticator({
		clientId: 'app',
		redirectUri: 'https://app.test/oidc/callback',
		authorizationEndpoint: AUTH_ENDPOINT,
		tokenEndpoint: TOKEN_ENDPOINT,
		apiClient: apiClient as any,
		redirectOnLogout: false,
		...extra,
	});
}

/** Inicia o login e devolve a URL de retorno que o IdP mandaria, com o nonce no id_token. */
async function retornoDoIdp(a: ArchbaseOidcAuthenticator, idpTokens: Record<string, unknown> = {}) {
	const url = new URL(await a.buildAuthorizationUrl({ returnTo: '/vendas' }));
	const state = url.searchParams.get('state')!;
	const nonce = url.searchParams.get('nonce')!;
	fetchMock.mockImplementationOnce(() =>
		respostaJson({
			access_token: jwt({ sub: 'u1', exp: agora() + 3600 }),
			refresh_token: 'rt-idp',
			id_token: jwt({ sub: 'u1', nonce, email: 'ana@exemplo.test' }),
			expires_in: 3600,
			token_type: 'Bearer',
			...idpTokens,
		}),
	);
	return `https://app.test/oidc/callback?code=c-${state}&state=${state}`;
}

beforeEach(() => {
	if (!globalThis.crypto?.subtle) {
		vi.stubGlobal('crypto', webcrypto);
	}
	Object.defineProperty(window, 'crypto', { value: webcrypto, configurable: true });
	localStorage.clear();
	sessionStorage.clear();
	fetchMock = vi.fn();
	vi.stubGlobal('fetch', fetchMock);
	apiClient = {
		postNoConvertId: vi.fn(async (url: string) =>
			url.endsWith('/exchange')
				? { access_token: jwt({ sub: 'ana', exp: agora() + 900 }), expires_in: 900, token_type: 'BEARER', user: { email: 'ana@exemplo.test' } }
				: { revoked: true, end_session_endpoint: 'https://idp.test/logout' },
		),
	};
});

afterEach(() => {
	vi.unstubAllGlobals();
});

describe('início do login', () => {
	it('monta a URL com PKCE S256, state, nonce e escopos, e guarda o verificador', async () => {
		const url = new URL(await autenticador({ scopes: ['openid', 'offline_access'] }).buildAuthorizationUrl({ loginHint: 'ana' }));

		expect(url.origin + url.pathname).toBe(AUTH_ENDPOINT);
		expect(url.searchParams.get('response_type')).toBe('code');
		expect(url.searchParams.get('code_challenge_method')).toBe('S256');
		expect(url.searchParams.get('code_challenge')).toMatch(/^[A-Za-z0-9_-]{43}$/);
		expect(url.searchParams.get('scope')).toBe('openid offline_access');
		expect(url.searchParams.get('login_hint')).toBe('ana');
		const pendente = JSON.parse(sessionStorage.getItem('archbase_oidc_pkce')!);
		expect(pendente.state).toBe(url.searchParams.get('state'));
		expect(pendente.nonce).toBe(url.searchParams.get('nonce'));
	});

	it('usa a descoberta do emissor quando os endpoints não são informados', async () => {
		fetchMock.mockImplementation(() =>
			respostaJson({ authorization_endpoint: 'https://idp.test/descoberto', token_endpoint: TOKEN_ENDPOINT }),
		);
		const a = new ArchbaseOidcAuthenticator({ clientId: 'app', redirectUri: 'https://app.test/cb', issuer: 'https://idp.test/' });
		await a.buildAuthorizationUrl();
		const url = await a.buildAuthorizationUrl();

		expect(url.startsWith('https://idp.test/descoberto?')).toBe(true);
		expect(fetchMock).toHaveBeenCalledTimes(1);
		expect(fetchMock).toHaveBeenCalledWith('https://idp.test/.well-known/openid-configuration');
	});

	it('login com usuário e senha é recusado: a senha é do IdP', async () => {
		await expect(autenticador().login('ana', 'x')).rejects.toMatchObject({ code: 'UNSUPPORTED' });
	});
});

describe('retorno do IdP', () => {
	it('modo exchange: troca o código no IdP e o token do IdP no Archbase', async () => {
		const a = autenticador();
		const r = await a.completeLogin(await retornoDoIdp(a));

		const corpoDoToken = fetchMock.mock.calls[0][1].body as string;
		expect(fetchMock.mock.calls[0][0]).toBe(TOKEN_ENDPOINT);
		expect(corpoDoToken).toContain('grant_type=authorization_code');
		expect(corpoDoToken).toContain('code_verifier=');
		const [url, corpo, , semToken] = apiClient.postNoConvertId.mock.calls[0];
		expect(url).toBe('/api/v1/auth/oidc/exchange');
		expect(corpo).toEqual({ token: a.getSession()!.access_token });
		expect(semToken).toBe(true);
		expect(r.token.refresh_token).toBe(ARCHBASE_OIDC_SESSION_MARKER);
		expect(isArchbaseOidcSession(r.token)).toBe(true);
		expect(r.username).toBe('ana@exemplo.test');
		expect(r.returnTo).toBe('/vendas');
		expect(sessionStorage.getItem('archbase_oidc_pkce')).toBeNull();
	});

	it('por padrão a sessão do IdP (com o refresh token) fica no sessionStorage, não no localStorage', async () => {
		const a = autenticador();
		await a.completeLogin(await retornoDoIdp(a));

		expect(JSON.parse(sessionStorage.getItem('archbase_oidc_session')!).refresh_token).toBe('rt-idp');
		expect(localStorage.getItem('archbase_oidc_session')).toBeNull();
	});

	it('modo direct: o token do IdP é o token da API', async () => {
		const a = autenticador({ mode: 'direct' });
		const r = await a.completeLogin(await retornoDoIdp(a));

		expect(apiClient.postNoConvertId).not.toHaveBeenCalled();
		expect(r.token.access_token).toBe(a.getSession()!.access_token);
		expect(r.token.refresh_token).toBe(ARCHBASE_OIDC_SESSION_MARKER);
	});

	it('recusa retorno com state de outro login', async () => {
		const a = autenticador();
		await retornoDoIdp(a);
		await expect(a.completeLogin('https://app.test/cb?code=x&state=forjado')).rejects.toMatchObject({ code: 'INVALID_STATE' });
		expect(fetchMock).not.toHaveBeenCalled();
	});

	it('recusa id_token com nonce de outro login', async () => {
		const a = autenticador();
		const url = await retornoDoIdp(a, { id_token: jwt({ sub: 'u1', nonce: 'outro' }) });
		await expect(a.completeLogin(url)).rejects.toMatchObject({ code: 'INVALID_NONCE' });
		expect(a.getSession()).toBeNull();
	});

	it('repassa o erro do IdP', async () => {
		await expect(
			autenticador().completeLogin('https://app.test/cb?error=access_denied&error_description=Negado'),
		).rejects.toMatchObject({ code: 'access_denied', message: 'Negado' });
	});

	it('o mesmo código é trocado uma vez só (StrictMode roda o efeito duas vezes)', async () => {
		const a = autenticador();
		const url = await retornoDoIdp(a);
		const [r1, r2] = await Promise.all([a.completeLogin(url), a.completeLogin(url)]);
		expect(r1).toBe(r2);
		expect(fetchMock).toHaveBeenCalledTimes(1);
	});

	it('troca recusada pelo backend apaga a sessão do IdP e traz o código do erro', async () => {
		apiClient.postNoConvertId.mockRejectedValueOnce({
			response: { status: 403, data: { code: 'USER_NOT_LINKED', message: 'Sem vínculo' } },
		});
		const a = autenticador();
		await expect(a.completeLogin(await retornoDoIdp(a))).rejects.toMatchObject({
			code: 'USER_NOT_LINKED',
			status: 403,
			message: 'Sem vínculo',
		});
		expect(a.getSession()).toBeNull();
	});
});

describe('renovação', () => {
	function sessao(a: ArchbaseOidcAuthenticator, s: object) {
		sessionStorage.setItem('archbase_oidc_session', JSON.stringify(s));
		return a;
	}

	it('nunca trata refresh token que não seja de sessão OIDC', async () => {
		await expect(autenticador().refreshToken('refresh-do-archbase')).rejects.toMatchObject({ code: 'NOT_AN_OIDC_SESSION' });
		expect(fetchMock).not.toHaveBeenCalled();
		expect(apiClient.postNoConvertId).not.toHaveBeenCalled();
	});

	it('exchange com token do IdP válido: só troca de novo, sem ir ao IdP', async () => {
		const a = sessao(autenticador(), { access_token: 'idp-at', refresh_token: 'rt', expires_at: agora() + 600 });
		const t = await a.refreshToken(ARCHBASE_OIDC_SESSION_MARKER);

		expect(fetchMock).not.toHaveBeenCalled();
		expect(apiClient.postNoConvertId.mock.calls[0][1]).toEqual({ token: 'idp-at' });
		expect(t.refresh_token).toBe(ARCHBASE_OIDC_SESSION_MARKER);
	});

	it('exchange com token do IdP vencido: renova no IdP e troca o novo; refresh sem rotação é mantido', async () => {
		const a = sessao(autenticador(), { access_token: 'velho', refresh_token: 'rt', id_token: 'idt', expires_at: agora() - 10 });
		fetchMock.mockImplementationOnce(() => respostaJson({ access_token: 'novo', expires_in: 300 }));
		await a.refreshToken(ARCHBASE_OIDC_SESSION_MARKER);

		expect(fetchMock.mock.calls[0][1].body).toContain('grant_type=refresh_token');
		expect(fetchMock.mock.calls[0][1].body).toContain('refresh_token=rt');
		expect(apiClient.postNoConvertId.mock.calls[0][1]).toEqual({ token: 'novo' });
		expect(a.getSession()).toMatchObject({ access_token: 'novo', refresh_token: 'rt', id_token: 'idt' });
	});

	it('exchange recusado com 401 (token revogado no IdP): renova no IdP e tenta de novo', async () => {
		const a = sessao(autenticador(), { access_token: 'revogado', refresh_token: 'rt', expires_at: agora() + 600 });
		apiClient.postNoConvertId.mockRejectedValueOnce({ response: { status: 401, data: { code: 'TOKEN_REVOKED' } } });
		fetchMock.mockImplementationOnce(() => respostaJson({ access_token: 'novo', refresh_token: 'rt2', expires_in: 300 }));
		await a.refreshToken(ARCHBASE_OIDC_SESSION_MARKER);

		expect(apiClient.postNoConvertId).toHaveBeenCalledTimes(2);
		expect(apiClient.postNoConvertId.mock.calls[1][1]).toEqual({ token: 'novo' });
		expect(a.getSession()!.refresh_token).toBe('rt2');
	});

	it('token do IdP vencido e sem refresh token: a sessão acaba (LOGIN_REQUIRED)', async () => {
		const a = sessao(autenticador(), { access_token: 'velho', expires_at: agora() - 10 });
		await expect(a.refreshToken(ARCHBASE_OIDC_SESSION_MARKER)).rejects.toMatchObject({ code: 'LOGIN_REQUIRED' });
	});

	it('direct: renova no IdP e devolve o token do IdP', async () => {
		const a = sessao(autenticador({ mode: 'direct' }), { access_token: 'velho', refresh_token: 'rt', expires_at: agora() + 10 });
		fetchMock.mockImplementationOnce(() => respostaJson({ access_token: 'novo', expires_in: 300 }));
		const t = await a.refreshToken(ARCHBASE_OIDC_SESSION_MARKER);

		expect(t.access_token).toBe('novo');
		expect(apiClient.postNoConvertId).not.toHaveBeenCalled();
	});

	it('refresh recusado pelo IdP vira ArchbaseOidcError com o código do IdP', async () => {
		const a = sessao(autenticador({ mode: 'direct' }), { access_token: 'velho', refresh_token: 'rt', expires_at: agora() - 10 });
		fetchMock.mockImplementationOnce(() => respostaJson({ error: 'invalid_grant', error_description: 'Sessão expirada' }, 400));
		const erro = await a.refreshToken(ARCHBASE_OIDC_SESSION_MARKER).catch((e) => e);
		expect(erro).toBeInstanceOf(ArchbaseOidcError);
		expect(erro).toMatchObject({ code: 'invalid_grant', status: 400, message: 'Sessão expirada' });
	});
});

describe('logout', () => {
	it('revoga a sessão local e o token do IdP, apaga a sessão e devolve a URL do IdP', async () => {
		sessionStorage.setItem('archbase_oidc_session', JSON.stringify({ access_token: 'idp-at', id_token: 'idt' }));
		const a = autenticador({ postLogoutRedirectUri: 'https://app.test/' });
		const { endSessionUrl } = await a.logoutWithResult('local-at');

		const chamadas = apiClient.postNoConvertId.mock.calls;
		expect(chamadas[0][0]).toBe('/api/v1/auth/logout');
		expect(chamadas[0][2].Authorization).toBe('Bearer local-at');
		expect(chamadas[1][0]).toBe('/api/v1/auth/oidc/logout');
		expect(chamadas[1][2].Authorization).toBe('Bearer idp-at');
		expect(chamadas[1][3]).toBe(true);
		expect(a.getSession()).toBeNull();
		const url = new URL(endSessionUrl!);
		expect(url.origin + url.pathname).toBe('https://idp.test/logout');
		expect(url.searchParams.get('id_token_hint')).toBe('idt');
		expect(url.searchParams.get('post_logout_redirect_uri')).toBe('https://app.test/');
	});

	it('falha de rede não impede a limpeza local', async () => {
		sessionStorage.setItem('archbase_oidc_session', JSON.stringify({ access_token: 'idp-at' }));
		apiClient.postNoConvertId.mockRejectedValue(new Error('rede'));
		const a = autenticador({ mode: 'direct' });
		expect(await a.logoutWithResult()).toEqual({});
		expect(a.getSession()).toBeNull();
	});
});

describe('safeReturnTo', () => {
	it('só aceita caminho da própria origem', () => {
		expect(safeReturnTo('/vendas?x=1')).toBe('/vendas?x=1');
		expect(safeReturnTo('https://mal.test')).toBe('/');
		expect(safeReturnTo('//mal.test')).toBe('/');
		expect(safeReturnTo('/\\mal.test')).toBe('/');
		expect(safeReturnTo(undefined, '/inicio')).toBe('/inicio');
	});
});
