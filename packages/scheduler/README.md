# @archbase/scheduler

Linha do tempo por recurso: uma faixa por veículo, sala ou pessoa, e os eventos posicionados no
tempo. É o componente por trás de telas como a de detalhes de jornada.

## De onde veio

É um fork de [`mantine-resource-timeline`](https://www.npmjs.com/package/mantine-resource-timeline)
8.1.2, de Jan Vollmer, sob licença MIT — preservada em `LICENSE.upstream`.

**Por que forkar.** O original declara `@mantine/core ^8.2.8` como peer e não tem versão para o
Mantine 9; a última publicada continua no 8. Os pacotes do Archbase exigem a versão exata do Mantine 9 (hoje 9.8.3), então
qualquer projeto que use os dois fica com um peer não atendido — e a incompatibilidade de peer só se
manifesta em runtime, quando manifesta.

Na prática o componente usa só doze APIs do Mantine, todas básicas e presentes no 9: `Box`, `Button`,
`Center`, `Flex`, `Paper`, `Tooltip`, `useMantineTheme`, `useProps` e quatro tipos. O peer conservador
era o único impedimento real.

Forkar, em vez de esperar o upstream, também abre espaço para evoluir o componente conforme o que os
projetos precisam.

## API

Compatível com a do original — trocar o import basta:

```diff
-import { Scheduler, useSchedulerController } from 'mantine-resource-timeline'
+import { Scheduler, useSchedulerController } from '@archbase/scheduler'
```

Os nomes também estão disponíveis com o prefixo da casa (`ArchbaseScheduler`,
`useArchbaseSchedulerController`), para código novo.

Uso básico:

```tsx
import { ArchbaseScheduler, useArchbaseSchedulerController } from '@archbase/scheduler'

function Jornadas({ veiculos, eventos }) {
  const controller = useArchbaseSchedulerController({
    viewStartDate: new Date('2026-11-30T00:00:00'),
    viewEndDate: new Date('2026-12-01T00:00:00'),
  })

  return (
    <ArchbaseScheduler
      controller={controller}
      resources={veiculos}
      data={eventos}
      resourceIdAccessor="id"
      dataIdAccessor="id"
      dataResourceIdAccessor="veiculoId"
      startDateAccessor="inicio"
      endDateAccessor="fim"
    />
  )
}
```

Não esqueça o CSS:

```ts
import '@archbase/scheduler/dist/index.css'
```

## O que mudou em relação ao upstream

- peers passam a exigir Mantine 9.8.3, alinhado ao resto do Archbase;
- `@date-fns/tz`, `date-fns`, `@tanstack/react-virtual`, `@use-gesture/react` e `valtio` deixam de
  ser peers e viram dependências: quem instala o pacote não precisa declarar nenhuma delas;
- aliases com o prefixo `Archbase`.

## Dependências

Peers:

```json
{
  "@mantine/core": "9.8.3",
  "@mantine/hooks": "9.8.3",
  "react": "^18.3.0 || ^19.2.0",
  "react-dom": "^18.3.0 || ^19.2.0"
}
```

React 19.2+ é necessário na prática, porque o Mantine 9 exige `react ^19.2.0`.

## Documentação

Documentação completa em [https://react.archbase.dev](https://react.archbase.dev)
