// @vitest-environment jsdom
/**
 * ArchbaseMasonryTemplate: paginação 0-based correta e busca do QueryBuilder aplicada.
 *
 * <p>Antes a página 1-based do Mantine ia direto para `currentPage` (0-based) e a busca avançada
 * (`onSearchByFilter`) era vazia.
 */
import React from 'react';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MantineProvider } from '@mantine/core';
import { ArchbaseDataSource } from '@archbase/data';
import { getDefaultEmptyFilter } from '@archbase/advanced';

// QueryBuilder dublê: expõe botões para definir o filtro e disparar a busca.
vi.mock('@archbase/advanced', async (importOriginal) => {
	const original: any = await importOriginal();
	return {
		...original,
		ArchbaseQueryBuilder: (props: any) => (
			<div>
				<button onClick={() => props.onFilterChanged((globalThis as any).__filtroTeste, 0)}>definir filtro</button>
				<button onClick={() => props.onSearchByFilter()}>buscar</button>
			</div>
		),
		ArchbaseGlobalFilter: (props: any) => <button onClick={() => props.onFilter('nome==Ana')}>filtro global</button>,
	};
});

import { ArchbaseMasonryTemplate } from '../src/ArchbaseMasonryTemplate';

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

function novoDataSource(totalPages: number, currentPage = 0) {
	return new ArchbaseDataSource<any, any>('dsMasonry', {
		records: [{ id: 1 }],
		grandTotalRecords: totalPages * 10,
		currentPage,
		totalPages,
		pageSize: 10,
	});
}

function montar(dataSource: ArchbaseDataSource<any, any>, extra: Record<string, any> = {}) {
	return render(
		<MantineProvider>
			<ArchbaseMasonryTemplate
				title="Masonry"
				dataSource={dataSource}
				filterType="advanced"
				filterOptions={{ componentName: 'masonry', viewName: 'v', apiVersion: '1', activeFilterIndex: -1, enabledAdvancedFilter: true }}
				filterFields={null}
				filterPersistenceDelegator={{ getFilters: () => [] } as any}
				{...extra}
			>
				<div>conteúdo</div>
			</ArchbaseMasonryTemplate>
		</MantineProvider>,
	);
}

const paginasVisiveis = () =>
	screen
		.queryAllByRole('button')
		.map((b) => b.textContent)
		.filter((t) => t && /^\d+$/.test(t));

describe('ArchbaseMasonryTemplate: paginação', () => {
	it('o total de páginas vem do DataSource', () => {
		montar(novoDataSource(3));
		expect(paginasVisiveis()).toEqual(['1', '2', '3']);
	});

	it('trocar de página recarrega o DataSource na página correspondente (0-based)', () => {
		const ds = novoDataSource(3);
		const refresh = vi.spyOn(ds, 'refreshData');
		montar(ds);
		fireEvent.click(screen.getByRole('button', { name: '2' }));
		expect(refresh).toHaveBeenCalledTimes(1);
		expect(refresh.mock.calls[0][0]?.currentPage).toBe(1);
	});

	it('acompanha mudanças do DataSource', () => {
		const ds = novoDataSource(2);
		montar(ds);
		expect(paginasVisiveis()).toEqual(['1', '2']);
		act(() => {
			ds.open({ records: [{ id: 1 }], grandTotalRecords: 40, currentPage: 0, totalPages: 4, pageSize: 10 });
		});
		expect(paginasVisiveis()).toEqual(['1', '2', '3', '4']);
	});
});

describe('ArchbaseMasonryTemplate: busca do QueryBuilder', () => {
	it('filtro rápido vira options.filter e recarrega na primeira página', () => {
		const ds = novoDataSource(3, 2);
		const refresh = vi.spyOn(ds, 'refreshData');
		const filtro = getDefaultEmptyFilter();
		filtro.filter.filterType = 'quick';
		filtro.filter.quickFilterText = 'joão';
		filtro.filter.quickFilterFieldsText = 'nome';
		filtro.sort.quickFilterSort = 'nome:asc';
		(globalThis as any).__filtroTeste = filtro;

		montar(ds);
		fireEvent.click(screen.getByText('definir filtro'));
		fireEvent.click(screen.getByText('buscar'));

		expect(refresh).toHaveBeenCalledTimes(1);
		const opcoes = refresh.mock.calls[0][0]!;
		expect(JSON.parse(opcoes.filter!)).toEqual({ search: 'joão', fields: 'nome' });
		expect(opcoes.sort).toEqual(['nome:asc']);
		expect(opcoes.currentPage).toBe(0);
	});

	it('filtro avançado vira expressão RSQL', () => {
		const ds = novoDataSource(1);
		const refresh = vi.spyOn(ds, 'refreshData');
		const filtro = getDefaultEmptyFilter();
		filtro.filter.condition = 'and';
		filtro.filter.rules = [{ id: 'r1', field: 'nome', operator: '=', value: 'Ana', dataType: 'string' } as any];
		(globalThis as any).__filtroTeste = filtro;

		montar(ds);
		fireEvent.click(screen.getByText('definir filtro'));
		fireEvent.click(screen.getByText('buscar'));

		expect(refresh).toHaveBeenCalledTimes(1);
		expect(refresh.mock.calls[0][0]!.filter).toContain('nome');
		expect(refresh.mock.calls[0][0]!.filter).toContain('Ana');
	});

	it('onSearchByFilter substitui a busca padrão', () => {
		const ds = novoDataSource(1);
		const refresh = vi.spyOn(ds, 'refreshData');
		const onSearchByFilter = vi.fn();
		(globalThis as any).__filtroTeste = getDefaultEmptyFilter();
		montar(ds, { onSearchByFilter });
		fireEvent.click(screen.getByText('definir filtro'));
		fireEvent.click(screen.getByText('buscar'));
		expect(onSearchByFilter).toHaveBeenCalledTimes(1);
		expect(refresh).not.toHaveBeenCalled();
	});
});

describe('ArchbaseMasonryTemplate: filtro global', () => {
	it('aplica o filtro e volta para a primeira página', () => {
		const ds = novoDataSource(3, 2);
		const refresh = vi.spyOn(ds, 'refreshData');
		montar(ds, { filterType: 'normal', globalFilterFieldNames: ['nome'] });
		fireEvent.click(screen.getByText('filtro global'));
		expect(refresh).toHaveBeenCalledTimes(1);
		expect(refresh.mock.calls[0][0]!.filter).toBe('nome==Ana');
		expect(refresh.mock.calls[0][0]!.currentPage).toBe(0);
	});
});
