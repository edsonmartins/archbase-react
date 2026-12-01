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
  `useArchbaseAuthenticationManager` (login, logout, token refresh, MFA, password-change flow, tenant
  selection on `TENANT_SELECTION_REQUIRED`, 429 `TOO_MANY_ATTEMPTS` back-off)
- **HTTP authenticator helpers**: `archbaseServerLogout` (`POST /api/v1/auth/logout`, for
  `ArchbaseAuthenticator.logout`) and `fetchArchbaseLoginTenants` (`GET /api/v1/auth/tenants`, for
  `ArchbaseAuthenticator.getLoginTenants`)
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
  const auth = useArchbaseAuthenticationManager({});

  return (
    <ArchbaseLogin
      onLogin={async (username, password, rememberMe, tenantId) => auth.login(username, password, rememberMe, tenantId)}
      error={auth.error}
      // filled after a 400 TENANT_SELECTION_REQUIRED, if the authenticator implements getLoginTenants
      tenantOptions={auth.tenantOptions}
      // set after a 429 TOO_MANY_ATTEMPTS: the submit button stays disabled, with a countdown
      loginBlockedUntil={auth.loginBlockedUntil}
      mfaRequired={auth.mfaRequired}
      onVerifyMfa={auth.verifyMfa}
      onCancelMfa={auth.cancelMfa}
    />
  );
}
```

`logout()` calls `ArchbaseAuthenticator.logout(accessToken)` when the authenticator implements it
(best-effort: not awaited, errors ignored) so the server revokes the tokens; without it the logout is
local only. A session that ends on its own (refresh denied, logout in another tab) is cleared without
calling the server.

`ArchbaseApiTokenService.revokeById(id)` revokes an API token by id (`POST /api/v1/apiToken/{id}/revoke`).
`revoke(token)` is deprecated: the server stores only the token hash and the listing does not return
the token value.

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
  "react": "^19.2.0",
  "react-dom": "^19.2.0"
}
```

React 19.2+ is required (Mantine 9 requires `react ^19.2.0`).

## License

MIT © Edson Martins

## Documentation

For full documentation, visit [https://react.archbase.dev](https://react.archbase.dev)
