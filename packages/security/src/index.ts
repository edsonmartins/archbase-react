// @archbase/security - Security and authentication components exports

// Authentication services
export * from './ArchbaseAccessToken';
export * from './ArchbaseAuthenticator';
export * from './ArchbaseTokenManager';
export * from './ArchbaseUser';
export * from './DefaultArchbaseTokenManager';

// Contextual authentication types
export * from './types/ContextualAuthentication';

// OAuth2 authentication
export * from './oauth2';

// Security management
export * from './ArchbaseSecurityManager';
export * from './ArchbaseTenantManager';

// User management services (core logic only)
export * from './ArchbaseUserService';
export * from './ArchbaseGroupService';
export * from './ArchbaseProfileService';
export * from './ArchbaseApiTokenService';
export * from './ArchbaseAccessTokenService';
export * from './ArchbaseResourceService';
export * from './ArchbaseSecurityDiagnosticsService';

// UI Components (non-modal components)
export * from './ArchbaseLogin';
export * from './ArchbaseMfaSetup';
export * from './ArchbaseResetPassword';

// Security types and domains
export * from './SecurityType';
export * from './SecurityDomain';
export * from './SecurityDiagnosticsDomain';

// Inspetor de capacidades (ferramenta de administração; não participa de autorização)
export * from './ArchbaseSecurityInspector';
// Reexportado do @archbase/core, onde passou a morar: quem já importava daqui continua valendo.
export { archbaseActionProps, ATRIBUTO_DE_ACAO } from '@archbase/core';
export * from './registroDeTelasInspecionadas';

// Security hooks
export * from './hooks';

// New Security Context System
export {
  ArchbaseSecurityProvider,
  ArchbaseViewSecurityProvider,
  DefaultSecurityLoading,
  // O contexto em si, para quem precisa consultá-lo SEM exigir que ele exista. O
  // `useArchbaseViewSecurity` lança quando não há provider, e há consumidores legítimos fora dele
  // — os templates, que funcionam com ou sem segurança em volta.
  ArchbaseViewSecurityContext,
  ArchbaseSecurityContext
} from './ArchbaseSecurityContext';

export { 
  useArchbaseSecurity, 
  useArchbaseViewSecurity, 
  useArchbaseSecureForm,
  useArchbasePermissionCheck 
} from './ArchbaseSecurityHooks';

export { 
  ArchbaseProtectedComponent,
  ArchbaseSecureActionButton,
  ArchbaseSecureFormField,
  withArchbaseSecurity
} from './ArchbaseSecurityComponents';

export type {
  ArchbaseSecurityContextType,
  ArchbaseViewSecurityContextType,
  ArchbaseSecurityProviderProps,
  ArchbaseViewSecurityProviderProps
} from './ArchbaseSecurityContext';

export type {
  ArchbaseProtectedComponentProps,
  ArchbaseSecureActionButtonProps,
  ArchbaseSecureFormFieldProps
} from './ArchbaseSecurityComponents';

export type {
  UseArchbaseSecureFormReturn
} from './ArchbaseSecurityHooks';

export type * from './types/ArchbaseSecurityTypes';
export * from './ArchbaseAuthenticatorHelpers';

// IdP externo (archbase-security-oidc): autenticador OIDC e administração de identidades externas
export * from './oidc';
export * from './ArchbaseExternalIdentityService';
export * from './ExternalIdentityDomain';
