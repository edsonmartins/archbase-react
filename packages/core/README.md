# @archbase/core

Core utilities and foundation for Archbase React - providers, IoC container, error handling, i18n,
validation and RSQL.

## Installation

```bash
npm install @archbase/core
# or
pnpm add @archbase/core
# or
yarn add @archbase/core
```

## Features

- **Providers**: `ArchbaseGlobalProvider` (Mantine theme, notifications, i18n, IoC) and
  `ArchbaseAppProvider` / `useArchbaseAppContext` (user, company, date formats)
- **IoC container**: `IOCContainer` (InversifyJS) and the service keys in `ARCHBASE_IOC_API_TYPE`
- **Error handling**: `ArchbaseErrorBoundary`, `ArchbaseErrorFallback`, `withArchbaseErrorBoundary`,
  `useArchbaseErrorBoundary`, `ArchbaseError`, `ApiError`, `processErrorMessage` (reads the
  archbase-error-handling body: `message`, `globalErrors`, `fieldErrors`, `code`),
  `getArchbaseErrorCode`, `getArchbaseRetryAfterSeconds` (429 `TOO_MANY_ATTEMPTS`)
- **i18n**: `useArchbaseTranslation`, `initArchbaseTranslation`, `archbaseI18next`
- **Validation**: `ArchbaseValidator`, `ValidationErrorsProvider`, `useValidationErrors`
- **RSQL**: `builder`, `emit`, `parse` (AST-based parser and emitter)
- **Hooks and utilities**: `useArchbaseTheme`, `useArchbaseBool`, `useArchbaseSize`, masks, string,
  object and DOM helpers

## Usage

```tsx
import {
  ArchbaseGlobalProvider,
  ArchbaseErrorBoundary,
  ArchbaseErrorFallback,
  IOCContainer,
} from '@archbase/core';

<ArchbaseGlobalProvider colorScheme="light" containerIOC={IOCContainer.getContainer()}>
  <ArchbaseErrorBoundary FallbackComponent={ArchbaseErrorFallback}>
    <App />
  </ArchbaseErrorBoundary>
</ArchbaseGlobalProvider>;
```

### RSQL

```typescript
import { builder, emit } from '@archbase/core';

const rsql = emit(builder.and(builder.eq('status', 'ATIVO'), builder.ge('idade', 18)));
// status==ATIVO;idade>=18
```

## Dependencies

```json
{
  "@mantine/core": "9.8.3",
  "@mantine/dates": "9.8.3",
  "@mantine/hooks": "9.8.3",
  "@mantine/modals": "9.8.3",
  "@mantine/notifications": "9.8.3",
  "@mantine/spotlight": "9.8.3",
  "react": "^19.2.0",
  "react-dom": "^19.2.0"
}
```

React 19.2+ is required (Mantine 9 requires `react ^19.2.0`).

## License

MIT © Edson Martins

## Documentation

For full documentation, visit [https://react.archbase.dev](https://react.archbase.dev)
