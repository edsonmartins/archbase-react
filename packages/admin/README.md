# @archbase/admin

Admin interface components for Archbase React - main layout, sidebar, navigation, tabs and keep-alive routes.

## Installation

```bash
npm install @archbase/admin
# or
pnpm add @archbase/admin
# or
yarn add @archbase/admin
```

## Features

- **Admin layout**: `ArchbaseAdminMainLayout`, `ArchbaseAdminLayoutProvider`, `ArchbaseAdminLayoutHeader`,
  `ArchbaseAdminLayoutFooter`, `ArchbaseAdminTabContainer`
- **Sidebar**: `ArchbaseMantineSidebar` (variants `StandardSidebar`, `MinimalSidebar`, `RailSidebar`),
  with search, groups, badges and skeletons (`ArchbaseAdvancedSidebar` is deprecated)
- **Navigation**: `ArchbaseNavigationProvider`, `useArchbaseNavigationContext`, `NavigationProgressProvider`,
  `CommandPaletteButton` (Mantine Spotlight)
- **Tabs that keep state**: `ArchbaseAliveAbleRoutes` / `ArchbaseKeepAliveRoute` (keep-alive) and
  `ArchbaseStatefulRoutes` with `TabStoreProvider` / `useTabStore` (per-tab Zustand state)
- **Header actions**: `ArchbaseColorSchemeAction`, `ArchbaseChangeLanguageAction`, `ArchbaseHeaderNavAction`
- **Profile and drawers**: `ArchbaseMyProfileModal`, `ArchbaseDrawerContent`, `ArchbaseDrawerTrigger`, `useArchbaseDrawer`

## Usage

```tsx
import { ArchbaseAdminMainLayout, type ArchbaseNavigationItem } from '@archbase/admin';
import { IconUsers } from '@tabler/icons-react';

const navigationData: ArchbaseNavigationItem[] = [
  {
    label: 'Clientes',
    icon: <IconUsers />,
    link: '/clientes',
    category: 'Cadastros',
    color: 'blue',
    component: <ClientesView />,
    showInSidebar: true,
    keepAlive: true,
  },
];

function App() {
  return (
    <ArchbaseAdminMainLayout
      navigationRootLink="/"
      navigationData={navigationData}
      sidebarVariant="standard"
    />
  );
}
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
  "@tabler/icons-react": "^3.27.0",
  "react": ">=18.0.0",
  "react-dom": ">=18.0.0"
}
```

In practice React 19.2+ is required, because Mantine 9 requires `react ^19.2.0`.

## License

MIT © Edson Martins

## Documentation

For full documentation, visit [https://react.archbase.dev](https://react.archbase.dev)
