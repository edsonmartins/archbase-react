# @archbase/tools

Development tools for Archbase React - debug panel, DataSource inspector, performance and memory
monitors. Meant for development builds.

## Installation

```bash
npm install @archbase/tools
# or
pnpm add @archbase/tools
# or
yarn add @archbase/tools
```

## Features

- **Debug**: `ArchbaseConsoleLogger` / `logger`, `ArchbaseDebugPanel`, `emitDebugInfo`
- **DataSource debugging**: `ArchbaseDataSourceInspector`, `useArchbaseDataSourceDebug`,
  `useArchbaseDataSourceRegistry` (works with DataSource v1 and v2)
- **Performance**: `ArchbasePerformanceMonitor` / `performanceMonitor`, `useArchbaseRenderTracker`,
  `useArchbaseWhyDidYouRender`
- **Dev utilities**: `ArchbaseStateInspector`, `ArchbaseLocalStorageViewer`, `ArchbaseNetworkMonitor`,
  `ArchbaseMemoryLeakDetector` / `memoryLeakDetector`, `ArchbaseErrorBoundary`

## Usage

```tsx
import {
  ArchbaseDebugPanel,
  ArchbaseDataSourceInspector,
  useArchbaseRenderTracker,
  logger,
} from '@archbase/tools';

const isDev = process.env.NODE_ENV === 'development';

function App() {
  return (
    <>
      <YourApp />
      {isDev && <ArchbaseDebugPanel position="bottom-right" />}
      {isDev && <ArchbaseDataSourceInspector dataSources={[{ name: 'clientes', dataSource }]} />}
    </>
  );
}

function ClienteForm(props: ClienteFormProps) {
  useArchbaseRenderTracker('ClienteForm', props);
  logger.info('ClienteForm rendered');
  // ...
}
```

## Dependencies

```json
{
  "@mantine/core": "9.8.3",
  "@mantine/hooks": "9.8.3",
  "@tabler/icons-react": "^3.0.0",
  "react": "^19.2.0",
  "react-dom": "^19.2.0"
}
```

In practice React 19.2+ is required, because Mantine 9 requires `react ^19.2.0`.

## License

MIT © Edson Martins

## Documentation

For full documentation, visit [https://react.archbase.dev](https://react.archbase.dev)
