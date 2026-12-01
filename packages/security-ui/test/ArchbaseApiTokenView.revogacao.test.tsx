// @vitest-environment jsdom
/**
 * Tokens de API no archbase-security 4.x: o valor fica gravado só como hash e a listagem devolve `token`
 * vazio. A view revogava pelo valor (`/revoke?token=` vazio, 200 sem revogar nada) e mostrava uma coluna
 * de token sempre vazia. Agora revoga pelo id e mostra o valor uma vez, logo após a criação.
 */
import React from 'react';
import { describe, it, expect, vi, beforeAll, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup, waitFor } from '@testing-library/react';
import { MantineProvider } from '@mantine/core';

const api = vi.hoisted(() => ({ revokeById: vi.fn(), revoke: vi.fn(), create: vi.fn() }));
const confirmar = vi.hoisted(() => vi.fn());
const dsLocal = vi.hoisted(() => ({
	insert: vi.fn(),
	cancel: vi.fn(),
	validate: vi.fn(),
	getCurrentRecord: vi.fn(),
}));
const dsRemoto = vi.hoisted(() => ({
	getCurrentRecord: vi.fn(),
	refreshData: vi.fn(),
	append: vi.fn(),
}));

vi.mock('@archbase/core', async (importOriginal) => ({
	...(await importOriginal<any>()),
	getI18nextInstance: () => ({ t: (chave: string) => chave }),
	processErrorMessage: (e: any) => String(e),
	processDetailErrorMessage: (e: any) => String(e),
	useArchbaseTheme: () => ({ colors: {} }),
	useArchbaseTranslation: () => ({ t: (chave: string) => chave }),
}));

vi.mock('@archbase/data', async (importOriginal) => ({
	...(await importOriginal<any>()),
	useArchbaseStore: () => ({}),
	useArchbaseRemoteServiceApi: () => api,
	useArchbaseDataSource: () => ({ dataSource: dsLocal }),
	useArchbaseRemoteDataSource: () => ({ dataSource: dsRemoto, isLoading: false }),
	useArchbaseV1V2Compatibility: () => ({ isDataSourceV2: true }),
}));

vi.mock('@archbase/components', async (importOriginal) => ({
	...(await importOriginal<any>()),
	ArchbaseDialog: {
		showConfirmDialogYesNo: (_t: string, _m: string, sim: () => void) => confirmar(sim),
		showErrorWithDetails: vi.fn(),
	},
	ArchbaseNotifications: { showError: vi.fn(), showSuccess: vi.fn() },
	Columns: ({ children }: any) => <div data-testid="colunas">{children}</div>,
	ArchbaseDataGridColumn: ({ dataField }: any) => <span data-testid={`coluna-${dataField}`} />,
	ArchbaseDataGrid: ({ toolbarLeftContent, children }: any) => (
		<div>
			<div data-testid="barra">{toolbarLeftContent}</div>
			{children}
		</div>
	),
}));

vi.mock('../src/ApiTokenModal', async (importOriginal) => ({
	...(await importOriginal<any>()),
	ApiTokenModal: ({ onCustomSave, onClickOk }: any) => (
		<button data-testid="salvar-token" onClick={() => onCustomSave(undefined, () => onClickOk())} />
	),
}));

import { ArchbaseApiTokenView } from '../src/ArchbaseApiTokenView';

beforeAll(() => {
	Object.defineProperty(window, 'matchMedia', {
		writable: true,
		value: (query: string) => ({
			matches: false,
			media: query,
			onchange: null,
			addEventListener: vi.fn(),
			removeEventListener: vi.fn(),
			addListener: vi.fn(),
			removeListener: vi.fn(),
			dispatchEvent: vi.fn(),
		}),
	});
});

beforeEach(() => {
	vi.clearAllMocks();
	confirmar.mockImplementation((sim: () => void) => sim());
	api.revokeById.mockResolvedValue(undefined);
	api.revoke.mockResolvedValue(undefined);
});

afterEach(() => cleanup());

const renderizar = () =>
	render(
		<MantineProvider>
			<ArchbaseApiTokenView />
		</MantineProvider>,
	);

const botao = (rotulo: string) =>
	Array.from(screen.getByTestId('barra').querySelectorAll('button')).find((b) => b.textContent?.includes(rotulo))!;

describe('ArchbaseApiTokenView', () => {
	it('revoga pelo id do registro, não pelo valor do token', async () => {
		dsRemoto.getCurrentRecord.mockReturnValue({ id: 'tok-1', token: '', user: { name: 'Fulano' } });
		renderizar();

		fireEvent.click(botao('archbase:Revoke'));

		await waitFor(() => expect(api.revokeById).toHaveBeenCalledWith('tok-1'));
		expect(api.revoke).not.toHaveBeenCalled();
		await waitFor(() => expect(dsRemoto.refreshData).toHaveBeenCalled());
	});

	it('a listagem não tem coluna de valor do token', () => {
		dsRemoto.getCurrentRecord.mockReturnValue(undefined);
		renderizar();
		expect(screen.queryByTestId('coluna-token')).toBeNull();
		expect(screen.getByTestId('coluna-name')).toBeTruthy();
	});

	it('depois de criar, mostra o token uma vez para cópia, e a lista recebe o registro sem o valor', async () => {
		dsRemoto.getCurrentRecord.mockReturnValue(undefined);
		dsLocal.getCurrentRecord.mockReturnValue({
			user: { email: 'u@x.com' },
			expirationDate: '2027-01-01T00:00:00',
			name: 'ERP',
			description: 'integração',
		});
		api.create.mockResolvedValue({ id: 'novo', name: 'ERP', token: '7f1c-segredo' });
		renderizar();

		fireEvent.click(botao('archbase:New'));
		fireEvent.click(screen.getByTestId('salvar-token'));

		expect(await screen.findByText('7f1c-segredo')).toBeTruthy();
		expect(screen.getByText('archbase:api_token_criado_aviso')).toBeTruthy();
		expect(dsRemoto.append).toHaveBeenCalledTimes(1);
		expect(dsRemoto.append.mock.calls[0][0].token).toBe('');
		expect(dsRemoto.append.mock.calls[0][0].id).toBe('novo');
	});
});
