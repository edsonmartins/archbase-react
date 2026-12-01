import { ArchbaseRemoteApiClient } from '@archbase/data';
import * as inversify from 'inversify';
import { ARCHBASE_IOC_API_TYPE } from '@archbase/core';
import { ArchbaseTenantManager } from './ArchbaseTenantManager';
import type {
	ArchbaseExternalIdentityLink,
	ArchbaseExternalIdentityLinkRequest,
	ArchbaseIdentityMigrationPlan,
	ArchbaseIdentityMigrationRequest,
	ArchbaseIdentityMigrationRun,
	ArchbaseIdentityMigrationUser,
	ArchbaseScimTokenCreated,
	ArchbaseScimTokenCreateRequest,
	ArchbaseScimTokenInfo,
} from './ExternalIdentityDomain';

/**
 * Administração do IdP externo — `archbase-security-oidc` no backend: vínculos de identidade
 * (`/api/v1/security/external-identities`), migração de identidades
 * (`/api/v1/security/identity-migration`) e tokens SCIM (`/api/v1/security/scim/tokens`).
 *
 * <p>Não estende `ArchbaseRemoteApiService` pelo mesmo motivo do serviço de diagnóstico: não há
 * entidade com CRUD, e sim operações. Todos os endpoints exigem administrador e tenant no
 * contexto; sem o módulo no backend, respondem 404.
 */
export class ArchbaseExternalIdentityService {
	protected client: ArchbaseRemoteApiClient;

	constructor(client: ArchbaseRemoteApiClient) {
		this.client = client;
	}

	protected configureHeaders(): Record<string, string> {
		return ArchbaseTenantManager.getInstance().getHeaders();
	}

	protected getEndpoint(): string {
		return '/api/v1/security';
	}

	// --- Vínculos -------------------------------------------------------------------------

	/** Vínculos de um usuário no tenant da requisição. */
	public async listByUser(userId: string): Promise<ArchbaseExternalIdentityLink[]> {
		const links = await this.client.get<ArchbaseExternalIdentityLink[]>(
			`${this.getEndpoint()}/external-identities?userId=${encodeURIComponent(userId)}`,
			this.configureHeaders(),
		);
		return links ?? [];
	}

	/** Vincula. 409 `IDENTITY_ALREADY_LINKED`/`USER_ALREADY_LINKED` quando um dos lados já tem vínculo. */
	public async link(request: ArchbaseExternalIdentityLinkRequest): Promise<void> {
		await this.client.postNoConvertId<ArchbaseExternalIdentityLinkRequest, unknown>(
			`${this.getEndpoint()}/external-identities`,
			request,
			this.configureHeaders(),
		);
	}

	public async unlink(providerId: string, subject: string): Promise<void> {
		await this.client.delete<void>(
			`${this.getEndpoint()}/external-identities/${encodeURIComponent(providerId)}/${encodeURIComponent(subject)}`,
			this.configureHeaders(),
		);
	}

	// --- Migração -------------------------------------------------------------------------

	/** Usuários do tenant, para importar no IdP de destino. */
	public async exportUsers(providerId: string): Promise<ArchbaseIdentityMigrationUser[]> {
		const users = await this.client.get<ArchbaseIdentityMigrationUser[]>(
			`${this.getEndpoint()}/identity-migration/export?providerId=${encodeURIComponent(providerId)}`,
			this.configureHeaders(),
		);
		return users ?? [];
	}

	/** Dry-run: nada é gravado; devolve o relatório e o `planHash`. */
	public async plan(request: ArchbaseIdentityMigrationRequest): Promise<ArchbaseIdentityMigrationPlan> {
		const { planHash: _ignorado, ...semHash } = request;
		return this.client.postNoConvertId<ArchbaseIdentityMigrationRequest, ArchbaseIdentityMigrationPlan>(
			`${this.getEndpoint()}/identity-migration/plan`,
			{ includeAdministrators: false, ...semHash },
			this.configureHeaders(),
		);
	}

	/**
	 * Grava o plano conferido. Se o resultado mudou desde o dry-run, o servidor devolve
	 * `409 PLAN_CHANGED` com o plano novo — use {@link getChangedIdentityMigrationPlan} no erro.
	 */
	public async execute(request: ArchbaseIdentityMigrationRequest): Promise<ArchbaseIdentityMigrationPlan> {
		if (!request.planHash) {
			throw new Error('Rode o dry-run e envie o planHash do relatório conferido');
		}
		return this.client.postNoConvertId<ArchbaseIdentityMigrationRequest, ArchbaseIdentityMigrationPlan>(
			`${this.getEndpoint()}/identity-migration/execute`,
			{ includeAdministrators: false, ...request },
			this.configureHeaders(),
		);
	}

	public async history(): Promise<ArchbaseIdentityMigrationRun[]> {
		const runs = await this.client.get<ArchbaseIdentityMigrationRun[]>(
			`${this.getEndpoint()}/identity-migration/history`,
			this.configureHeaders(),
		);
		return runs ?? [];
	}

	// --- Tokens SCIM ----------------------------------------------------------------------

	/** Cria o token. O valor (`token`) vem só nesta resposta; o servidor guarda apenas o hash. */
	public async createScimToken(request: ArchbaseScimTokenCreateRequest): Promise<ArchbaseScimTokenCreated> {
		return this.client.postNoConvertId<ArchbaseScimTokenCreateRequest, ArchbaseScimTokenCreated>(
			`${this.getEndpoint()}/scim/tokens`,
			request,
			this.configureHeaders(),
		);
	}

	public async listScimTokens(): Promise<ArchbaseScimTokenInfo[]> {
		const tokens = await this.client.get<ArchbaseScimTokenInfo[]>(
			`${this.getEndpoint()}/scim/tokens`,
			this.configureHeaders(),
		);
		return tokens ?? [];
	}

	public async revokeScimToken(id: string): Promise<void> {
		await this.client.delete<void>(
			`${this.getEndpoint()}/scim/tokens/${encodeURIComponent(id)}`,
			this.configureHeaders(),
		);
	}
}

inversify.decorate(inversify.inject(ARCHBASE_IOC_API_TYPE.ApiClient), ArchbaseExternalIdentityService, 0);
inversify.decorate(inversify.injectable(), ArchbaseExternalIdentityService);

/** Código de erro do corpo devolvido pelo `archbase-security-oidc` (`code`, ou `error`). */
export function getExternalIdentityErrorCode(error: any): string | undefined {
	const corpo = error?.response?.data ?? error?.data;
	return corpo?.code ?? corpo?.error ?? undefined;
}

/** O plano novo de um `409 PLAN_CHANGED` do `execute`; `undefined` para qualquer outro erro. */
export function getChangedIdentityMigrationPlan(error: any): ArchbaseIdentityMigrationPlan | undefined {
	if (getExternalIdentityErrorCode(error) !== 'PLAN_CHANGED') {
		return undefined;
	}
	return (error?.response?.data ?? error?.data)?.plan ?? undefined;
}
