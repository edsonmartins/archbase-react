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
- **External IdP (OIDC)**: `ArchbaseOidcAuthenticator` + `ArchbaseOidcCallback` — Authorization Code + PKCE against
  ArchGuard, Keycloak, Entra ID, Auth0 or Okta, wired to the backend module `archbase-security-oidc`
  (token exchange or IdP bearer used directly); `ArchbaseExternalIdentityService` for identity links,
  identity migration and SCIM tokens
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

### External IdP (OIDC)

Requires `archbase-security-oidc` in the backend (and `archbase.security.oidc.exchange.enabled=true` for the
`exchange` mode).

```tsx
import { ARCHBASE_IOC_API_TYPE, IOCContainer } from '@archbase/core';
import {
  ArchbaseExternalIdentityService,
  ArchbaseOidcAuthenticator,
  ArchbaseOidcCallback,
} from '@archbase/security';

const oidc = new ArchbaseOidcAuthenticator({
  issuer: 'https://sso.example.com/realms/acme',   // or authorizationEndpoint + tokenEndpoint
  clientId: 'acme-web',
  redirectUri: `${window.location.origin}/oidc/callback`,
  scopes: ['openid', 'profile', 'email', 'offline_access'],
  mode: 'exchange',                                 // 'exchange' (default) | 'direct'
});
IOCContainer.registerInstance(ARCHBASE_IOC_API_TYPE.Authenticator, oidc);
IOCContainer.registerService(ARCHBASE_IOC_API_TYPE.ExternalIdentity, ArchbaseExternalIdentityService);

// login button
<Button onClick={() => oidc.beginLogin({ returnTo: '/' })}>Sign in</Button>;

// route at redirectUri: completes the login, stores the token and reloads at returnTo
<Route path="/oidc/callback" element={<ArchbaseOidcCallback />} />;

// logout: revokes in the app, then redirects to the IdP end_session_endpoint
const { logout, accessToken } = useArchbaseAuthenticationManager({});
await oidc.logout(accessToken);
logout();
```

Token renewal never calls the Archbase `/refresh-token`: the returned token carries
`refresh_token = ARCHBASE_OIDC_SESSION_MARKER`, and `refreshToken()` re-runs the exchange while the IdP token is
valid, or refreshes it at the IdP (needs an IdP refresh token, usually the `offline_access` scope).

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
