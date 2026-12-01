import { injectable } from 'inversify'
import { ArchbaseAccessToken } from './ArchbaseAccessToken'
import { 
  ContextualAuthenticationResponse,
  ContextualAuthenticationRequest,
  FlexibleLoginRequest,
  SocialLoginRequest,
  RegisterUserRequest,
  SupportedContextsResponse,
  ContextValidationResponse,
  ArchbaseAuthenticatorLoginOptions,
  ArchbaseTenantLoginOption
} from './types/ContextualAuthentication'

export interface ArchbaseAuthenticator {
  // Métodos básicos (obrigatórios para compatibilidade)
  /**
   * Login com e-mail e senha. `options.tenantId` só vem quando o usuário escolheu o tenant depois de um
   * `TENANT_SELECTION_REQUIRED`; implementações de dois parâmetros continuam válidas.
   */
  login(username: string, password: string, options?: ArchbaseAuthenticatorLoginOptions): Promise<ArchbaseAccessToken>
  refreshToken(refresh_token: string): Promise<ArchbaseAccessToken>
  sendResetPasswordEmail(email: string): Promise<void>
  resetPassword(email: string, passwordResetToken: string, newPassword: string): Promise<void>
  
  // Métodos opcionais para autenticação avançada
  /**
   * Completa o login em duas etapas quando o usuário tem MFA/2FA: recebe o token de desafio
   * (retornado no `login`/`loginWithContext`/`loginFlexible` como `mfa_required`) + o código do segundo
   * fator (TOTP ou código de recuperação) e devolve os tokens reais.
   */
  verifyMfa?(challengeToken: string, code: string): Promise<ArchbaseAccessToken>

  /**
   * Encerra a sessão no servidor (`POST /api/v1/auth/logout` no archbase-security), que revoga o access e o
   * refresh token. O `logout()` do gerenciador chama antes de limpar o estado local, sem esperar e ignorando
   * falha. Sem este método, o logout é só local e o token segue válido até expirar. Implementação pronta:
   * `archbaseServerLogout`.
   */
  logout?(accessToken: string): Promise<void>

  /**
   * Tenants em que o e-mail pode entrar (`GET /api/v1/auth/tenants?email=`). O gerenciador chama quando o
   * login responde `TENANT_SELECTION_REQUIRED`, para a tela oferecer o seletor. Implementação pronta:
   * `fetchArchbaseLoginTenants`.
   */
  getLoginTenants?(email: string): Promise<ArchbaseTenantLoginOption[]>

  /** Login contextual com suporte a enrichers específicos da aplicação */
  loginWithContext?(request: ContextualAuthenticationRequest): Promise<ContextualAuthenticationResponse>
  
  /** Login flexível com email ou telefone */
  loginFlexible?(request: FlexibleLoginRequest): Promise<ContextualAuthenticationResponse>
  
  /** Login via provedores sociais (Google, Facebook, Apple) */
  loginSocial?(request: SocialLoginRequest): Promise<ContextualAuthenticationResponse>
  
  /** Registro de usuário com dados adicionais de negócio */
  register?(request: RegisterUserRequest): Promise<{ email: string; businessId?: string; message: string }>
  
  /** Lista contextos suportados pela implementação */
  getSupportedContexts?(): Promise<SupportedContextsResponse>
  
  /** Valida se um contexto específico é suportado */
  validateContext?(context: string): Promise<ContextValidationResponse>
}
