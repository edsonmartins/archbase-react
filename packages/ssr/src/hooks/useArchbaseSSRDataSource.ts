import { useEffect, useState, useRef } from 'react';
import { useArchbaseSSR } from '../providers/ArchbaseSSRProvider';
import { ArchbaseSSRDataSource } from '../datasource/ArchbaseSSRDataSource';
import { isServer } from '../utils/ArchbaseSSRUtils';

interface UseArchbaseSSRDataSourceOptions<T, ID> {
  /** Initial records for SSR */
  initialRecords?: T[];
  /** Server data key in SSR context */
  serverDataKey?: string;
  /** Auto-hydrate from server data */
  autoHydrate?: boolean;
  /** Fallback records if server data fails */
  fallbackRecords?: T[];
  /** Custom serialization/deserialization */
  serializer?: {
    serialize: (data: any) => string;
    deserialize: (data: string) => any;
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// Funções puras (sem hooks) compartilhadas por useArchbaseSSRDataSource e
// useArchbaseSSRDataSources. Ficam fora dos hooks para que a versão de vários
// DataSources possa aplicá-las a uma lista de tamanho variável sem chamar
// hooks dentro de laços ou inicializadores — o que viola as regras de hooks.
// ─────────────────────────────────────────────────────────────────────────────

function criarDataSource<T extends Record<string, any>, ID>(
  name: string,
  options: UseArchbaseSSRDataSourceOptions<T, ID>
): ArchbaseSSRDataSource<T, ID> {
  const ds = new ArchbaseSSRDataSource<T, ID>(name);
  const initialRecords = options.initialRecords ?? [];
  if (isServer && initialRecords.length > 0) {
    (ds as any).setRecords(initialRecords);
  }
  return ds;
}

/**
 * Hidrata o DataSource a partir de `serverData`. Devolve o erro ocorrido (já
 * tendo aplicado `fallbackRecords`, se houver) ou `null`.
 */
function hidratarDataSource<T extends Record<string, any>, ID>(
  dataSource: ArchbaseSSRDataSource<T, ID>,
  serverData: any,
  options: UseArchbaseSSRDataSourceOptions<T, ID>
): Error | null {
  const { serverDataKey, fallbackRecords = [], serializer } = options;
  try {
    let dataToHydrate: any = null;

    if (serverData) {
      dataToHydrate = serverDataKey ? serverData[serverDataKey] : serverData;
    }

    if (typeof dataToHydrate === 'string') {
      if (serializer?.deserialize) {
        dataToHydrate = serializer.deserialize(dataToHydrate);
      } else {
        dataSource.deserializeState(dataToHydrate);
        return null;
      }
    }

    if (dataToHydrate && Array.isArray(dataToHydrate.records)) {
      (dataSource as any).setRecords(dataToHydrate.records);
      if (typeof dataToHydrate.currentIndex === 'number') {
        dataSource.gotoRecord(dataToHydrate.currentIndex);
      }
    } else if (fallbackRecords.length > 0) {
      (dataSource as any).setRecords(fallbackRecords);
    }
    return null;
  } catch (err) {
    console.error('Failed to hydrate DataSource:', err);
    if (fallbackRecords.length > 0) {
      (dataSource as any).setRecords(fallbackRecords);
    }
    return err instanceof Error ? err : new Error('Hydration failed');
  }
}

type DefinirEstado = (estado: { isLoading?: boolean; error?: Error | null }) => void;

/**
 * Monta o objeto público de um DataSource (o mesmo formato devolvido por
 * useArchbaseSSRDataSource). `definirEstado` é o setter de loading/erro.
 */
function montarControle<T extends Record<string, any>, ID>(
  dataSource: ArchbaseSSRDataSource<T, ID>,
  options: UseArchbaseSSRDataSourceOptions<T, ID>,
  estado: { isLoading: boolean; error: Error | null; isHydrated: boolean },
  definirEstado: DefinirEstado
) {
  const { serializer } = options;

  /**
   * Serialize current DataSource state for client navigation
   */
  const serializeState = () => {
    if (serializer?.serialize) {
      return serializer.serialize(dataSource.createSnapshot());
    }
    return dataSource.serializeState();
  };

  /**
   * Restore DataSource from serialized state
   */
  const deserializeState = (serializedState: string) => {
    try {
      if (serializer?.deserialize) {
        const data = serializer.deserialize(serializedState);
        dataSource.restoreFromSnapshot(data);
      } else {
        dataSource.deserializeState(serializedState);
      }
    } catch (err) {
      console.error('Failed to deserialize DataSource state:', err);
      definirEstado({ error: err instanceof Error ? err : new Error('Deserialization failed') });
    }
  };

  /**
   * Get minimal state for performance-critical scenarios
   */
  const getMinimalState = () => {
    return {
      recordCount: dataSource.getRecordCount(),
      currentIndex: dataSource.getRecordIndex(),
      hasData: dataSource.hasData(),
      isActive: dataSource.isActive()
    };
  };

  /**
   * Refresh data source (useful for client-side navigation)
   */
  const refresh = async (newRecords?: T[]) => {
    definirEstado({ isLoading: true, error: null });
    let error: Error | null = null;
    try {
      if (newRecords) {
        (dataSource as any).setRecords(newRecords);
      } else {
        dataSource.refreshData();
      }
    } catch (err) {
      error = err instanceof Error ? err : new Error('Refresh failed');
    }
    definirEstado({ isLoading: false, error });
  };

  return {
    dataSource,
    isLoading: estado.isLoading,
    error: estado.error,
    isHydrated: estado.isHydrated,
    serializeState,
    deserializeState,
    getMinimalState,
    refresh,
    // Convenience getters
    records: dataSource.getRecords(),
    currentRecord: dataSource.getCurrentRecord(),
    recordCount: dataSource.getRecordCount(),
    hasData: dataSource.hasData()
  };
}

/**
 * SSR-compatible hook for DataSource management
 */
export function useArchbaseSSRDataSource<T extends Record<string, any>, ID>(
  name: string,
  options: UseArchbaseSSRDataSourceOptions<T, ID> = {}
) {
  const { autoHydrate = true, serverDataKey, fallbackRecords, serializer } = options;

  const { isHydrated, serverData } = useArchbaseSSR();
  const [dataSource] = useState(() => criarDataSource<T, ID>(name, options));

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const hasHydratedRef = useRef(false);

  // Hydrate from server data
  useEffect(() => {
    if (!isHydrated || hasHydratedRef.current || !autoHydrate) return;
    hasHydratedRef.current = true;
    setError(hidratarDataSource(dataSource, serverData, options));
    setIsLoading(false);
    // `options` entra pelos campos individuais para não reexecutar a cada render
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isHydrated, serverData, serverDataKey, autoHydrate, fallbackRecords, dataSource, serializer]);

  const definirEstado: DefinirEstado = (novo) => {
    if (novo.isLoading !== undefined) setIsLoading(novo.isLoading);
    if (novo.error !== undefined) setError(novo.error);
  };

  return montarControle(dataSource, options, { isLoading, error, isHydrated }, definirEstado);
}

type ConfigDataSourceSSR<T, ID> = {
  name: string;
  options?: UseArchbaseSSRDataSourceOptions<T, ID>;
};

/**
 * Hook for managing multiple DataSources with SSR.
 *
 * Usa um número fixo de hooks, independente do tamanho da lista: os DataSources
 * são criados sem hooks (um por `name`) e guardados num Map estável; loading e
 * erro de todos ficam num único estado indexado por `name`. Por isso a lista
 * pode mudar entre renders: um `name` novo cria (e hidrata) um DataSource novo,
 * um `name` removido é descartado, e os demais mantêm a mesma instância.
 * As `options` de um `name` são lidas quando o DataSource dele é criado.
 */
export function useArchbaseSSRDataSources<T extends Record<string, any>, ID>(
  dataSources: Array<ConfigDataSourceSSR<T, ID>>
) {
  const { isHydrated, serverData } = useArchbaseSSR();
  const [instancias] = useState(() => new Map<string, ArchbaseSSRDataSource<T, ID>>());
  const [estados, setEstados] = useState<
    Record<string, { isLoading: boolean; error: Error | null }>
  >({});
  const hidratadosRef = useRef(new Set<string>());

  // Cria (de forma idempotente) os DataSources que ainda não existem.
  // Criar uma instância sem efeitos colaterais externos é seguro durante o render.
  for (const { name, options = {} } of dataSources) {
    if (!instancias.has(name)) {
      instancias.set(name, criarDataSource<T, ID>(name, options));
    }
  }

  const chaveNomes = dataSources.map((d) => d.name).join(' ');

  // Descarta DataSources cujo `name` saiu da lista.
  useEffect(() => {
    const atuais = new Set(chaveNomes ? chaveNomes.split(' ') : []);
    const removidos = Array.from(instancias.keys()).filter((nome) => !atuais.has(nome));
    if (removidos.length === 0) return;
    for (const nome of removidos) {
      instancias.delete(nome);
      hidratadosRef.current.delete(nome);
    }
    setEstados((anterior) => {
      if (!removidos.some((nome) => nome in anterior)) return anterior;
      const proximo = { ...anterior };
      for (const nome of removidos) delete proximo[nome];
      return proximo;
    });
  }, [chaveNomes, instancias]);

  // Hidrata cada DataSource uma única vez, quando o provider estiver hidratado.
  useEffect(() => {
    if (!isHydrated) return;
    const erros: Record<string, Error | null> = {};
    for (const { name, options = {} } of dataSources) {
      if (hidratadosRef.current.has(name) || options.autoHydrate === false) continue;
      const ds = instancias.get(name);
      if (!ds) continue;
      hidratadosRef.current.add(name);
      erros[name] = hidratarDataSource(ds, serverData, options);
    }
    if (Object.keys(erros).length > 0) {
      setEstados((anterior) => {
        const proximo = { ...anterior };
        for (const [nome, error] of Object.entries(erros)) {
          proximo[nome] = { isLoading: false, error };
        }
        return proximo;
      });
    }
    // `dataSources` costuma ser um array literal novo a cada render; a mudança
    // relevante (nomes) é capturada por `chaveNomes`.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isHydrated, serverData, chaveNomes, instancias]);

  const sources = dataSources.map(({ name, options = {} }) => {
    const estado = estados[name] ?? { isLoading: false, error: null };
    const definirEstado: DefinirEstado = (novo) =>
      setEstados((anterior) => {
        const atual = anterior[name] ?? { isLoading: false, error: null };
        return {
          ...anterior,
          [name]: {
            isLoading: novo.isLoading ?? atual.isLoading,
            error: novo.error !== undefined ? novo.error : atual.error
          }
        };
      });
    return {
      name,
      ...montarControle(
        instancias.get(name) as ArchbaseSSRDataSource<T, ID>,
        options,
        { ...estado, isHydrated },
        definirEstado
      )
    };
  });

  /**
   * Get DataSource by name
   */
  const getDataSource = (name: string) => {
    return sources.find(source => source.name === name);
  };

  /**
   * Serialize all DataSources
   */
  const serializeAll = () => {
    return sources.reduce((acc, source) => {
      acc[source.name] = source.serializeState();
      return acc;
    }, {} as Record<string, string>);
  };

  /**
   * Check if any DataSource is loading
   */
  const isAnyLoading = sources.some(source => source.isLoading);

  /**
   * Get all errors from DataSources
   */
  const errors = sources
    .filter(source => source.error)
    .map(source => ({ name: source.name, error: source.error }));

  return {
    sources,
    getDataSource,
    serializeAll,
    isAnyLoading,
    errors,
    isHydrated
  };
}
