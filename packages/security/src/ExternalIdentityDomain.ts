/**
 * Tipos da administração de identidades externas (módulo `archbase-security-oidc` do backend):
 * vínculos com o IdP, migração de identidades e tokens SCIM. Espelham os records Java dos
 * controllers — datas chegam como string ISO-8601.
 */

/** Vínculo `provedor + tenant + sub` → usuário local (`ExternalIdentityStore.Link`). */
export interface ArchbaseExternalIdentityLink {
	providerId: string;
	tenantId: string;
	subject: string;
	userId: string;
	linkedAt: string;
}

export interface ArchbaseExternalIdentityLinkRequest {
	providerId: string;
	subject: string;
	userId: string;
}

/** Linha de entrada da migração: `subject` mais `email` ou `userId`. */
export interface ArchbaseIdentityMigrationEntry {
	subject: string;
	email?: string;
	userId?: string;
}

export interface ArchbaseIdentityMigrationRequest {
	providerId: string;
	entries: ArchbaseIdentityMigrationEntry[];
	/** Vincula também administradores. Desligado: o admin sem vínculo é o acesso de emergência. */
	includeAdministrators?: boolean;
	/** Obrigatório no `execute`: o hash do dry-run conferido. */
	planHash?: string;
}

export type ArchbaseIdentityMigrationAction = 'LINK' | 'ALREADY_LINKED' | 'SKIP';

export type ArchbaseIdentityMigrationReason =
	| 'INVALID_ENTRY'
	| 'USER_NOT_FOUND'
	| 'AMBIGUOUS_EMAIL'
	| 'DUPLICATE_SUBJECT'
	| 'DUPLICATE_USER'
	| 'SUBJECT_LINKED_TO_OTHER_USER'
	| 'USER_LINKED_TO_OTHER_SUBJECT'
	| 'ADMINISTRATOR';

export interface ArchbaseIdentityMigrationItem {
	line: number;
	subject: string;
	email?: string;
	userId?: string;
	action: ArchbaseIdentityMigrationAction;
	reason?: ArchbaseIdentityMigrationReason | null;
	administrator: boolean;
	deactivated: boolean;
}

/** Usuário do tenant, como sai do `export` e da lista de quem ficou sem vínculo no plano. */
export interface ArchbaseIdentityMigrationUser {
	userId: string;
	name: string;
	email: string;
	userName: string;
	administrator: boolean;
	deactivated: boolean;
	linkedSubject?: string | null;
}

/** Se o corte (senha local desligada) fosse feito agora, quem ficaria sem como entrar. */
export interface ArchbaseIdentityMigrationCutover {
	localPassword: string;
	activeUsersWithoutLink: number;
	administratorsWithoutLink: number;
}

export interface ArchbaseIdentityMigrationPlan {
	providerId: string;
	tenantId: string;
	planHash: string;
	summary: Record<string, number>;
	items: ArchbaseIdentityMigrationItem[];
	unmatched: ArchbaseIdentityMigrationUser[];
	cutover: ArchbaseIdentityMigrationCutover;
}

export interface ArchbaseIdentityMigrationRun {
	id: string;
	providerId: string;
	tenantId: string;
	userId: string;
	mode: 'DRY_RUN' | 'EXECUTE';
	planHash: string;
	entries: number;
	linked: number;
	skipped: number;
	executedAt: string;
}

export interface ArchbaseScimTokenCreateRequest {
	providerId: string;
	description?: string;
	/** Padrão (e máximo) do servidor: `scim.token-max-validity`. */
	validityDays?: number;
}

/** Token SCIM listado — nunca traz o valor. */
export interface ArchbaseScimTokenInfo {
	id: string;
	providerId: string;
	tenantId: string;
	description?: string | null;
	createdBy?: string | null;
	createdAt: string;
	expiresAt: string;
	revokedAt?: string | null;
	lastUsedAt?: string | null;
}

/** Resposta da criação: o único momento em que o valor do token aparece. */
export interface ArchbaseScimTokenCreated extends ArchbaseScimTokenInfo {
	token: string;
}
