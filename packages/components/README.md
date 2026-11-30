# @archbase/components

UI components for Archbase React - data-aware form editors, data grid, viewers and business components.

## Installation

```bash
npm install @archbase/components @archbase/core @archbase/data @archbase/layout
# or
pnpm add @archbase/components @archbase/core @archbase/data @archbase/layout
# or
yarn add @archbase/components @archbase/core @archbase/data @archbase/layout
```

## Features

- **Data-aware editors** (bound to a DataSource through `dataSource` + `dataField`): `ArchbaseEdit`,
  `ArchbaseNumberEdit`, `ArchbaseDatePickerEdit`, `ArchbaseSelect`, `ArchbaseLookupEdit`, `ArchbaseCheckbox`,
  `ArchbaseMaskEdit`, `ArchbaseRichTextEdit`, `ArchbaseCpfCnpjInput`, `ArchbaseCurrencyInput`, and many more
- **Data grid**: `ArchbaseDataGrid` (beautiful-grid) and `ArchbaseDataGridAG`
  (AG Grid, same props), with `Columns` / `ArchbaseDataGridColumn`
- **Lists**: `ArchbaseList`, `ArchbaseTreeList`, `ArchbaseReorderList`, `ArchbaseListViewTable`
- **Viewers**: `ArchbasePDFViewer`, `ArchbaseDocViewer`, `ArchbaseXmlViewer`, `ArchbaseMarkdown`
- **Charts and timelines**: `ArchbaseTimeline`, `ArchbaseGantt`, `ArchbaseResourceTimeline`,
  `ArchbaseSparkline`, `ArchbaseArcGauge`, `ArchbaseLinearGauge`
- **Forms**: `ArchbaseFormWizard`, `ArchbaseStepper`, `ArchbaseFieldArray`, `ArchbaseJsonSchemaEditor`
- **Navigation, display and feedback**: `ArchbaseSpotlight`, `ArchbaseContextMenu`, `ArchbaseQRCode`,
  `ArchbaseCodeViewer`, `ArchbaseDataGridSkeleton`, `ArchbaseThermalPrinter`, ...

## Usage

```tsx
import { ArchbaseEdit, ArchbaseDataGrid, ArchbaseDataGridColumn, Columns } from '@archbase/components';
import { useArchbaseDataSourceV2 } from '@archbase/data';

function Pessoas() {
  const { dataSource } = useArchbaseDataSourceV2<Pessoa>({ name: 'dsPessoas', records: pessoas });

  return (
    <>
      <ArchbaseEdit label="Nome" dataSource={dataSource} dataField="nome" />

      <ArchbaseDataGrid<Pessoa, number> dataSource={dataSource} getRowId={(row) => row.id} height={400}>
        <Columns>
          <ArchbaseDataGridColumn<Pessoa> dataField="id" header="ID" dataType="integer" size={80} />
          <ArchbaseDataGridColumn<Pessoa> dataField="nome" header="Nome" dataType="text" size={240} />
        </Columns>
      </ArchbaseDataGrid>
    </>
  );
}
```

## Dependencies

```json
{
  "@mantine/carousel": "9.8.3",
  "@mantine/charts": "9.8.3",
  "@mantine/code-highlight": "9.8.3",
  "@mantine/core": "9.8.3",
  "@mantine/dates": "9.8.3",
  "@mantine/dropzone": "9.8.3",
  "@mantine/form": "9.8.3",
  "@mantine/hooks": "9.8.3",
  "@mantine/modals": "9.8.3",
  "@mantine/notifications": "9.8.3",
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
