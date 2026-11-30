# @archbase/template

Template components for Archbase React - high-level CRUD views (grid, form, panel, modal) built on
`@archbase/components` and `@archbase/data`.

## Installation

```bash
npm install @archbase/template
# or
pnpm add @archbase/template
# or
yarn add @archbase/template
```

## Features

- **List views**: `ArchbaseGridTemplate` (data grid + toolbar + filters), `ArchbasePanelTemplate`,
  `ArchbaseMasonryTemplate`, `ArchbaseSpaceTemplate`
- **Form views**: `ArchbaseFormTemplate`, `ArchbaseTwoColumnFormTemplate`, `ArchbaseFormModalTemplate`,
  `ArchbaseModalTemplate`
- **Lookup**: `ArchbaseLookupDataTemplate` and `useArchbaseLookup`
- **Optional security**: every template accepts `resourceName` / `resourceDescription`; when set, the template
  runs inside `@archbase/security` permissions (`ArchbaseSmartActionButton`, `ArchbaseConditionalSecurityWrapper`,
  `useOptionalTemplateSecurity`)

## Usage

```tsx
import { ArchbaseGridTemplate, ArchbaseFormTemplate } from '@archbase/template';
import { ArchbaseEdit, ArchbaseDataGridColumn, Columns } from '@archbase/components';

<ArchbaseGridTemplate<Cliente, string>
  title="Clientes"
  dataSource={dataSource}
  isLoading={isLoading}
  filterType="normal"
  positionActionsColumn="last"
  userActions={{ visible: true, allowRemove: true, onAddExecute: novo, onEditExecute: editar }}
  columns={
    <Columns>
      <ArchbaseDataGridColumn<Cliente> dataField="nome" header="Nome" dataType="text" size={240} />
      <ArchbaseDataGridColumn<Cliente> dataField="email" header="E-mail" dataType="text" size={240} />
    </Columns>
  }
/>;

<ArchbaseFormTemplate<Cliente, string> title="Cliente" dataSource={dataSource}>
  <ArchbaseEdit label="Nome" dataSource={dataSource} dataField="nome" />
</ArchbaseFormTemplate>;
```

## Dependencies

```json
{
  "@mantine/core": "9.8.3",
  "@mantine/dates": "9.8.3",
  "@mantine/hooks": "9.8.3",
  "@mantine/modals": "9.8.3",
  "@tabler/icons-react": "^3.26.0",
  "react": "^18.3.0 || ^19.2.0",
  "react-dom": "^18.3.0 || ^19.2.0"
}
```

In practice React 19.2+ is required, because Mantine 9 requires `react ^19.2.0`.

## License

MIT © Edson Martins

## Documentation

For full documentation, visit [https://react.archbase.dev](https://react.archbase.dev)
