import type { ArchbaseRemoteApiClient } from '@archbase/data'
import type { ArchbaseTenantLoginOption } from './types/ContextualAuthentication'

/** Caminho padrão do logout no archbase-security (`archbase.security.logout.url`). */
export const ARCHBASE_AUTH_LOGOUT_PATH = '/api/v1/auth/logout'

/** Descoberta de tenants por e-mail, antes do login. */
export const ARCHBASE_AUTH_TENANTS_PATH = '/api/v1/auth/tenants'

/**
 * Encerra a sessão no archbase-security: o servidor revoga os tokens do usuário (access e refresh). Pronto
 * para usar como `ArchbaseAuthenticator.logout`:
 *
 * ```ts
 * logout = (accessToken: string) => archbaseServerLogout(this.client, accessToken)
 * ```
 *
 * Manda o token recebido, e não o do armazenamento, e sem a renovação automática do cliente no 401: no
 * logout, renovar a sessão para depois encerrá-la não faz sentido.
 */
export async function archbaseServerLogout(
  client: ArchbaseRemoteApiClient,
  accessToken: string,
  url: string = ARCHBASE_AUTH_LOGOUT_PATH
): Promise<void> {
  await client.post<undefined, unknown>(url, undefined, { Authorization: `Bearer ${accessToken}` }, true)
}

/**
 * Tenants em que o e-mail pode entrar (`GET /api/v1/auth/tenants?email=`). Endpoint anônimo e com limite de
 * consultas próprio no servidor (429 `TOO_MANY_ATTEMPTS`). Pronto para usar como
 * `ArchbaseAuthenticator.getLoginTenants`.
 */
export async function fetchArchbaseLoginTenants(
  client: ArchbaseRemoteApiClient,
  email: string,
  url: string = ARCHBASE_AUTH_TENANTS_PATH
): Promise<ArchbaseTenantLoginOption[]> {
  const resposta = await client.get<ArchbaseTenantLoginOption[]>(`${url}?email=${encodeURIComponent(email)}`, {}, true)
  return Array.isArray(resposta) ? resposta : []
}
