# @archbase/security

Security and authentication for Archbase React: authentication services, token management,
permission context, protected components and login screens.

## Installation

```bash
npm install @archbase/security
# or
pnpm add @archbase/security
# or
yarn add @archbase/security
```

## Features

- **Authentication**: `ArchbaseAuthenticator`, `ArchbaseTokenManager` / `DefaultArchbaseTokenManager`,
  `useArchbaseAuthenticationManager` (login, logout, token refresh, MFA, password-change flow)
- **OAuth2 / PKCE**: `ArchbaseAuthProvider`, `ArchbaseAuthContext` and helpers (`decodeJWT`, `fetchTokens`, ...)
- **Permissions**: `ArchbaseSecurityProvider` (user-level) and `ArchbaseViewSecurityProvider` (screen/resource-level),
  with `useArchbaseSecurity`, `useArchbaseViewSecurity`, `useArchbasePermissionCheck`, `useArchbaseSecureForm`
- **Protected UI**: `ArchbaseProtectedComponent`, `ArchbaseSecureActionButton`, `ArchbaseSecureFormField`,
  `withArchbaseSecurity`
- **Screens**: `ArchbaseLogin`, `ArchbaseResetPassword`, `ArchbaseMfaSetup`
- **Services**: user, group, profile, API token, access token and resource services
  (`ArchbaseUserService`, `ArchbaseGroupService`, `ArchbaseResourceService`, ...)
- **Multi-tenant**: `ArchbaseTenantManager`

## Usage

### Login

```tsx
import { ArchbaseLogin, useArchbaseAuthenticationManager } from '@archbase/security';

function LoginPage() {
  const { login, error } = useArchbaseAuthenticationManager({});

  return (
    <ArchbaseLogin
      onLogin={async (username, password, rememberMe) => login(username, password, rememberMe)}
      error={error}
    />
  );
}
```

### Permissions

```tsx
import {
  ArchbaseSecurityProvider,
  ArchbaseViewSecurityProvider,
  ArchbaseProtectedComponent,
  useArchbaseSecurity,
} from '@archbase/security';

<ArchbaseSecurityProvider user={currentUser}>
  <ArchbaseViewSecurityProvider resourceName="cadastro.cliente" resourceDescription="Clientes">
    <ArchbaseProtectedComponent actionName="delete" actionDescription="Excluir cliente">
      <button>Excluir</button>
    </ArchbaseProtectedComponent>
  </ArchbaseViewSecurityProvider>
</ArchbaseSecurityProvider>;

// Anywhere inside ArchbaseSecurityProvider
const { isAdmin, hasResourcePermission } = useArchbaseSecurity();
```

Authentication services are resolved through the IoC container of `@archbase/core`
(`ARCHBASE_IOC_API_TYPE.Authenticator`, `ARCHBASE_IOC_API_TYPE.TokenManager`).

## Dependencies

```json
{
  "@mantine/core": "9.8.3",
  "@mantine/dates": "9.8.3",
  "@mantine/hooks": "9.8.3",
  "@mantine/modals": "9.8.3",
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
