# @archbase/layout

Layout components for Archbase React.

## Installation

```bash
npm install @archbase/layout
# or
pnpm add @archbase/layout
# or
yarn add @archbase/layout
```

## Features

- **Split and resizable panes**: `ArchbaseSplitPane` (`ArchbaseSplitPanePane`, `ArchbaseSplitPaneResizer`)
  and `ArchbaseResizableLayout`
- **Dock layout**: `ArchbaseDockLayout` and `ArchbaseDockLayoutPreset` (Dockview), `ArchbaseDockableContainer`
- **Mosaic layout**: `ArchbaseMosaicLayout`
- **Spaces**: `ArchbaseSpaceViewPort`, `ArchbaseSpaceFill`, `ArchbaseSpaceFixed`, `ArchbaseSpaceLeft`,
  `ArchbaseSpaceTop`, `ArchbaseSpaceRight`, ... (anchored, resizable areas)
- **Containers**: `ArchbaseAdvancedTabs`, `ArchbaseFloatingWindow`, `ArchbaseForm`
- **Mantine aliases**: `ArchbaseCard`, `ArchbaseContainer`, `ArchbaseGroup`, `ArchbaseStack`

## Usage

```tsx
import { ArchbaseSplitPane, ArchbaseSplitPanePane, ArchbaseSplitPaneResizer } from '@archbase/layout';

<ArchbaseSplitPane direction="row">
  <ArchbaseSplitPanePane defaultSize={30}>
    <FilterPanel />
  </ArchbaseSplitPanePane>
  <ArchbaseSplitPaneResizer />
  <ArchbaseSplitPanePane defaultSize={70}>
    <ResultList />
  </ArchbaseSplitPanePane>
</ArchbaseSplitPane>;
```

## Dependencies

```json
{
  "@mantine/core": "9.8.3",
  "@mantine/dates": "9.8.3",
  "@mantine/hooks": "9.8.3",
  "@mantine/notifications": "9.8.3",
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
