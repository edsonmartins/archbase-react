# @archbase/ssr

Server-Side Rendering utilities for Archbase React, with TanStack Start / TanStack Query support.

## Installation

```bash
npm install @archbase/ssr
# or
pnpm add @archbase/ssr
# or
yarn add @archbase/ssr
```

## Features

- **SSR provider**: `ArchbaseSSRProvider` and `useArchbaseSSR` (`isSSR`, `isHydrated`, `serverData`)
- **Hydration-safe helpers**: `ClientOnly`, `ServerOnly`, `useHydrationSafeState`, `useClientEffect`,
  `useSSRSafeMediaQuery`
- **SSR DataSource**: `ArchbaseSSRDataSource`, `useArchbaseSSRDataSource`, `useArchbaseSSRDataSources`
  (serialization, hydration from server data)
- **TanStack Query**: `ArchbaseTanStackProvider`, `useArchbaseQuery` (optionally synced with a DataSource),
  `prepareServerQueries`, `serializeQueryClientState`, `withArchbaseTanStack`
- **Utilities**: `isServer`, `isClient`, `canUseDOM`, `safeLocalStorage`, `safeSessionStorage`,
  `serializeForSSR` / `deserializeFromSSR`, `createSSRId`, `clientOnly`, `serverOnly`

## Usage

```tsx
import { ArchbaseSSRProvider, ArchbaseTanStackProvider, ClientOnly } from '@archbase/ssr';
import { QueryClient } from '@tanstack/react-query';

const queryClient = new QueryClient();

function App() {
  return (
    <ArchbaseSSRProvider>
      <ArchbaseTanStackProvider queryClient={queryClient}>
        <YourAppContent />
        <ClientOnly fallback={<div>Loading...</div>}>
          <BrowserOnlyWidget />
        </ClientOnly>
      </ArchbaseTanStackProvider>
    </ArchbaseSSRProvider>
  );
}
```

### SSR DataSource

```tsx
import { useArchbaseSSRDataSource } from '@archbase/ssr';

function UsersList({ users }: { users: User[] }) {
  const { records, isHydrated } = useArchbaseSSRDataSource<User, string>('users', {
    initialRecords: users,
    autoHydrate: true,
  });

  if (!isHydrated) return <div>Loading...</div>;

  return (
    <ul>
      {records.map((user) => (
        <li key={user.id}>{user.name}</li>
      ))}
    </ul>
  );
}
```

### Multiple DataSources

```tsx
import { useArchbaseSSRDataSources } from '@archbase/ssr';

const { getDataSource, serializeAll, isAnyLoading, errors } = useArchbaseSSRDataSources([
  { name: 'dsPessoas', options: { serverDataKey: 'pessoas' } },
  { name: 'dsCidades', options: { serverDataKey: 'cidades' } },
]);
```

The hook uses a fixed number of React hooks regardless of the list size, so the list may change
between renders: new names create (and hydrate) a DataSource, removed names are dropped, and names
that stay keep the same instance. Each name's `options` are read when its DataSource is created.

> `useArchbaseQuery` does not use the `QueryClient` cache and does not fetch on mount: initial data
> comes from `ssrData` / `serverData.queries`, and `refetch()` calls `fetchFn` directly. Use
> `useQuery` from `@tanstack/react-query` when you need caching.

## Dependencies

```json
{
  "react": "^19.2.0",
  "react-dom": "^19.2.0",
  "@mantine/core": "9.8.3",
  "@mantine/hooks": "9.8.3",
  "@tanstack/react-query": "^5.0.0",
  "@tanstack/start": "^1.0.0"
}
```

React 19.2+ is required (Mantine 9 requires `react ^19.2.0`).

## License

MIT © Edson Martins

## Documentation

For full documentation, visit [https://react.archbase.dev](https://react.archbase.dev)
