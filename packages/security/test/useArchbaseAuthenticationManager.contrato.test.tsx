// @vitest-environment jsdom
/**
 * Contrato do gerenciador de autenticação com o archbase-security 4.x:
 * <ol>
 *   <li><b>MFA em todos os logins:</b> `login()` e `loginFlexible()` gravavam o desafio (`mfa_required` +
 *   `challenge_token`, sem tokens) como se fosse o token de acesso; só o `loginWithContext` o reconhecia.</li>
 *   <li><b>Logout no servidor:</b> o `logout()` só limpava o estado local e o token seguia válido até expirar.</li>
 *   <li><b>Tenant:</b> `400 TENANT_SELECTION_REQUIRED` virava só uma mensagem, sem as opções para escolher.</li>
 *   <li><b>429:</b> o prazo de `TOO_MANY_ATTEMPTS` não chegava à tela.</li>
 * </ol>
 */
import { act, cleanup, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const container = vi.hoisted(() => ({ tokenManager: null as any, authenticator: null as any }))

vi.mock('inversify-react', () => ({
  useContainer: (fn: (c: any) => any) =>
    fn({ get: (tipo: any) => (String(tipo).includes('Token') ? container.tokenManager : container.authenticator) }),
}))
vi.mock('@archbase/data', async (original) => ({
  ...(await original<any>()),
  useArchbaseStore: () => ({ clearAllValues: () => {} }),
}))
vi.mock('@archbase/core', async (original) => {
  const real = await original<any>()
  return {
    ...real,
    ARCHBASE_IOC_API_TYPE: { ...real.ARCHBASE_IOC_API_TYPE, TokenManager: 'TokenManager', Authenticator: 'Authenticator' },
  }
})

const { useArchbaseAuthenticationManager } = await import('../src/hooks/useArchbaseAuthenticationManager')
const { getArchbaseTokenRenewer } = await import('@archbase/data')

const token = (nome: string) => ({ access_token: nome, refresh_token: 'refresh-' + nome, expires_in: 3600 }) as any
const DESAFIO = { mfa_required: true, challenge_token: 'desafio-1' }

let guardado: any

function montar(inicial: any = null) {
  guardado = inicial
  return renderHook(() => useArchbaseAuthenticationManager({}))
}

const erroHttp = (status: number, data: any, headers: any = {}) =>
  Object.assign(new Error('http ' + status), { response: { status, data, headers } })

beforeEach(() => {
  guardado = null
  container.tokenManager = {
    getToken: () => guardado,
    saveToken: vi.fn((t: any) => {
      guardado = t
    }),
    clearToken: () => {
      guardado = null
    },
    isTokenExpired: (t: any) => Boolean(t?.vencido),
    getUsername: () => null,
    saveUsername: () => {},
    clearUsernameAndPassword: () => {},
    saveUsernameAndPassword: () => {},
  }
  container.authenticator = {
    refreshToken: vi.fn(),
    login: vi.fn(),
    loginWithContext: vi.fn(),
    loginFlexible: vi.fn(),
    verifyMfa: vi.fn(),
    logout: vi.fn(async () => {}),
    getLoginTenants: vi.fn(async () => []),
  }
})

afterEach(() => cleanup())

describe('1. MFA nos três caminhos de login', () => {
  it('login(): o desafio não é gravado como token; verifyMfa completa com o challenge_token', async () => {
    const { result } = montar()
    container.authenticator.login.mockResolvedValue(DESAFIO)

    await act(() => result.current.login('a@b.c', 'x', false) as any)

    expect(result.current.mfaRequired).toBe(true)
    expect(result.current.isAuthenticated).toBe(false)
    expect(container.tokenManager.saveToken).not.toHaveBeenCalled()

    container.authenticator.verifyMfa.mockResolvedValue(token('M'))
    await act(() => result.current.verifyMfa!('123456'))
    expect(container.authenticator.verifyMfa).toHaveBeenCalledWith('desafio-1', '123456')
    expect(result.current.isAuthenticated).toBe(true)
    expect(result.current.accessToken).toBe('M')
  })

  it('loginFlexible(): idem, mesmo sem `user` na resposta', async () => {
    const { result } = montar()
    container.authenticator.loginFlexible.mockResolvedValue({ ...DESAFIO, user: null, context: null })

    await act(() => result.current.loginFlexible!({ identifier: 'a@b.c', password: 'x' }))

    expect(result.current.mfaRequired).toBe(true)
    expect(result.current.isAuthenticated).toBe(false)
    expect(container.tokenManager.saveToken).not.toHaveBeenCalled()
  })

  it('loginWithContext(): continua reconhecendo o desafio', async () => {
    const { result } = montar()
    container.authenticator.loginWithContext.mockResolvedValue({ ...DESAFIO, user: null, context: null })

    await act(() => result.current.loginWithContext!({ email: 'a@b.c', password: 'x' }))

    expect(result.current.mfaRequired).toBe(true)
    expect(container.tokenManager.saveToken).not.toHaveBeenCalled()
  })
})

describe('2. logout avisa o servidor', () => {
  it('chama authenticator.logout com o access token e limpa o estado local', () => {
    const { result } = montar(token('A'))

    act(() => result.current.logout())

    expect(container.authenticator.logout).toHaveBeenCalledWith('A')
    expect(result.current.isAuthenticated).toBe(false)
    expect(guardado).toBeNull()
  })

  it('falha do servidor (síncrona ou assíncrona) não impede a limpeza local', async () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {})
    const { result } = montar(token('A'))
    container.authenticator.logout.mockRejectedValue(new Error('rede'))
    act(() => result.current.logout())
    expect(result.current.isAuthenticated).toBe(false)

    const outro = montar(token('B'))
    container.authenticator.logout.mockImplementation(() => {
      throw new Error('quebrou')
    })
    act(() => outro.result.current.logout())
    expect(outro.result.current.isAuthenticated).toBe(false)
  })

  it('sem authenticator.logout, o logout continua só local', () => {
    delete container.authenticator.logout
    const { result } = montar(token('A'))
    act(() => result.current.logout())
    expect(result.current.isAuthenticated).toBe(false)
  })

  it('renovação negada NÃO avisa o servidor: o token velho revogaria uma sessão nova do mesmo usuário', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    montar(token('A'))
    container.authenticator.refreshToken.mockRejectedValue(new Error('negado'))

    await act(() => getArchbaseTokenRenewer()!('A'))

    expect(container.authenticator.logout).not.toHaveBeenCalled()
  })
})

describe('3. TENANT_SELECTION_REQUIRED', () => {
  const recusaTenant = () =>
    erroHttp(400, { error: 'TENANT_SELECTION_REQUIRED', message: 'Selecione o tenant para efetuar login' })

  it('expõe as opções do e-mail e o retry leva o tenantId ao authenticator', async () => {
    const { result } = montar()
    const opcoes = [{ tenantId: 't1', nome: 'Empresa 1' }, { tenantId: 't2', nome: 'Empresa 2' }]
    container.authenticator.login.mockRejectedValueOnce(recusaTenant())
    container.authenticator.getLoginTenants.mockResolvedValue(opcoes)

    await act(() => result.current.login('a@b.c', 'x', false) as any)

    expect(container.authenticator.getLoginTenants).toHaveBeenCalledWith('a@b.c')
    expect(result.current.tenantSelectionRequired).toBe(true)
    expect(result.current.tenantOptions).toEqual(opcoes)

    container.authenticator.login.mockResolvedValue(token('T'))
    await act(() => result.current.login('a@b.c', 'x', false, 't2') as any)

    expect(container.authenticator.login).toHaveBeenLastCalledWith('a@b.c', 'x', { tenantId: 't2' })
    expect(result.current.isAuthenticated).toBe(true)
    expect(result.current.tenantSelectionRequired).toBe(false)
    expect(result.current.tenantOptions).toEqual([])
  })

  it('loginWithContext: mesma sinalização, e o erro ainda é relançado', async () => {
    const { result } = montar()
    container.authenticator.loginWithContext.mockRejectedValue(recusaTenant())
    container.authenticator.getLoginTenants.mockResolvedValue([{ tenantId: 't1' }])

    await act(async () => {
      await expect(result.current.loginWithContext!({ email: 'a@b.c', password: 'x' })).rejects.toThrow()
    })

    expect(result.current.tenantSelectionRequired).toBe(true)
    expect(result.current.tenantOptions).toEqual([{ tenantId: 't1' }])
  })

  it('login sem tenantId não passa o terceiro argumento (authenticators antigos)', async () => {
    const { result } = montar()
    container.authenticator.login.mockResolvedValue(token('S'))
    await act(() => result.current.login('a@b.c', 'x', false) as any)
    expect(container.authenticator.login).toHaveBeenCalledWith('a@b.c', 'x')
  })
})

describe('4. 429 TOO_MANY_ATTEMPTS', () => {
  it('expõe retryAfterSeconds e o instante em que o login volta a ser aceito', async () => {
    const { result } = montar()
    container.authenticator.login.mockRejectedValue(
      erroHttp(429, { error: 'TOO_MANY_ATTEMPTS', message: 'Muitas tentativas', retryAfterSeconds: 90 }, { 'retry-after': '90' }),
    )
    const antes = Date.now()

    await act(() => result.current.login('a@b.c', 'x', false) as any)

    expect(result.current.retryAfterSeconds).toBe(90)
    expect(result.current.loginBlockedUntil).toBeGreaterThanOrEqual(antes + 90_000)
    expect(result.current.isError).toBe(true)
  })

  it('401 no login continua sendo credencial recusada', async () => {
    const { result } = montar()
    container.authenticator.login.mockRejectedValue(erroHttp(401, 'Bad credentials'))
    await act(() => result.current.login('a@b.c', 'x', false) as any)
    const { processErrorMessage } = await import('@archbase/core')
    expect(result.current.error).toBe(processErrorMessage({ status: 401 }, { login: true }))
    expect(result.current.retryAfterSeconds).toBeNull()
  })
})
