import { emit } from '@archbase/core';
import { ArchbaseQueryFilter, buildFrom } from '@archbase/advanced';
import type { ArchbaseDataSource } from '@archbase/data';

/**
 * Aplica o filtro corrente do `ArchbaseQueryBuilder` ao DataSource e recarrega os dados.
 *
 * Mesmo critério do `ArchbaseGridTemplate`:
 * - filtro rápido (`quick`): `options.filter` = `{ search, fields }` em JSON e `options.sort`
 *   a partir de `quickFilterSort`; texto vazio limpa filtro e ordenação;
 * - filtro avançado: `buildFrom` + `emit` geram a expressão RSQL em `options.filter` e a
 *   ordenação em `options.sort`.
 *
 * A busca volta para a primeira página. Devolve `true` quando o DataSource foi recarregado.
 */
export function applyQueryFilterToDataSource<T, ID>(
	dataSource: ArchbaseDataSource<T, ID>,
	currentFilter: ArchbaseQueryFilter | undefined,
): boolean {
	if (!dataSource || !currentFilter) {
		return false;
	}
	const options = dataSource.getOptions();
	if (currentFilter.filter.filterType === 'quick') {
		if (currentFilter.filter.quickFilterText && currentFilter.filter.quickFilterText !== '') {
			options.filter = JSON.stringify({
				search: currentFilter.filter.quickFilterText,
				fields: currentFilter.filter.quickFilterFieldsText,
			});
			options.sort = currentFilter.sort.quickFilterSort ? currentFilter.sort.quickFilterSort.split(',') : [];
		} else {
			options.filter = undefined;
			options.sort = undefined;
		}
	} else {
		const result = buildFrom(currentFilter);
		if (!result || !result.expressionNode) {
			return false;
		}
		options.filter = emit(result.expressionNode);
		options.sort = result.sortStrings;
	}
	options.currentPage = 0;
	dataSource.refreshData(options);
	return true;
}
