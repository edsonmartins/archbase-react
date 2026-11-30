// @vitest-environment jsdom
/**
 * `onBeforeClose` dos form templates agora veta o fechamento da aba.
 *
 * <p>O template entrega ao `useNavigationListener` um callback que, com `onBeforeClose` retornando
 * `false` (ou `Promise<false>`), devolve `false` sem chamar `closeAllowed` — e o
 * `ArchbaseNavigationProvider` de @archbase/admin mantém a aba aberta. Aqui o hook de navegação é
 * um dublê que captura esse callback.
 */
import React from 'react';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import { MantineProvider } from '@mantine/core';
import { ArchbaseDataSource } from '@archbase/data';
import { ArchbaseFormTemplate } from '../src/ArchbaseFormTemplate';
import { ArchbaseTwoColumnFormTemplate } from '../src/ArchbaseTwoColumnFormTemplate';

beforeAll(() => {
	window.matchMedia = ((query: string) => ({
		matches: false,
		media: query,
		addEventListener: () => {},
		removeEventListener: () => {},
		addListener: () => {},
		removeListener: () => {},
	})) as any;
	(globalThis as any).ResizeObserver =
		(globalThis as any).ResizeObserver ||
		class {
			observe() {}
			unobserve() {}
			disconnect() {}
		};
});

afterEach(() => cleanup());

function novoDataSource() {
	return new ArchbaseDataSource<any, any>('dsTeste', {
		records: [{ id: 1 }],
		grandTotalRecords: 1,
		currentPage: 0,
		totalPages: 1,
		pageSize: 10,
	});
}

function montar(Template: any, onBeforeClose?: () => any) {
	let callback: () => any = () => undefined;
	const closeAllowed = vi.fn();
	const useNavigationListener = (_id: string, onUserCloseRequest: () => any) => {
		callback = onUserCloseRequest;
		return { closeAllowed };
	};
	render(
		<MantineProvider>
			<Template
				title="Teste"
				dataSource={novoDataSource()}
				routePath="/clientes/1"
				useNavigationListener={useNavigationListener}
				onBeforeClose={onBeforeClose}
			>
				<div>campos</div>
			</Template>
		</MantineProvider>,
	);
	return { pedirFechamento: () => callback(), closeAllowed };
}

describe.each([
	['ArchbaseFormTemplate', ArchbaseFormTemplate],
	['ArchbaseTwoColumnFormTemplate', ArchbaseTwoColumnFormTemplate],
])('%s: onBeforeClose', (_nome, Template) => {
	it('sem onBeforeClose libera o fechamento', () => {
		const { pedirFechamento, closeAllowed } = montar(Template);
		pedirFechamento();
		expect(closeAllowed).toHaveBeenCalledTimes(1);
	});

	it('retornando false veta: devolve false e não libera', () => {
		const { pedirFechamento, closeAllowed } = montar(Template, () => false);
		expect(pedirFechamento()).toBe(false);
		expect(closeAllowed).not.toHaveBeenCalled();
	});

	it('onBeforeClose sem retorno (legado) libera, como antes', () => {
		const { pedirFechamento, closeAllowed } = montar(Template, () => undefined);
		pedirFechamento();
		expect(closeAllowed).toHaveBeenCalledTimes(1);
	});

	it('retornando true libera', () => {
		const { pedirFechamento, closeAllowed } = montar(Template, () => true);
		pedirFechamento();
		expect(closeAllowed).toHaveBeenCalledTimes(1);
	});

	it('Promise<false> veta depois da resposta', async () => {
		const { pedirFechamento, closeAllowed } = montar(Template, () => Promise.resolve(false));
		const resposta = pedirFechamento();
		expect(typeof resposta?.then).toBe('function');
		await expect(resposta).resolves.toBe(false);
		expect(closeAllowed).not.toHaveBeenCalled();
	});

	it('Promise<true> libera depois da resposta', async () => {
		const { pedirFechamento, closeAllowed } = montar(Template, () => Promise.resolve(true));
		const resposta = pedirFechamento();
		expect(closeAllowed).not.toHaveBeenCalled();
		await expect(resposta).resolves.toBe(true);
		expect(closeAllowed).toHaveBeenCalledTimes(1);
	});
});
