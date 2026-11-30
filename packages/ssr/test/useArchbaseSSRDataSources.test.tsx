import React, { StrictMode } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { act, renderHook, waitFor } from '@testing-library/react';
import { ArchbaseSSRProvider } from '../src/providers/ArchbaseSSRProvider';
import {
  useArchbaseSSRDataSource,
  useArchbaseSSRDataSources,
} from '../src/hooks/useArchbaseSSRDataSource';

type Pessoa = { id: number; nome: string };

const serverData = {
  pessoas: { records: [{ id: 1, nome: 'Ana' }, { id: 2, nome: 'Bia' }] },
  cidades: { records: [{ id: 10, nome: 'Curitiba' }] },
  produtos: { records: [{ id: 99, nome: 'Café' }] },
};

const wrapper = ({ children }: { children: React.ReactNode }) => (
  <StrictMode>
    <ArchbaseSSRProvider serverData={serverData}>{children}</ArchbaseSSRProvider>
  </StrictMode>
);

describe('useArchbaseSSRDataSources', () => {
  it('hidrata vários DataSources a partir de serverData', async () => {
    const erroConsole = vi.spyOn(console, 'error');
    const { result } = renderHook(
      () =>
        useArchbaseSSRDataSources<Pessoa, number>([
          { name: 'dsPessoas', options: { serverDataKey: 'pessoas' } },
          { name: 'dsCidades', options: { serverDataKey: 'cidades' } },
        ]),
      { wrapper },
    );

    await waitFor(() => {
      expect(result.current.getDataSource('dsPessoas')?.dataSource.getRecords()).toHaveLength(2);
    });
    expect(result.current.getDataSource('dsCidades')?.dataSource.getRecords()).toEqual([
      { id: 10, nome: 'Curitiba' },
    ]);
    expect(result.current.errors).toEqual([]);
    expect(result.current.isAnyLoading).toBe(false);
    expect(Object.keys(result.current.serializeAll())).toEqual(['dsPessoas', 'dsCidades']);
    // Sem aviso de hooks chamados fora do corpo do componente.
    expect(erroConsole.mock.calls.flat().join(' ')).not.toMatch(/Hook/);
    erroConsole.mockRestore();
  });

  it('aceita lista de tamanho variável mantendo as instâncias existentes', async () => {
    const { result, rerender } = renderHook(
      ({ nomes }: { nomes: string[] }) =>
        useArchbaseSSRDataSources<Pessoa, number>(
          nomes.map((n) => ({ name: n, options: { serverDataKey: n } })),
        ),
      { wrapper, initialProps: { nomes: ['pessoas'] } },
    );
    await waitFor(() => expect(result.current.getDataSource('pessoas')?.hasData).toBe(true));
    const instanciaPessoas = result.current.getDataSource('pessoas')?.dataSource;

    // Cresce: um hook com mais itens não pode mudar o número de hooks.
    rerender({ nomes: ['pessoas', 'cidades', 'produtos'] });
    await waitFor(() => expect(result.current.getDataSource('produtos')?.hasData).toBe(true));
    expect(result.current.sources.map((s) => s.name)).toEqual(['pessoas', 'cidades', 'produtos']);
    expect(result.current.getDataSource('pessoas')?.dataSource).toBe(instanciaPessoas);
    expect(result.current.getDataSource('cidades')?.recordCount).toBe(1);

    // Encolhe.
    rerender({ nomes: ['cidades'] });
    expect(result.current.sources.map((s) => s.name)).toEqual(['cidades']);
    expect(result.current.getDataSource('pessoas')).toBeUndefined();
  });

  it('refresh atualiza registros e estado de um item', async () => {
    const { result } = renderHook(
      () => useArchbaseSSRDataSources<Pessoa, number>([{ name: 'ds', options: { autoHydrate: false } }]),
      { wrapper },
    );
    await act(async () => {
      await result.current.getDataSource('ds')!.refresh([{ id: 5, nome: 'Edu' }]);
    });
    expect(result.current.getDataSource('ds')?.records).toEqual([{ id: 5, nome: 'Edu' }]);
    expect(result.current.isAnyLoading).toBe(false);
  });

  it('registra erro de hidratação por DataSource e aplica fallback', async () => {
    const erroConsole = vi.spyOn(console, 'error').mockImplementation(() => {});
    const { result } = renderHook(
      () =>
        useArchbaseSSRDataSources<Pessoa, number>([
          {
            name: 'dsQuebrado',
            options: {
              serverDataKey: 'texto',
              fallbackRecords: [{ id: 0, nome: 'Fallback' }],
              serializer: {
                serialize: () => '',
                deserialize: () => {
                  throw new Error('json inválido');
                },
              },
            },
          },
        ]),
      {
        wrapper: ({ children }) => (
          <ArchbaseSSRProvider serverData={{ texto: '{' }}>{children}</ArchbaseSSRProvider>
        ),
      },
    );
    await waitFor(() => expect(result.current.errors).toHaveLength(1));
    expect(result.current.errors[0].name).toBe('dsQuebrado');
    expect(result.current.getDataSource('dsQuebrado')?.records).toEqual([{ id: 0, nome: 'Fallback' }]);
    erroConsole.mockRestore();
  });
});

describe('useArchbaseSSRDataSource', () => {
  it('continua hidratando um DataSource isolado', async () => {
    const { result } = renderHook(
      () => useArchbaseSSRDataSource<Pessoa, number>('dsPessoas', { serverDataKey: 'pessoas' }),
      { wrapper },
    );
    await waitFor(() => expect(result.current.dataSource.getRecords()).toHaveLength(2));
    expect(result.current.error).toBeNull();
  });

  it('posiciona no currentIndex vindo do servidor', async () => {
    const { result } = renderHook(
      () => useArchbaseSSRDataSource<Pessoa, number>('dsPessoas', { serverDataKey: 'pessoas' }),
      {
        wrapper: ({ children }) => (
          <ArchbaseSSRProvider serverData={{ pessoas: { ...serverData.pessoas, currentIndex: 1 } }}>
            {children}
          </ArchbaseSSRProvider>
        ),
      },
    );
    await waitFor(() => expect(result.current.dataSource.getCurrentRecord()).toEqual({ id: 2, nome: 'Bia' }));
    expect(result.current.getMinimalState().currentIndex).toBe(1);
  });
});
