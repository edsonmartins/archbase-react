# @archbase/feature-flags

Feature flags integration for Archbase React using Unleash.

## Installation

```bash
npm install @archbase/feature-flags
# or
pnpm add @archbase/feature-flags
# or
yarn add @archbase/feature-flags
```

## Features

- **Provider**: `ArchbaseFeatureFlagsProvider` - connects to an Unleash proxy / frontend API
- **Hooks**: `useArchbaseFeatureFlag` (on/off) and `useArchbaseVariant` (A/B variants with payload)
- **Type safety**: `UnleashConfig`, `UseFeatureFlagResult`, `UseVariantResult`

## Usage

```tsx
import {
  ArchbaseFeatureFlagsProvider,
  useArchbaseFeatureFlag,
  useArchbaseVariant,
} from '@archbase/feature-flags';

<ArchbaseFeatureFlagsProvider
  config={{
    url: 'https://unleash.example.com/api/frontend',
    clientKey: 'my-frontend-token',
    appName: 'my-app',
    environment: 'production',
  }}
>
  <App />
</ArchbaseFeatureFlagsProvider>;

function NewDashboard() {
  const { enabled, loading } = useArchbaseFeatureFlag('new-dashboard');
  const { variant } = useArchbaseVariant('dashboard-layout');

  if (loading || !enabled) return null;
  return <Dashboard layout={variant?.name} />;
}
```

## Dependencies

```json
{
  "@mantine/core": "9.8.3",
  "react": "^18.3.0 || ^19.2.0",
  "react-dom": "^18.3.0 || ^19.2.0"
}
```

In practice React 19.2+ is required, because Mantine 9 requires `react ^19.2.0`.

## License

MIT © Edson Martins

## Documentation

For full documentation, visit [https://react.archbase.dev](https://react.archbase.dev)
