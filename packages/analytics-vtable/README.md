# @archbase/analytics-vtable

Renderizador de tabela de resultado para `@archbase/analytics` sobre
[VisActor VTable](https://visactor.io/vtable) — a grade rica de BI, plugada pela porta
`tableRenderer` sem trazer o peso dela ao pacote base.

## Instalação

```bash
pnpm add @archbase/analytics-vtable
```

## Uso

```tsx
import { AnalyticsProvider } from '@archbase/analytics-core';
import { createVTableRenderer } from '@archbase/analytics-vtable';

<AnalyticsProvider
  baseUrl="/api/analytics"
  ports={{ ...portas, tableRenderer: createVTableRenderer() }}
>
  <MinhaTela />
</AnalyticsProvider>;
```

Sem a porta `tableRenderer`, as composições de `@archbase/analytics-mantine` usam a tabela
Mantine embutida.

## Dependências

`@visactor/vtable` é dependência de runtime. Peers:

```json
{
  "@archbase/analytics-core": "^4.5.0",
  "react": "^18.3.0 || ^19.2.0",
  "react-dom": "^18.3.0 || ^19.2.0"
}
```

## Documentação

Documentação completa em [https://react.archbase.dev](https://react.archbase.dev)
