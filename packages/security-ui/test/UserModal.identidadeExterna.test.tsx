// @vitest-environment jsdom
/**
 * Usuário com vínculo de IdP entra pelo IdP: a senha local não é dele para trocar (com
 * `local-password: disable-on-link` o servidor recusa; com `keep`, seria uma segunda porta). O
 * modal mostra o vínculo e desabilita a senha — e não muda nada para quem não usa o módulo.
 */
import React from 'react';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { MantineProvider } from '@mantine/core';

const ioc = vi.hoisted(() => ({ service: null as any }));

vi.mock('inversify-react', () => ({
	useContainer: (fn: (c: any) => any) =>
		fn({ isBound: () => ioc.service !== null, get: () => ioc.service }),
}));
vi.mock('@archbase/data', async (original) => ({
	...(await original<any>()),
	useArchbaseRemoteServiceApi: () => ({}),
	useArchbaseRemoteDataSource: () => ({ dataSource: {} }),
}));
vi.mock('@archbase/components', async (original) => {
	const Campo = () => null;
	return {
		...(await original<any>()),
		ArchbaseCheckbox: Campo,
		ArchbaseEdit: Campo,
		ArchbaseSelect: Campo,
		ArchbaseAvatarEdit: Campo,
		ArchbasePasswordEdit: (p: any) => (
			<input data-testid="senha" disabled={!!p.disabled} aria-description={p.description ?? ''} readOnly />
		),
		ArchbaseNotifications: { showSuccess: vi.fn(), showError: vi.fn() },
		ArchbaseDialog: { showConfirmDialogYesNo: vi.fn() },
	};
});

import { UserModal } from '../src/UserModal';

beforeAll(() => {
	(globalThis as any).ResizeObserver = class {
		observe() {}
		unobserve() {}
		disconnect() {}
	};
	Object.defineProperty(window, 'matchMedia', {
		writable: true,
		value: () => ({ matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {}, dispatchEvent: () => false }),
	});
});

afterEach(() => {
	cleanup();
	ioc.service = null;
});

function dataSource(inserindo = false) {
	const registro: any = { id: 'u1', name: 'Ana', email: 'ana@exemplo.test', groups: [] };
	return {
		getFieldValue: (campo: string) => registro[campo],
		setFieldValue: vi.fn(),
		isInserting: () => inserindo,
		isEditing: () => !inserindo,
		getCurrentRecord: () => registro,
	} as any;
}

function abrir(ds = dataSource()) {
	return render(
		<MantineProvider>
			<UserModal dataSource={ds} opened onClickOk={vi.fn()} onClickCancel={vi.fn()} options={{ showGroups: false }} />
		</MantineProvider>,
	);
}

describe('UserModal com IdP externo', () => {
	it('usuário vinculado: mostra o vínculo e desabilita a senha local', async () => {
		ioc.service = {
			listByUser: vi.fn(async () => [{ providerId: 'entra', tenantId: 't1', subject: 'oid-1', userId: 'u1', linkedAt: '' }]),
		};
		abrir();

		expect(await screen.findByText('oid-1')).toBeTruthy();
		const senha = screen.getByTestId('senha') as HTMLInputElement;
		expect(senha.disabled).toBe(true);
		expect(senha.getAttribute('aria-description')).toContain('entra');
		expect(ioc.service.listByUser).toHaveBeenCalledWith('u1');
	});

	it('usuário sem vínculo: senha habilitada', async () => {
		ioc.service = { listByUser: vi.fn(async () => []) };
		abrir();
		expect(await screen.findByText('Nenhum vínculo com provedor de identidade.')).toBeTruthy();
		expect((screen.getByTestId('senha') as HTMLInputElement).disabled).toBe(false);
	});

	it('sem o serviço registrado (app sem o módulo): nada muda, nenhuma chamada', () => {
		abrir();
		expect(screen.queryByText('Identidades externas')).toBeNull();
		expect((screen.getByTestId('senha') as HTMLInputElement).disabled).toBe(false);
	});

	it('na inclusão não há vínculo a consultar', () => {
		ioc.service = { listByUser: vi.fn(async () => []) };
		abrir(dataSource(true));
		expect(ioc.service.listByUser).not.toHaveBeenCalled();
	});
});
