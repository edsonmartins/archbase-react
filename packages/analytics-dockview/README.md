# @archbase/analytics-dockview

Workspace de BI dockável para `@archbase/analytics`, sobre
[dockview](https://dockview.dev): Métricas, Consulta e Resultado como painéis que o usuário
arrasta, redimensiona, flutua e esconde. O layout persiste no `localStorage`.

Usa o estado de `@archbase/analytics-core` e os componentes de `@archbase/analytics-mantine`.

## Instalação

```bash
pnpm add @archbase/analytics-dockview @archbase/analytics-core @archbase/analytics-mantine
```

## Uso

```tsx
import { AnalyticsProvider } from '@archbase/analytics-core';
import { AnalyticsWorkspace } from '@archbase/analytics-dockview';

<AnalyticsProvider baseUrl="/api/analytics" ports={portas}>
  <AnalyticsWorkspace ownerId={usuario.id} storageKey="vendas-workspace" />
</AnalyticsProvider>;
```

`storageKey` isola o layout salvo por página (padrão `analytics-workspace-layout`);
`initialPreset` define o layout inicial quando não há layout salvo.

## Dependências

`dockview-react` é dependência de runtime. Peers:

```json
{
  "@archbase/analytics-core": "^4.5.0",
  "@archbase/analytics-mantine": "^4.5.0",
  "@mantine/core": "9.8.3",
  "@mantine/dates": "9.8.3",
  "@mantine/hooks": "9.8.3",
  "@tabler/icons-react": "^3.27.0",
  "react": "^18.3.0 || ^19.2.0",
  "react-dom": "^18.3.0 || ^19.2.0"
}
```

React 19.2+ é necessário na prática, porque o Mantine 9 exige `react ^19.2.0`.

## Documentação

Documentação completa em [https://react.archbase.dev](https://react.archbase.dev)
