/**
 * Fechamento de abas: a tela pode vetar (ou adiar) o fechamento da própria aba.
 *
 * Antes, o ArchbaseNavigationProvider liberava o fechamento no próximo tick (setTimeout(0)) com
 * ou sem listener — um diálogo assíncrono aparecia, mas a aba fechava antes da resposta, e
 * `onBeforeClose` retornando `false` nos form templates não impedia nada.
 */
import React, { useRef } from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { MantineProvider } from '@mantine/core';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import {
	ArchbaseNavigationProvider,
	useArchbaseNavigationContext,
	useArchbaseNavigationListener,
	ArchbaseNavigationCloseRequestHandler,
} from '../src/ArchbaseNavigation.context';
import { useTabRegistryStore } from '../src/state/tabRegistryStore';
import { useArchbaseTabActive } from '../src/hooks/useArchbasePersistedState';

vi.mock('@archbase/core', async (importOriginal) => {
	const original: any = await importOriginal();
	return {
		...original,
		getI18nextInstance: () => ({ t: (chave: string) => chave }),
		useArchbaseTranslation: () => ({ t: (chave: string) => chave }),
	};
});

// Tab strip simplificado: um botão "fechar" por aba, e o estado `closing` exposto.
vi.mock('@archbase/layout', () => ({
	ArchbaseAdvancedTabs: ({ currentTabs, activeTab, onTabClose }: any) => (
		<div>
			<span data-testid="aba-ativa">{activeTab ?? ''}</span>
			{currentTabs.map((tab: any) => (
				<div key={tab.key} data-testid={`aba-${tab.key}`} data-closing={tab.closing ? 'sim' : 'nao'}>
					{tab.title}
					<button onClick={() => onTabClose(tab.key)}>fechar {tab.key}</button>
				</div>
			))}
		</div>
	),
}));

// Importado depois dos mocks.
import { ArchbaseAdminTabContainer } from '../src/ArchbaseAdminTabContainer';
import { ArchbaseAdminLayoutContext } from '../src/ArchbaseAdminLayout.context';

beforeAll(() => {
	window.matchMedia = ((query: string) => ({
		matches: false,
		media: query,
		addEventListener: () => {},
		removeEventListener: () => {},
		addListener: () => {},
		removeListener: () => {},
	})) as any;
});

afterEach(() => {
	vi.useRealTimers();
	vi.restoreAllMocks();
});

/** Espera microtasks e timers zerados (o provider decide após Promise.all / setTimeout(0)). */
async function flush() {
	await act(async () => {
		await new Promise((resolve) => setTimeout(resolve, 0));
	});
}

let ctx: ReturnType<typeof useArchbaseNavigationContext>;
const Probe = () => {
	ctx = useArchbaseNavigationContext();
	return (
		<div>
			<span data-testid="closed">{ctx.state.linkClosed}</span>
			<span data-testid="closing">{String(ctx.state.isClosing)}</span>
		</div>
	);
};

const Tela = ({ id, onClose }: { id: string; onClose: ArchbaseNavigationCloseRequestHandler }) => {
	const { isClosing } = useArchbaseNavigationListener(id, onClose);
	return <span data-testid="tela-closing">{String(isClosing)}</span>;
};

describe('ArchbaseNavigationProvider: decisão do fechamento', () => {
	it('sem listener para a aba, fecha (comportamento anterior)', async () => {
		render(
			<ArchbaseNavigationProvider>
				<Probe />
			</ArchbaseNavigationProvider>,
		);
		act(() => ctx.dispatch({ type: 'USER_CLOSE_REQUEST', link: '/a' }));
		expect(screen.getByTestId('closing').textContent).toBe('true');
		await flush();
		expect(screen.getByTestId('closed').textContent).toBe('/a');
	});

	it('listener que retorna false veta: a aba não fecha', async () => {
		const handler = vi.fn(() => false);
		render(
			<ArchbaseNavigationProvider>
				<Probe />
				<Tela id="/a" onClose={handler} />
			</ArchbaseNavigationProvider>,
		);
		act(() => ctx.dispatch({ type: 'USER_CLOSE_REQUEST', link: '/a' }));
		await flush();
		expect(handler).toHaveBeenCalledTimes(1);
		expect(screen.getByTestId('closed').textContent).toBe('');
		expect(screen.getByTestId('closing').textContent).toBe('false');
		expect(ctx.state.userCloseLinkRequest).toBe('');
	});

	it('listener de outra aba não interfere', async () => {
		const handler = vi.fn(() => false);
		render(
			<ArchbaseNavigationProvider>
				<Probe />
				<Tela id="/b" onClose={handler} />
			</ArchbaseNavigationProvider>,
		);
		act(() => ctx.dispatch({ type: 'USER_CLOSE_REQUEST', link: '/a' }));
		await flush();
		expect(handler).not.toHaveBeenCalled();
		expect(screen.getByTestId('closed').textContent).toBe('/a');
	});

	it('aguarda a Promise do listener: Promise<false> veta', async () => {
		let responder: (v: boolean) => void = () => {};
		const handler = () => new Promise<boolean>((resolve) => (responder = resolve));
		render(
			<ArchbaseNavigationProvider>
				<Probe />
				<Tela id="/a" onClose={handler} />
			</ArchbaseNavigationProvider>,
		);
		act(() => ctx.dispatch({ type: 'USER_CLOSE_REQUEST', link: '/a' }));
		await flush();
		await flush();
		// Ainda aguardando a resposta do "diálogo".
		expect(screen.getByTestId('closed').textContent).toBe('');
		expect(screen.getByTestId('tela-closing').textContent).toBe('true');

		await act(async () => responder(false));
		await flush();
		expect(screen.getByTestId('closed').textContent).toBe('');
		expect(screen.getByTestId('tela-closing').textContent).toBe('false');
	});

	it('aguarda a Promise do listener: Promise<true> fecha', async () => {
		let responder: (v: boolean) => void = () => {};
		const handler = () => new Promise<boolean>((resolve) => (responder = resolve));
		render(
			<ArchbaseNavigationProvider>
				<Probe />
				<Tela id="/a" onClose={handler} />
			</ArchbaseNavigationProvider>,
		);
		act(() => ctx.dispatch({ type: 'USER_CLOSE_REQUEST', link: '/a' }));
		await flush();
		expect(screen.getByTestId('closed').textContent).toBe('');
		await act(async () => responder(true));
		await flush();
		expect(screen.getByTestId('closed').textContent).toBe('/a');
	});

	it('listener sem retorno (legado) não veta', async () => {
		render(
			<ArchbaseNavigationProvider>
				<Probe />
				<Tela id="/a" onClose={() => undefined} />
			</ArchbaseNavigationProvider>,
		);
		act(() => ctx.dispatch({ type: 'USER_CLOSE_REQUEST', link: '/a' }));
		await flush();
		expect(screen.getByTestId('closed').textContent).toBe('/a');
	});

	it('só false explícito veta: null, 0 e Promise<void> fecham', async () => {
		for (const retorno of [() => null as any, () => 0 as any, async () => undefined]) {
			const { unmount } = render(
				<ArchbaseNavigationProvider>
					<Probe />
					<Tela id="/a" onClose={retorno} />
				</ArchbaseNavigationProvider>,
			);
			act(() => ctx.dispatch({ type: 'USER_CLOSE_REQUEST', link: '/a' }));
			await flush();
			expect(ctx.state.linkClosed).toBe('/a');
			unmount();
		}
	});

	it('listener que chama closeAllowed(payload) fecha uma vez, com o payload', async () => {
		const dispatchSpy: string[] = [];
		const TelaQueLibera = () => {
			const ref = useRef<(p?: any) => void>(() => {});
			const { closeAllowed } = useArchbaseNavigationListener('/a', () => {
				ref.current({ redirectUrl: '/lista' });
			});
			ref.current = closeAllowed;
			return null;
		};
		const Contador = () => {
			const c = useArchbaseNavigationContext();
			if (c.state.linkClosed) dispatchSpy.push(c.state.linkClosed);
			return null;
		};
		render(
			<ArchbaseNavigationProvider>
				<Probe />
				<Contador />
				<TelaQueLibera />
			</ArchbaseNavigationProvider>,
		);
		act(() => ctx.dispatch({ type: 'USER_CLOSE_REQUEST', link: '/a' }));
		await flush();
		expect(ctx.state.linkClosed).toBe('/a');
		expect(ctx.state.payload).toEqual({ redirectUrl: '/lista' });
		// Libera o fechamento e simula o container marcando DONE; o provider não deve
		// liberar de novo depois.
		act(() => ctx.dispatch({ type: 'DONE', link: '' }));
		await flush();
		expect(ctx.state.linkClosed).toBe('');
	});

	it('listener que lança erro não trava a aba', async () => {
		vi.spyOn(console, 'error').mockImplementation(() => {});
		render(
			<ArchbaseNavigationProvider>
				<Probe />
				<Tela
					id="/a"
					onClose={() => {
						throw new Error('falhou');
					}}
				/>
			</ArchbaseNavigationProvider>,
		);
		act(() => ctx.dispatch({ type: 'USER_CLOSE_REQUEST', link: '/a' }));
		await flush();
		expect(screen.getByTestId('closed').textContent).toBe('/a');
	});
});

const navigationData: any[] = [
	{ label: 'A', link: '/a', icon: null, component: null, category: 'c', color: 'blue', showInSidebar: true },
	{ label: 'B', link: '/b', icon: null, component: null, category: 'c', color: 'blue', showInSidebar: true },
];

function renderContainer(children: React.ReactNode, { withProvider = true } = {}) {
	vi.spyOn(console, 'error').mockImplementation(() => {});
	const tree = (
		<MantineProvider>
			<MemoryRouter initialEntries={['/a']}>
				<ArchbaseAdminLayoutContext.Provider value={{ navigationRootLink: '/' } as any}>
					<ArchbaseAdminTabContainer navigationData={navigationData} />
					{children}
				</ArchbaseAdminLayoutContext.Provider>
			</MemoryRouter>
		</MantineProvider>
	);
	return render(withProvider ? <ArchbaseNavigationProvider>{tree}</ArchbaseNavigationProvider> : tree);
}

describe('ArchbaseAdminTabContainer', () => {
	it('o X fecha a aba quando nenhuma tela escuta', async () => {
		renderContainer(null);
		expect(screen.getByTestId('aba-/a')).toBeTruthy();
		fireEvent.click(screen.getByText('fechar /a'));
		await flush();
		expect(screen.queryByTestId('aba-/a')).toBeNull();
	});

	it('o X não fecha a aba quando a tela veta', async () => {
		renderContainer(<Tela id="/a" onClose={() => false} />);
		fireEvent.click(screen.getByText('fechar /a'));
		await flush();
		expect(screen.getByTestId('aba-/a')).toBeTruthy();
		expect(screen.getByTestId('aba-/a').getAttribute('data-closing')).toBe('nao');
	});

	it('sem ArchbaseNavigationProvider o X ainda fecha a aba', async () => {
		renderContainer(null, { withProvider: false });
		expect(screen.getByTestId('aba-/a')).toBeTruthy();
		fireEvent.click(screen.getByText('fechar /a'));
		await flush();
		expect(screen.queryByTestId('aba-/a')).toBeNull();
	});

	it('preenche activeTabId do tabRegistryStore, que useArchbaseTabActive lê', async () => {
		useTabRegistryStore.setState({ activeTabId: null, openTabs: [] });
		let ativo: boolean | undefined;
		const Sonda = () => {
			ativo = useArchbaseTabActive();
			return null;
		};
		renderContainer(<Sonda />);
		await flush();
		expect(useTabRegistryStore.getState().activeTabId).toBe('/a');
		expect(useTabRegistryStore.getState().openTabs).toEqual(['/a']);
		expect(ativo).toBe(true);
	});
});
