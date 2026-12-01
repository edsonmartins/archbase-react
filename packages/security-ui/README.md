# @archbase/security-ui

Security administration UI for Archbase React - management views, modals and diagnostics built on
top of `@archbase/security`.

## Installation

```bash
npm install @archbase/security-ui
# or
pnpm add @archbase/security-ui
# or
yarn add @archbase/security-ui
```

## Features

- **Views**: `ArchbaseSecurityView` (users, groups and profiles management) and
  `ArchbaseApiTokenView` (API tokens)
- **Modals**: `UserModal`, `GroupModal`, `ProfileModal`, `ApiTokenModal`, `ApiTokenCreatedModal`,
  `PermissionsSelectorModal`
- **Components**: `ArchbaseDualListSelector`, `RenderProfileUserItem`
- **External IdP** (backend `archbase-security-oidc`): `ArchbaseIdentityMigrationView` (export, dry-run plan,
  execution with `planHash`, history), `ArchbaseScimTokenView` (create — value shown once —, list, revoke) and
  `ExternalIdentitiesPanel` (a user's IdP links), also shown inside `UserModal`, which disables the local
  password of linked users. Need `ArchbaseExternalIdentityService` registered as
  `ARCHBASE_IOC_API_TYPE.ExternalIdentity`
- **Security diagnostics**: `ArchbaseSecurityDiagnosticsView` and its panels
  (`OverviewPanel`, `EffectiveAccessPanel`, `SimulationPanel`, `SecurityTree`, ...)

Login, password reset and MFA screens (`ArchbaseLogin`, `ArchbaseResetPassword`, `ArchbaseMfaSetup`)
live in `@archbase/security`.

## Usage

```tsx
import {
  ArchbaseSecurityView,
  ArchbaseApiTokenView,
  ArchbaseSecurityDiagnosticsView,
} from '@archbase/security-ui';

// Users, groups and profiles administration
<ArchbaseSecurityView height="100%" width="100%" />;

// API tokens
<ArchbaseApiTokenView height="600px" />;

// Who can do what, and why
<ArchbaseSecurityDiagnosticsView height="100%" />;

// External IdP: identity migration and SCIM tokens
<ArchbaseIdentityMigrationView providers={['archguard']} height="100%" />;
<ArchbaseScimTokenView providers={['entra']} height="100%" />;
```

The views use the security services registered in the `@archbase/core` IoC container.

`ArchbaseApiTokenView` revokes tokens by id (`POST /api/v1/apiToken/{id}/revoke`, archbase-security 4.1+)
and shows the token value once, right after creation (`ApiTokenCreatedModal`), with a copy button: the
server stores only its hash and the listing never returns it.

## Dependencies

```json
{
  "react": "^19.2.0",
  "react-dom": "^19.2.0",
  "@mantine/core": "9.8.3",
  "@mantine/dates": "9.8.3",
  "@mantine/hooks": "9.8.3",
  "@mantine/modals": "9.8.3",
  "@mantine/notifications": "9.8.3",
  "@tabler/icons-react": "^3.27.0"
}
```

React 19.2+ is required (Mantine 9 requires `react ^19.2.0`).

## License

MIT © Edson Martins

## Documentation

For full documentation, visit [https://react.archbase.dev](https://react.archbase.dev)
