// @vitest-environment jsdom
/**
 * O wrapper de segurança dos templates passa a proteger a tela.
 *
 * <p>Antes ele só renderizava os filhos: `requiredPermissions` e `fallbackComponent` eram
 * ignorados, e só os botões com `actionName` verificavam permissão.
 */
import React, { ReactNode } from 'react';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { MantineProvider } from '@mantine/core';
import { ArchbaseSecurityContext, ArchbaseViewSecurityContext } from '@archbase/security';
import {
	ArchbaseConditionalSecurityWrapper,
	__resetAvisosSegurancaTemplate,
} from '../src/components/ArchbaseConditionalSecurityWrapper';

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
	cleanup();
	vi.restoreAllMocks();
});

function contextoDeTela(parcial: { concedidas?: string[]; isLoading?: boolean; error?: string | null }) {
	const concedidas = parcial.concedidas ?? [];
	return {
		securityManager: { getRegisteredActions: () => [], getPermissions: () => concedidas } as any,
		hasPermission: (nome: string) => concedidas.includes(nome),
		hasAnyPermission: (nomes: string[]) => nomes.some((n) => concedidas.includes(n)),
		hasAllPermissions: (nomes: string[]) => nomes.every((n) => concedidas.includes(n)),
		registerAction: () => undefined,
		isLoading: parcial.isLoading ?? false,
		error: parcial.error ?? null,
	};
}

function contextoGlobal(parcial: { porRecurso?: Record<string, string[]>; isLoading?: boolean; indisponivel?: boolean }) {
	const porRecurso = parcial.porRecurso ?? {};
	return {
		user: { id: 'u1' } as any,
		isLoading: parcial.isLoading ?? false,
		hasGlobalPermission: (p: string) => {
			const [recurso, acao] = p.includes(':') ? p.split(':') : [undefined, p];
			return recurso
				? (porRecurso[recurso] ?? []).includes(acao)
				: Object.values(porRecurso).some((acoes) => acoes.includes(acao));
		},
		hasAnyGlobalPermission: () => false,
		hasAllGlobalPermissions: () => false,
		hasResourcePermission: (recurso: string, acao: string) => (porRecurso[recurso] ?? []).includes(acao),
		canAccessResource: () => false,
		permissionsByResource: porRecurso,
		permissionsUnavailable: parcial.indisponivel ?? false,
		isAdmin: false,
		error: null,
		setError: () => undefined,
	};
}

const Tela = () => <div data-testid="tela">conteúdo</div>;

function renderizar(ui: ReactNode, { tela, global }: { tela?: any; global?: any } = {}) {
	let arvore = <MantineProvider>{ui}</MantineProvider>;
	if (tela) {
		arvore = <ArchbaseViewSecurityContext.Provider value={tela}>{arvore}</ArchbaseViewSecurityContext.Provider>;
	}
	if (global) {
		arvore = <ArchbaseSecurityContext.Provider value={global}>{arvore}</ArchbaseSecurityContext.Provider>;
	}
	return render(arvore);
}

describe('sem configuração de segurança, nada muda', () => {
	it('sem requiredPermissions renderiza os filhos mesmo com contexto negando tudo', () => {
		renderizar(
			<ArchbaseConditionalSecurityWrapper resourceName="cliente">
				<Tela />
			</ArchbaseConditionalSecurityWrapper>,
			{ tela: contextoDeTela({ concedidas: [] }) },
		);
		expect(screen.getByTestId('tela')).toBeTruthy();
	});

	it('sem contexto de segurança renderiza os filhos mesmo com requiredPermissions e enforcePermissions', () => {
		renderizar(
			<ArchbaseConditionalSecurityWrapper enforcePermissions requiredPermissions={['view']} fallbackComponent={<div>negado</div>}>
				<Tela />
			</ArchbaseConditionalSecurityWrapper>,
		);
		expect(screen.getByTestId('tela')).toBeTruthy();
		expect(screen.queryByText('negado')).toBeNull();
	});
});

describe('sem enforcePermissions (padrão): compatível com o comportamento antigo', () => {
	it('requiredPermissions não bloqueia: renderiza os filhos sem loader nem fallback', () => {
		vi.spyOn(console, 'warn').mockImplementation(() => {});
		const onAccessDenied = vi.fn();
		renderizar(
			<ArchbaseConditionalSecurityWrapper
				resourceName="cliente"
				requiredPermissions={['view']}
				fallbackComponent={<div>negado</div>}
				onAccessDenied={onAccessDenied}
			>
				<Tela />
			</ArchbaseConditionalSecurityWrapper>,
			{ tela: contextoDeTela({ concedidas: [] }) },
		);
		expect(screen.getByTestId('tela')).toBeTruthy();
		expect(screen.queryByText('negado')).toBeNull();
		expect(screen.queryByTestId('archbase-template-security-loading')).toBeNull();
		expect(onAccessDenied).not.toHaveBeenCalled();
	});

	it('nem enquanto carrega mostra loader ou esconde a tela', () => {
		vi.spyOn(console, 'warn').mockImplementation(() => {});
		const { container } = renderizar(
			<ArchbaseConditionalSecurityWrapper requiredPermissions={['view']}>
				<Tela />
			</ArchbaseConditionalSecurityWrapper>,
			{ global: contextoGlobal({ isLoading: true }) },
		);
		expect(screen.getByTestId('tela')).toBeTruthy();
		expect(screen.queryByTestId('archbase-template-security-loading')).toBeNull();
		expect(container.querySelector('[data-archbase-security-guard]')).toBeNull();
	});

	it('avisa uma única vez em desenvolvimento, explicando como ativar', () => {
		__resetAvisosSegurancaTemplate();
		const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
		const ui = (
			<ArchbaseConditionalSecurityWrapper resourceName="cliente" requiredPermissions={['view']}>
				<Tela />
			</ArchbaseConditionalSecurityWrapper>
		);
		renderizar(ui);
		cleanup();
		renderizar(ui);
		expect(warn).toHaveBeenCalledTimes(1);
		expect(String(warn.mock.calls[0][0])).toContain('enforcePermissions');
	});

	it('sem requiredPermissions não avisa', () => {
		__resetAvisosSegurancaTemplate();
		const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
		renderizar(
			<ArchbaseConditionalSecurityWrapper resourceName="cliente">
				<Tela />
			</ArchbaseConditionalSecurityWrapper>,
		);
		expect(warn).not.toHaveBeenCalled();
	});
});

describe('com contexto de tela (ArchbaseViewSecurityProvider)', () => {
	it('com as permissões, renderiza a tela', () => {
		renderizar(
			<ArchbaseConditionalSecurityWrapper enforcePermissions requiredPermissions={['view', 'edit']} fallbackComponent={<div>negado</div>}>
				<Tela />
			</ArchbaseConditionalSecurityWrapper>,
			{ tela: contextoDeTela({ concedidas: ['view', 'edit'] }) },
		);
		expect(screen.getByTestId('tela')).toBeTruthy();
		expect(screen.queryByText('negado')).toBeNull();
	});

	it('sem alguma permissão, renderiza o fallbackComponent e chama onAccessDenied', () => {
		const onAccessDenied = vi.fn();
		renderizar(
			<ArchbaseConditionalSecurityWrapper enforcePermissions
				requiredPermissions={['view', 'edit']}
				fallbackComponent={<div>negado</div>}
				onAccessDenied={onAccessDenied}
			>
				<Tela />
			</ArchbaseConditionalSecurityWrapper>,
			{ tela: contextoDeTela({ concedidas: ['view'] }) },
		);
		expect(screen.queryByTestId('tela')).toBeNull();
		expect(screen.getByText('negado')).toBeTruthy();
		expect(onAccessDenied).toHaveBeenCalledTimes(1);
	});

	it('sem fallbackComponent, usa o aviso padrão', () => {
		renderizar(
			<ArchbaseConditionalSecurityWrapper enforcePermissions requiredPermissions={['view']}>
				<Tela />
			</ArchbaseConditionalSecurityWrapper>,
			{ tela: contextoDeTela({ concedidas: [] }) },
		);
		expect(screen.queryByTestId('tela')).toBeNull();
		expect(screen.getByTestId('archbase-template-access-denied')).toBeTruthy();
	});

	it('carregando: não mostra a tela nem o fallback, mas mantém os filhos montados (escondidos)', () => {
		const { container, rerender } = renderizar(
			<ArchbaseConditionalSecurityWrapper enforcePermissions requiredPermissions={['view']} fallbackComponent={<div>negado</div>}>
				<Tela />
			</ArchbaseConditionalSecurityWrapper>,
			{ tela: contextoDeTela({ isLoading: true }) },
		);
		expect(screen.queryByText('negado')).toBeNull();
		expect(screen.getByTestId('archbase-template-security-loading')).toBeTruthy();
		const guarda = container.querySelector('[data-archbase-security-guard]') as HTMLElement;
		expect(guarda.style.display).toBe('none');
		// Montados para registrarem suas ações no catálogo antes do apply().
		expect(screen.getByTestId('tela')).toBeTruthy();

		// Permissões chegaram: a tela aparece sem remontar.
		const tela = screen.getByTestId('tela');
		rerender(
			<ArchbaseViewSecurityContext.Provider value={contextoDeTela({ concedidas: ['view'] })}>
				<MantineProvider>
					<ArchbaseConditionalSecurityWrapper enforcePermissions requiredPermissions={['view']} fallbackComponent={<div>negado</div>}>
						<Tela />
					</ArchbaseConditionalSecurityWrapper>
				</MantineProvider>
			</ArchbaseViewSecurityContext.Provider>,
		);
		expect(screen.queryByTestId('archbase-template-security-loading')).toBeNull();
		expect((container.querySelector('[data-archbase-security-guard]') as HTMLElement).style.display).toBe('contents');
		expect(screen.getByTestId('tela')).toBe(tela);
	});

	it('falha ao carregar permissões nega', () => {
		renderizar(
			<ArchbaseConditionalSecurityWrapper enforcePermissions requiredPermissions={['view']} fallbackComponent={<div>negado</div>}>
				<Tela />
			</ArchbaseConditionalSecurityWrapper>,
			{ tela: contextoDeTela({ error: 'rede' }) },
		);
		expect(screen.queryByTestId('tela')).toBeNull();
		expect(screen.getByText('negado')).toBeTruthy();
	});

	it('chama onSecurityReady com o manager quando as permissões chegam', () => {
		const onSecurityReady = vi.fn();
		const tela = contextoDeTela({ concedidas: ['view'] });
		renderizar(
			<ArchbaseConditionalSecurityWrapper enforcePermissions requiredPermissions={['view']} onSecurityReady={onSecurityReady}>
				<Tela />
			</ArchbaseConditionalSecurityWrapper>,
			{ tela },
		);
		expect(onSecurityReady).toHaveBeenCalledWith(tela.securityManager);
	});
});

describe('só com o contexto global (ArchbaseSecurityProvider)', () => {
	it('qualifica a permissão pelo resourceName', () => {
		renderizar(
			<ArchbaseConditionalSecurityWrapper enforcePermissions resourceName="cliente" requiredPermissions={['view']} fallbackComponent={<div>negado</div>}>
				<Tela />
			</ArchbaseConditionalSecurityWrapper>,
			{ global: contextoGlobal({ porRecurso: { pedido: ['view'] } }) },
		);
		expect(screen.queryByTestId('tela')).toBeNull();
		expect(screen.getByText('negado')).toBeTruthy();
	});

	it('com a permissão no recurso, renderiza a tela', () => {
		renderizar(
			<ArchbaseConditionalSecurityWrapper enforcePermissions resourceName="cliente" requiredPermissions={['view']} fallbackComponent={<div>negado</div>}>
				<Tela />
			</ArchbaseConditionalSecurityWrapper>,
			{ global: contextoGlobal({ porRecurso: { cliente: ['view'] } }) },
		);
		expect(screen.getByTestId('tela')).toBeTruthy();
	});

	it('carregando: mostra o loader, sem tela e sem fallback', () => {
		renderizar(
			<ArchbaseConditionalSecurityWrapper enforcePermissions resourceName="cliente" requiredPermissions={['view']} fallbackComponent={<div>negado</div>}>
				<Tela />
			</ArchbaseConditionalSecurityWrapper>,
			{ global: contextoGlobal({ isLoading: true }) },
		);
		expect(screen.queryByTestId('tela')).toBeNull();
		expect(screen.queryByText('negado')).toBeNull();
		expect(screen.getByTestId('archbase-template-security-loading')).toBeTruthy();
	});

	it('permissões indisponíveis negam', () => {
		renderizar(
			<ArchbaseConditionalSecurityWrapper enforcePermissions resourceName="cliente" requiredPermissions={['view']} fallbackComponent={<div>negado</div>}>
				<Tela />
			</ArchbaseConditionalSecurityWrapper>,
			{ global: contextoGlobal({ indisponivel: true, porRecurso: { cliente: ['view'] } }) },
		);
		expect(screen.getByText('negado')).toBeTruthy();
	});
});
