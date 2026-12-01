// @vitest-environment jsdom
/**
 * Telas do IdP externo. O que importa aqui é o que o servidor não pode garantir sozinho:
 * <ul>
 *   <li>a execução da migração leva o <b>planHash do relatório que está na tela</b>, e um
 *   `409 PLAN_CHANGED` troca o relatório pelo plano novo em vez de sumir com ele;</li>
 *   <li>o token SCIM aparece uma vez, com aviso, e não fica na lista;</li>
 *   <li>o CSV de entrada aceita o que o export e as planilhas produzem.</li>
 * </ul>
 */
import React from 'react';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MantineProvider } from '@mantine/core';

vi.mock('inversify-react', () => ({ useContainer: (fn: (c: any) => any) => fn({ isBound: () => false }) }));
vi.mock('@archbase/components', () => ({
	ArchbaseDialog: { showConfirmDialogYesNo: (_t: string, _q: string, sim: () => void) => sim() },
	ArchbaseNotifications: { showSuccess: vi.fn(), showError: vi.fn() },
}));

import { ArchbaseIdentityMigrationView } from '../src/externalIdentity/ArchbaseIdentityMigrationView';
import { ArchbaseScimTokenView, scimTokenStatus } from '../src/externalIdentity/ArchbaseScimTokenView';
import { ExternalIdentitiesPanel } from '../src/externalIdentity/ExternalIdentitiesPanel';
import { identityMigrationUsersToCsv, parseIdentityMigrationEntries } from '../src/externalIdentity/migrationCsv';

beforeAll(() => {
	// O Textarea com autosize escuta document.fonts, que o jsdom não tem.
	Object.defineProperty(document, 'fonts', {
		configurable: true,
		value: { addEventListener() {}, removeEventListener() {}, ready: Promise.resolve() },
	});
	(globalThis as any).ResizeObserver = class {
		observe() {}
		unobserve() {}
		disconnect() {}
	};
	Object.defineProperty(window, 'matchMedia', {
		writable: true,
		value: () => ({
			matches: false,
			addEventListener() {},
			removeEventListener() {},
			addListener() {},
			removeListener() {},
			dispatchEvent: () => false,
		}),
	});
});

afterEach(() => cleanup());

const comTema = (ui: React.ReactElement) => render(<MantineProvider>{ui}</MantineProvider>);

const plano = (hash: string, extra: object = {}) => ({
	providerId: 'archguard',
	tenantId: 't1',
	planHash: hash,
	summary: { LINK: 1, SKIP: 1 },
	items: [
		{ line: 1, subject: 's1', email: 'ana@exemplo.test', action: 'LINK', administrator: false, deactivated: false },
		{ line: 2, subject: 's2', email: 'x@exemplo.test', action: 'SKIP', reason: 'USER_NOT_FOUND', administrator: false, deactivated: false },
	],
	unmatched: [],
	cutover: { localPassword: 'KEEP', activeUsersWithoutLink: 3, administratorsWithoutLink: 1 },
	...extra,
});

describe('CSV da migração', () => {
	it('lê subject/email e subject/userId, com ; e aspas, e aponta as linhas ruins', () => {
		const r = parseIdentityMigrationEntries('Subject;Email;UserId\n"s;1";ana@x.test;\ns2;;u2\n\n;sem@sujeito.test;\n');
		expect(r.entries).toEqual([
			{ subject: 's;1', email: 'ana@x.test' },
			{ subject: 's2', userId: 'u2' },
		]);
		expect(r.errors).toEqual([{ line: 5, message: expect.any(String) }]);
	});

	it('recusa cabeçalho sem subject', () => {
		expect(parseIdentityMigrationEntries('email\na@x.test').errors[0].line).toBe(1);
	});

	it('o export neutraliza fórmula de planilha e escapa vírgula', () => {
		const csv = identityMigrationUsersToCsv([
			{ userId: 'u1', name: '=HYPERLINK("x")', email: 'a@x.test', userName: 'Silva, Ana', administrator: false, deactivated: false },
		]);
		const linha = csv.split('\n')[1];
		expect(linha).toContain(`"'=HYPERLINK(""x"")"`);
		expect(linha).toContain('"Silva, Ana"');
	});
});

describe('ArchbaseIdentityMigrationView', () => {
	function preencher() {
		fireEvent.change(screen.getByPlaceholderText('ex.: archguard'), { target: { value: 'archguard' } });
		fireEvent.change(screen.getByLabelText(/Entradas/), {
			target: { value: 'subject,email\ns1,ana@exemplo.test\ns2,x@exemplo.test' },
		});
	}

	it('executa com o planHash do relatório exibido', async () => {
		const service: any = {
			plan: vi.fn(async () => plano('h1')),
			execute: vi.fn(async () => plano('h1')),
			history: vi.fn(async () => []),
		};
		comTema(<ArchbaseIdentityMigrationView service={service} />);
		preencher();
		fireEvent.click(screen.getByText('Simular (dry-run)'));
		await screen.findByText('Usuário não encontrado');
		expect(service.plan).toHaveBeenCalledWith({
			providerId: 'archguard',
			entries: [
				{ subject: 's1', email: 'ana@exemplo.test' },
				{ subject: 's2', email: 'x@exemplo.test' },
			],
			includeAdministrators: false,
		});

		fireEvent.click(screen.getByText('Executar plano'));
		await waitFor(() => expect(service.execute).toHaveBeenCalled());
		expect(service.execute.mock.calls[0][0]).toMatchObject({ providerId: 'archguard', planHash: 'h1' });
	});

	it('409 PLAN_CHANGED mostra o plano novo e a próxima execução usa o hash dele', async () => {
		const service: any = {
			plan: vi.fn(async () => plano('h1')),
			execute: vi
				.fn()
				.mockRejectedValueOnce({ response: { status: 409, data: { code: 'PLAN_CHANGED', plan: plano('h2') } } })
				.mockResolvedValueOnce(plano('h2')),
			history: vi.fn(async () => []),
		};
		comTema(<ArchbaseIdentityMigrationView service={service} />);
		preencher();
		fireEvent.click(screen.getByText('Simular (dry-run)'));
		await screen.findByText('h1');
		fireEvent.click(screen.getByText('Executar plano'));
		await screen.findByText('O plano mudou desde o dry-run');
		expect(screen.getByText('h2')).toBeTruthy();

		fireEvent.click(screen.getByText('Executar plano'));
		await waitFor(() => expect(service.execute).toHaveBeenCalledTimes(2));
		expect(service.execute.mock.calls[1][0].planHash).toBe('h2');
	});

	it('mudar as entradas descarta o plano: não se executa o que não foi conferido', async () => {
		const service: any = { plan: vi.fn(async () => plano('h1')), execute: vi.fn(), history: vi.fn(async () => []) };
		comTema(<ArchbaseIdentityMigrationView service={service} />);
		preencher();
		fireEvent.click(screen.getByText('Simular (dry-run)'));
		await screen.findByText('h1');
		fireEvent.change(screen.getByLabelText(/Entradas/), { target: { value: 'subject,email\ns9,z@exemplo.test' } });

		expect(screen.queryByText('h1')).toBeNull();
		expect((screen.getByText('Executar plano').closest('button') as HTMLButtonElement).disabled).toBe(true);
	});
});

describe('ArchbaseScimTokenView', () => {
	it('mostra o token criado uma vez, com aviso, e a lista nunca traz o valor', async () => {
		const service: any = {
			listScimTokens: vi.fn(async () => []),
			createScimToken: vi.fn(async () => ({
				id: 'id1',
				providerId: 'entra',
				tenantId: 't1',
				createdAt: '2026-11-30T10:00:00Z',
				expiresAt: '2027-11-30T10:00:00Z',
				token: 'scim_segredo_123',
			})),
			revokeScimToken: vi.fn(),
		};
		comTema(<ArchbaseScimTokenView service={service} providers={['entra']} />);
		fireEvent.click(await screen.findByText('Novo token'));
		fireEvent.click(await screen.findByText('Gerar token'));

		expect(await screen.findByText('scim_segredo_123')).toBeTruthy();
		expect(screen.getByText('Copie agora')).toBeTruthy();
		expect(service.createScimToken).toHaveBeenCalledWith({ providerId: 'entra', description: undefined, validityDays: undefined });

		fireEvent.click(screen.getByText('Copiei o token'));
		await waitFor(() => expect(screen.queryByText('scim_segredo_123')).toBeNull());
	});

	it('situação: revogado, vencido, ativo', () => {
		const agora = new Date('2026-12-01T00:00:00Z');
		const base = { id: 'x', providerId: 'p', tenantId: 't', createdAt: '' };
		expect(scimTokenStatus({ ...base, expiresAt: '2027-01-01', revokedAt: '2026-11-01' }, agora).label).toBe('Revogado');
		expect(scimTokenStatus({ ...base, expiresAt: '2026-11-01' }, agora).label).toBe('Vencido');
		expect(scimTokenStatus({ ...base, expiresAt: '2027-01-01' }, agora).label).toBe('Ativo');
	});
});

describe('ExternalIdentitiesPanel', () => {
	it('lista, informa os vínculos a quem usa e vincula com o usuário da tela', async () => {
		const links = [{ providerId: 'entra', tenantId: 't1', subject: 'oid-1', userId: 'u1', linkedAt: '2026-11-30T10:00:00Z' }];
		const service: any = { listByUser: vi.fn(async () => links), link: vi.fn(async () => undefined), unlink: vi.fn() };
		const onLinksChange = vi.fn();
		comTema(<ExternalIdentitiesPanel userId="u1" service={service} onLinksChange={onLinksChange} />);

		expect(await screen.findByText('oid-1')).toBeTruthy();
		expect(onLinksChange).toHaveBeenCalledWith(links);

		fireEvent.change(screen.getByPlaceholderText('ex.: archguard'), { target: { value: 'okta' } });
		fireEvent.change(screen.getByLabelText('Sujeito (sub) no provedor'), { target: { value: '00u1' } });
		fireEvent.click(screen.getByText('Vincular'));
		await waitFor(() => expect(service.link).toHaveBeenCalledWith({ providerId: 'okta', subject: '00u1', userId: 'u1' }));
	});

	it('desvincula pelo provedor e sujeito da linha', async () => {
		const service: any = {
			listByUser: vi.fn(async () => [{ providerId: 'entra', tenantId: 't1', subject: 'oid-1', userId: 'u1', linkedAt: '' }]),
			link: vi.fn(),
			unlink: vi.fn(async () => undefined),
		};
		comTema(<ExternalIdentitiesPanel userId="u1" service={service} />);
		fireEvent.click(await screen.findByLabelText('Desvincular oid-1'));
		await waitFor(() => expect(service.unlink).toHaveBeenCalledWith('entra', 'oid-1'));
	});
});
