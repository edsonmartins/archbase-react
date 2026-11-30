# @archbase/advanced

Advanced components for Archbase React - query builder and filter components.

## Installation

```bash
npm install @archbase/advanced
# or
pnpm add @archbase/advanced
# or
yarn add @archbase/advanced
```

## Features

- **QueryBuilder**: `ArchbaseQueryBuilder` - quick, simple and advanced filters with saved filters
  (used by the panel templates of `@archbase/template`)
- **Filter components**: `ArchbaseSimpleFilter`, `ArchbaseAdvancedFilter`, `ArchbaseCompositeFilter`,
  `ArchbaseDetailedFilter`, `ArchbaseSaveFilter`, `ArchbaseFilterSelectFields`, `ArchbaseFilterSelectRange`,
  `ArchbaseInputSearch`
- **Global search**: `ArchbaseGlobalFilter` - search box that builds an RSQL expression over several fields
- **Query generation**: `buildFrom` (RSQL) and `GraphQLQueryBuilder`
- **Filter model**: `QueryFields`, `QueryField`, operators (`OP_EQUALS`, `OP_CONTAINS`, `OP_BETWEEN`, ...)
  and helpers (`getDefaultEmptyFilter`, `getQuickFilterFields`, ...)

Kanban boards live in [`@archbase/kanban`](https://www.npmjs.com/package/@archbase/kanban).

## Usage

```tsx
import { ArchbaseGlobalFilter } from '@archbase/advanced';

<ArchbaseGlobalFilter
  searchableFields={['nome', 'email']}
  minFilterValueLength={3}
  onFilter={(rsql, value) => {
    // rsql: OR expression over the searchable fields, ready to send to the backend
    setFilter(rsql);
  }}
/>;
```

## Dependencies

```json
{
  "@mantine/core": "9.8.3",
  "@mantine/dates": "9.8.3",
  "@mantine/hooks": "9.8.3",
  "@tabler/icons-react": "^3.29.0",
  "react": "^19.2.0",
  "react-dom": "^19.2.0"
}
```

In practice React 19.2+ is required, because Mantine 9 requires `react ^19.2.0`.

## License

MIT © Edson Martins

## Documentation

For full documentation, visit [https://react.archbase.dev](https://react.archbase.dev)
