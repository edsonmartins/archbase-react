import { describe, expect, it } from 'vitest';
import type { ColDef } from 'ag-grid-community';
import {
  buildFilterExpression,
  buildGlobalFilterExpression,
} from '../src/datagrid/ag-grid/archbase-data-grid-ag-utils';

const columns: ColDef[] = [{ field: 'name' }, { field: 'email' }, { field: 'actions' }];

describe('buildGlobalFilterExpression', () => {
  it('coloca entre aspas valores com espaço (Credicoamo: "Rafael Henrique")', () => {
    expect(buildGlobalFilterExpression('Rafael Henrique', columns)).toBe(
      'name=="^*Rafael Henrique*",email=="^*Rafael Henrique*"'
    );
  });

  it('mantém valores simples sem aspas', () => {
    expect(buildGlobalFilterExpression('rafael', columns)).toBe('name==^*rafael*,email==^*rafael*');
  });

  it('escapa aspas e caracteres reservados', () => {
    expect(buildGlobalFilterExpression("D'Avila", [{ field: 'name' }])).toBe(`name=="^*D'Avila*"`);
    expect(buildGlobalFilterExpression('a "b"', [{ field: 'name' }])).toBe(`name=='^*a "b"*'`);
    expect(buildGlobalFilterExpression('x,y;z', [{ field: 'name' }])).toBe('name=="^*x,y;z*"');
  });

  it('ignora busca só com espaços', () => {
    expect(buildGlobalFilterExpression('   ', columns)).toBeUndefined();
  });
});

describe('buildFilterExpression', () => {
  it('filtros de texto com espaço ficam entre aspas', () => {
    expect(buildFilterExpression({ name: { type: 'contains', filter: 'a b' } }, columns)).toBe(
      'name=="^*a b*"'
    );
    expect(buildFilterExpression({ name: { type: 'notContains', filter: 'a b' } }, columns)).toBe(
      'name!="^*a b*"'
    );
    expect(buildFilterExpression({ name: { type: 'startsWith', filter: 'a b' } }, columns)).toBe(
      'name=="^a b*"'
    );
    expect(buildFilterExpression({ name: { type: 'endsWith', filter: 'a b' } }, columns)).toBe(
      'name=="^*a b"'
    );
  });

  it('filtro booleano do AG Grid (Sim/Não) gera expressão', () => {
    expect(
      buildFilterExpression({ accountDeactivated: { filterType: 'text', type: 'true' } }, columns)
    ).toBe('accountDeactivated==true');
    expect(
      buildFilterExpression({ accountDeactivated: { filterType: 'text', type: 'false' } }, columns)
    ).toBe('accountDeactivated==false');
  });

  it('vazio / não vazio usam =isnull= / =notnull=', () => {
    expect(buildFilterExpression({ name: { type: 'blank' } }, columns)).toBe('name=isnull=true');
    expect(buildFilterExpression({ name: { type: 'notBlank' } }, columns)).toBe('name=notnull=true');
  });

  it('combina filtro de coluna e busca global', () => {
    expect(
      buildFilterExpression(
        { accountDeactivated: { type: 'false' } },
        [{ field: 'name' }],
        'Rafael Henrique'
      )
    ).toBe('accountDeactivated==false;(name=="^*Rafael Henrique*")');
  });

  it('equals continua igual', () => {
    expect(buildFilterExpression({ name: { type: 'equals', filter: 'x' } }, columns)).toBe('name==x');
  });
});
