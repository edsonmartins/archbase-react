import React, { ReactNode, useContext, useEffect, useMemo, useRef } from 'react';
import { Alert, Center, Loader } from '@mantine/core';
import { ArchbaseSecurityContext, ArchbaseViewSecurityContext } from '@archbase/security';

/**
 * Guarda de tela dos templates.
 *
 * <p><b>Opt-in.</b> O bloqueio só acontece com `enforcePermissions` ligado. Desligado (padrão),
 * o wrapper apenas renderiza os filhos, exatamente como sempre fez — `requiredPermissions` nunca
 * foi verificado, e sistemas com permissões mal cadastradas passariam a ver "acesso negado" em
 * produção. Nesse caso, em desenvolvimento, é emitido um aviso (uma vez por configuração).
 *
 * <p>Com `enforcePermissions`, `requiredPermissions` e contexto de segurança, a tela só aparece se
 * o usuário tiver TODAS as permissões; caso contrário renderiza `fallbackComponent` (ou um aviso
 * padrão de acesso negado). Sem `requiredPermissions` ou sem contexto de segurança em volta,
 * apenas renderiza os filhos.
 *
 * <p>De onde vem a resposta:
 * <ol>
 *   <li>Dentro de um `ArchbaseViewSecurityProvider`: `hasAllPermissions(requiredPermissions)` do
 *       contexto da tela — o mesmo critério do `requiredPermissions` do próprio provider.</li>
 *   <li>Só com o `ArchbaseSecurityProvider` global: `hasResourcePermission(resourceName, p)` quando
 *       há `resourceName` e `p` não traz recurso (`"recurso:acao"`), senão `hasGlobalPermission(p)`.</li>
 * </ol>
 *
 * <p><b>Carregamento.</b> Enquanto as permissões não chegaram, nem a tela nem o fallback aparecem
 * (mostra um loader). No caso 1 os filhos são montados ESCONDIDOS durante a carga: o
 * `ArchbaseViewSecurityProvider` só aceita registro de ações antes do `apply()`, e desmontá-los
 * apagaria do catálogo as ações dos botões da tela. Atenção: conteúdo em portal (ex.: `Modal`)
 * não é escondido pelo contêiner; ele só fica visível se já estiver aberto durante a carga.
 *
 * <p><b>Falha.</b> Se a carga das permissões falhar (`error`/`permissionsUnavailable`), a guarda
 * nega: a tela pediu permissões explicitamente e "não deu para saber" não é "tem permissão".
 */
interface ConditionalSecurityWrapperProps {
  children: ReactNode;
  /** Nome do recurso (usado para qualificar `requiredPermissions` no contexto global) */
  resourceName?: string;
  /** Descrição opcional do recurso */
  resourceDescription?: string;
  /** Permissões obrigatórias para acessar a tela (todas são exigidas) */
  requiredPermissions?: string[];
  /** Componente exibido quando o acesso é negado */
  fallbackComponent?: ReactNode;
  /** Aplica `requiredPermissions` à tela (opt-in, padrão `false`) */
  enforcePermissions?: boolean;
  /** Callback quando a segurança da tela está pronta (recebe o security manager da tela, se houver) */
  onSecurityReady?: (manager: any) => void;
  /** Callback quando o acesso é negado */
  onAccessDenied?: () => void;
}

type Decisao = 'livre' | 'carregando' | 'permitido' | 'negado';

// Configurações já avisadas (requiredPermissions sem enforcePermissions), para avisar uma vez só.
const avisosEmitidos = new Set<string>();

function avisarSemEnforcement(resourceName: string | undefined, permissoes: string[]) {
  // Mesmo critério de @archbase/security. `process.env.NODE_ENV` escrito por extenso para que o
  // bundler o substitua; sem `process` (e sem substituição), não avisa.
  try {
    if (process.env.NODE_ENV === 'production') {
      return;
    }
  } catch {
    return;
  }
  const chave = `${resourceName ?? ''}|${permissoes.join(',')}`;
  if (avisosEmitidos.has(chave)) {
    return;
  }
  avisosEmitidos.add(chave);
  console.warn(
    `[ArchbaseTemplate] requiredPermissions (${permissoes.join(', ')})` +
      (resourceName ? ` do recurso "${resourceName}"` : '') +
      ' NÃO está sendo aplicado: a tela é exibida sem verificar permissões. ' +
      'Para bloquear a tela quando o usuário não tiver essas permissões, passe ' +
      '`enforcePermissions` ao template (ex.: <ArchbaseGridTemplate requiredPermissions={[...]} enforcePermissions />) ' +
      'e confira antes se as permissões estão cadastradas para os usuários.',
  );
}

/** Apenas para testes: esquece os avisos já emitidos. */
export const __resetAvisosSegurancaTemplate = () => avisosEmitidos.clear();

const ESTILO_VISIVEL: React.CSSProperties = { display: 'contents' };
const ESTILO_OCULTO: React.CSSProperties = { display: 'none' };

export const ArchbaseTemplateAccessDenied: React.FC<{ requiredPermissions?: string[] }> = ({ requiredPermissions }) => (
  <Center p="xl" style={{ width: '100%', height: '100%' }}>
    <Alert color="red" variant="light" title="Acesso negado" data-testid="archbase-template-access-denied">
      Você não possui permissão para acessar esta área.
      {requiredPermissions && requiredPermissions.length > 0 ? (
        <div>
          <small>Permissões necessárias: {requiredPermissions.join(', ')}</small>
        </div>
      ) : null}
    </Alert>
  </Center>
);

const DefaultSecurityLoader: React.FC = () => (
  <Center p="xl" style={{ width: '100%', height: '100%' }} data-testid="archbase-template-security-loading">
    <Loader size="sm" />
  </Center>
);

export const ArchbaseConditionalSecurityWrapper: React.FC<ConditionalSecurityWrapperProps> = ({
  children,
  resourceName,
  requiredPermissions,
  fallbackComponent,
  enforcePermissions = false,
  onSecurityReady,
  onAccessDenied,
}) => {
  const viewContext = useContext(ArchbaseViewSecurityContext);
  const globalContext = useContext(ArchbaseSecurityContext);

  const declaradas = requiredPermissions && requiredPermissions.length > 0 ? requiredPermissions : null;
  // Sem enforcePermissions, requiredPermissions não bloqueia nada (comportamento histórico).
  const exigidas = enforcePermissions ? declaradas : null;
  const chaveExigidas = exigidas ? exigidas.join('|') : '';
  const chaveDeclaradas = declaradas ? declaradas.join('|') : '';

  useEffect(() => {
    if (declaradas && !enforcePermissions) {
      avisarSemEnforcement(resourceName, declaradas);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chaveDeclaradas, enforcePermissions, resourceName]);

  const decisao: Decisao = useMemo(() => {
    if (!exigidas) {
      return 'livre';
    }
    if (viewContext) {
      if (viewContext.isLoading) return 'carregando';
      if (viewContext.error) return 'negado';
      return viewContext.hasAllPermissions(exigidas) ? 'permitido' : 'negado';
    }
    if (globalContext) {
      if (globalContext.isLoading) return 'carregando';
      if (globalContext.error || globalContext.permissionsUnavailable) return 'negado';
      const tem = exigidas.every((permissao) =>
        resourceName && !permissao.includes(':')
          ? globalContext.hasResourcePermission(resourceName, permissao)
          : globalContext.hasGlobalPermission(permissao),
      );
      return tem ? 'permitido' : 'negado';
    }
    // Sem contexto de segurança: não há como verificar — nada muda.
    return 'livre';
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chaveExigidas, viewContext, globalContext, resourceName]);

  const onAccessDeniedRef = useRef(onAccessDenied);
  onAccessDeniedRef.current = onAccessDenied;
  const onSecurityReadyRef = useRef(onSecurityReady);
  onSecurityReadyRef.current = onSecurityReady;

  useEffect(() => {
    if (decisao === 'negado') {
      onAccessDeniedRef.current?.();
    }
  }, [decisao]);

  const manager = viewContext?.securityManager ?? null;
  const pronto = viewContext
    ? !viewContext.isLoading && !viewContext.error
    : Boolean(globalContext) && !globalContext?.isLoading;
  useEffect(() => {
    if (pronto && (viewContext || globalContext)) {
      onSecurityReadyRef.current?.(manager);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pronto, manager]);

  if (decisao === 'livre') {
    return <>{children}</>;
  }

  if (decisao === 'negado') {
    return <>{fallbackComponent ?? <ArchbaseTemplateAccessDenied requiredPermissions={exigidas ?? undefined} />}</>;
  }

  // Carregando ou permitido. No contexto de tela os filhos ficam montados (escondidos durante a
  // carga) para registrarem suas ações; a mesma estrutura nos dois estados evita remontagem.
  if (viewContext) {
    const carregando = decisao === 'carregando';
    return (
      <>
        {carregando ? <DefaultSecurityLoader /> : null}
        <div
          style={carregando ? ESTILO_OCULTO : ESTILO_VISIVEL}
          aria-hidden={carregando || undefined}
          data-archbase-security-guard=""
        >
          {children}
        </div>
      </>
    );
  }

  return decisao === 'carregando' ? <DefaultSecurityLoader /> : <>{children}</>;
};

/**
 * Indica se há contexto de segurança disponível para os templates.
 * IMPORTANTE: Retorna valor estável para evitar re-renders infinitos
 */
export const useConditionalSecurity = (resourceName?: string) => {
  const viewContext = useContext(ArchbaseViewSecurityContext);
  const globalContext = useContext(ArchbaseSecurityContext);
  const isSecurityAvailable = Boolean(viewContext || globalContext);
  return useMemo(() => ({
    shouldWrap: isSecurityAvailable && !!resourceName,
    isSecurityAvailable,
    hasResourceName: !!resourceName
  }), [resourceName, isSecurityAvailable]);
};
