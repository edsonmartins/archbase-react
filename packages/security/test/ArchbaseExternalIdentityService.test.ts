// @vitest-environment jsdom
/**
 * Contrato com os controllers do `archbase-security-oidc`: caminhos, corpo e o `planHash` — o
 * `execute` só grava o plano conferido, e o `plan` não pode carregar um hash velho por engano.
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
	ArchbaseExternalIdentityService,
	getChangedIdentityMigrationPlan,
	getExternalIdentityErrorCode,
} from '../src/ArchbaseExternalIdentityService';
import { ArchbaseTenantManager } from '../src/ArchbaseTenantManager';

let client: Record<string, ReturnType<typeof vi.fn>>;
let service: ArchbaseExternalIdentityService;

beforeEach(() => {
	localStorage.clear();
	ArchbaseTenantManager.getInstance().setCurrentTenant({ id: 't1', descricao: 'Tenant 1' });
	client = {
		get: vi.fn(async () => []),
		postNoConvertId: vi.fn(async () => ({})),
		delete: vi.fn(async () => undefined),
	};
	service = new ArchbaseExternalIdentityService(client as any);
});

describe('vínculos', () => {
	it('lista por usuário com o tenant no cabeçalho', async () => {
		await service.listByUser('u 1');
		expect(client.get).toHaveBeenCalledWith('/api/v1/security/external-identities?userId=u%201', { 'X-TENANT-ID': 't1' });
	});

	it('vincula e desvincula com provedor e sujeito codificados no caminho', async () => {
		await service.link({ providerId: 'entra', subject: 'abc', userId: 'u1' });
		expect(client.postNoConvertId).toHaveBeenCalledWith(
			'/api/v1/security/external-identities',
			{ providerId: 'entra', subject: 'abc', userId: 'u1' },
			{ 'X-TENANT-ID': 't1' },
		);
		await service.unlink('auth0', 'auth0|123/x');
		expect(client.delete.mock.calls[0][0]).toBe('/api/v1/security/external-identities/auth0/auth0%7C123%2Fx');
	});
});

describe('migração', () => {
	const entries = [{ subject: 's1', email: 'ana@exemplo.test' }];

	it('o dry-run não envia planHash e deixa administradores de fora por padrão', async () => {
		await service.plan({ providerId: 'archguard', entries, planHash: 'velho' });
		expect(client.postNoConvertId).toHaveBeenCalledWith(
			'/api/v1/security/identity-migration/plan',
			{ providerId: 'archguard', entries, includeAdministrators: false },
			{ 'X-TENANT-ID': 't1' },
		);
	});

	it('execute exige o planHash, antes de ir à rede', async () => {
		await expect(service.execute({ providerId: 'archguard', entries })).rejects.toThrow(/planHash/);
		expect(client.postNoConvertId).not.toHaveBeenCalled();

		await service.execute({ providerId: 'archguard', entries, planHash: 'h1' });
		expect(client.postNoConvertId.mock.calls[0][0]).toBe('/api/v1/security/identity-migration/execute');
		expect(client.postNoConvertId.mock.calls[0][1]).toMatchObject({ planHash: 'h1' });
	});

	it('export e histórico', async () => {
		await service.exportUsers('arch guard');
		await service.history();
		expect(client.get.mock.calls[0][0]).toBe('/api/v1/security/identity-migration/export?providerId=arch%20guard');
		expect(client.get.mock.calls[1][0]).toBe('/api/v1/security/identity-migration/history');
	});

	it('PLAN_CHANGED traz o plano novo; outros erros, não', () => {
		const plano = { planHash: 'h2' };
		expect(getChangedIdentityMigrationPlan({ response: { status: 409, data: { code: 'PLAN_CHANGED', plan: plano } } })).toBe(plano);
		expect(getChangedIdentityMigrationPlan({ response: { status: 400, data: { code: 'PLAN_REQUIRED' } } })).toBeUndefined();
		expect(getExternalIdentityErrorCode({ response: { data: { code: 'UNKNOWN_PROVIDER' } } })).toBe('UNKNOWN_PROVIDER');
	});
});

describe('tokens SCIM', () => {
	it('cria, lista e revoga', async () => {
		await service.createScimToken({ providerId: 'entra', description: 'Entra prod', validityDays: 90 });
		expect(client.postNoConvertId).toHaveBeenCalledWith(
			'/api/v1/security/scim/tokens',
			{ providerId: 'entra', description: 'Entra prod', validityDays: 90 },
			{ 'X-TENANT-ID': 't1' },
		);
		await service.listScimTokens();
		expect(client.get.mock.calls[0][0]).toBe('/api/v1/security/scim/tokens');
		await service.revokeScimToken('id-1');
		expect(client.delete.mock.calls[0][0]).toBe('/api/v1/security/scim/tokens/id-1');
	});
});
