# @archbase/data

Data management layer for Archbase React - DataSource, hooks and remote API services.

## Installation

```bash
npm install @archbase/data @archbase/core
# or
pnpm add @archbase/data @archbase/core
# or
yarn add @archbase/data @archbase/core
```

## Features

- **DataSource**: `ArchbaseDataSource` (local), `ArchbaseRemoteDataSource` (paginated, backed by a service),
  `ArchbaseLocalFilterDataSource` and `ArchbaseRemoteFilterDataSource`
- **DataSource v2**: `ArchbaseDataSourceV2` / `ArchbaseRemoteDataSourceV2` with
  `useArchbaseDataSourceV2` and `useArchbaseRemoteDataSourceV2` (immutable records, TanStack Query integration)
- **Hooks**: `useArchbaseDataSource`, `useArchbaseRemoteDataSource`, `useArchbaseDataSourceListener`,
  `useArchbaseRemoteServiceApi`, `useArchbaseStore`
- **Remote API**: `ArchbaseRemoteApiService` (base class for entity services) and
  `ArchbaseAxiosRemoteApiClient` (Axios client with token handling, downloads and `postMultipart`)
- **Pagination, sorting and RSQL filtering** built into the remote data sources

## Usage

### Entity service

```typescript
import { injectable, inject } from 'inversify';
import { ArchbaseRemoteApiService, ARCHBASE_IOC_API_TYPE, type ArchbaseRemoteApiClient } from '@archbase/data';

@injectable()
export class ClienteService extends ArchbaseRemoteApiService<Cliente, string> {
  constructor(@inject(ARCHBASE_IOC_API_TYPE.ApiClient) client: ArchbaseRemoteApiClient) {
    super(client);
  }
  protected getEndpoint() { return '/api/v1/clientes'; }
  protected configureHeaders() { return {}; }
  public getId(entity: Cliente) { return entity.id; }
  isNewRecord(entity: Cliente) { return !entity.id; }
}
```

### Remote DataSource

```tsx
import { useArchbaseRemoteDataSource, useArchbaseRemoteServiceApi } from '@archbase/data';

const service = useArchbaseRemoteServiceApi<ClienteService>(API_TYPE.Cliente);

const { dataSource, isLoading, error } = useArchbaseRemoteDataSource<Cliente, string>({
  name: 'dsClientes',
  service,
  pageSize: 25,
  loadOnStart: true,
});
```

### Local DataSource

```tsx
import { useArchbaseDataSource } from '@archbase/data';

const { dataSource } = useArchbaseDataSource<Cliente, string>({
  name: 'dsClientesLocal',
  initialData: clientes,
});
```

### File upload (multipart)

```typescript
const formData = new FormData();
formData.append('file', file);

const response = await apiClient.postMultipart<UploadResponse>('/api/upload', formData);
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
