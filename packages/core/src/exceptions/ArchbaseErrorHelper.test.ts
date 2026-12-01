import { describe, expect, it, vi } from 'vitest'

vi.mock('i18next', () => ({ t: (chave: string) => chave }))

import { getArchbaseErrorCode, getArchbaseRetryAfterSeconds, processErrorMessage } from './ArchbaseErrorHelper'

/**
 * 401 de sessão encerrada: o archbase-security devolve {"error":"SESSAO_ENCERRADA"} quando o token
 * foi revogado (logout, ou outro login do mesmo usuário de sessão única). A tela não pode culpar a
 * senha nesse caso.
 */
describe('processErrorMessage — 401', () => {
  it('sessão encerrada por outro login não vira "usuário/senha"', () => {
    const erro = { response: { status: 401, data: { status: 401, error: 'SESSAO_ENCERRADA', message: 'x' } } }
    expect(processErrorMessage(erro)).toBe('archbase:sessao_encerrada')
  })

  it('o 401 sem motivo continua genérico', () => {
    expect(processErrorMessage({ response: { status: 401, data: '' } }))
      .toBe('archbase:Usuário/senha não encontrados. Não autorizado.')
    expect(processErrorMessage({ status: 401 }))
      .toBe('archbase:Usuário/senha não encontrados. Não autorizado.')
  })
})

describe('processErrorMessage — 401 fora do login', () => {
  it('401 de um pedido que não é login não culpa a senha', () => {
    const erro = { config: { url: '/api/v1/user/findAll' }, response: { status: 401, data: '' } }
    expect(processErrorMessage(erro)).toBe('archbase:nao_autenticado')
  })

  it('a opção login:false vale mesmo sem URL, e usa a mensagem do servidor se houver', () => {
    expect(processErrorMessage({ status: 401 }, { login: false })).toBe('archbase:nao_autenticado')
    const erro = { response: { status: 401, data: { code: 'INVALID_TOKEN', message: 'Token expirado' } } }
    expect(processErrorMessage(erro, { login: false })).toBe('Token expirado')
  })

  it('401 dos endpoints de login continua sendo credencial recusada', () => {
    for (const url of ['/api/v1/auth/login', '/api/v1/auth/authenticate', 'http://x/api/v1/auth/login-flexible']) {
      const erro = { config: { url }, response: { status: 401, data: 'Bad credentials' } }
      expect(processErrorMessage(erro)).toBe('archbase:Usuário/senha não encontrados. Não autorizado.')
    }
  })
})

/** Corpo do archbase-error-handling: code, message, fieldErrors[{property,message}], globalErrors[{message}]. */
describe('processErrorMessage — corpo ArchbaseApiErrorResponse', () => {
  it('mantém a mensagem geral junto dos erros de campo e inclui os globais', () => {
    const erro = {
      response: {
        status: 400,
        data: {
          code: 'VALIDATION_FAILED',
          message: 'Dados inválidos',
          fieldErrors: [{ code: 'NOT_BLANK', property: 'nome', message: 'obrigatório', rejectedValue: '' }],
          globalErrors: [{ code: 'PERIODO', message: 'Início depois do fim' }],
        },
      },
    }
    expect(processErrorMessage(erro)).toBe('Dados inválidos\nInício depois do fim\n(nome) obrigatório')
  })

  it('só globalErrors, sem message: não cai na mensagem genérica de 400', () => {
    const erro = { response: { status: 400, data: { code: 'X', globalErrors: [{ code: 'X', message: 'Regra violada' }] } } }
    expect(processErrorMessage(erro)).toBe('Regra violada')
  })

  it('códigos conhecidos viram mensagem própria', () => {
    const negado = { response: { status: 403, data: { code: 'ACCESS_DENIED', message: 'Access Denied' } } }
    expect(processErrorMessage(negado)).toBe('archbase:acesso_negado')
    const empresa = { response: { status: 403, data: { status: 403, error: 'COMPANY_NOT_ALLOWED', code: 'COMPANY_NOT_ALLOWED', message: 'x' } } }
    expect(processErrorMessage(empresa)).toBe('archbase:empresa_nao_permitida')
    const tenant = { response: { status: 400, data: { error: 'TENANT_SELECTION_REQUIRED', message: 'Selecione o tenant' } } }
    expect(processErrorMessage(tenant)).toBe('archbase:selecione_tenant')
    expect(getArchbaseErrorCode(tenant)).toBe('TENANT_SELECTION_REQUIRED')
  })

  it('texto livre em `error` não é tratado como código', () => {
    const erro = { response: { status: 401, data: { error: 'Credenciais inválidas' } } }
    expect(getArchbaseErrorCode(erro)).toBeUndefined()
  })
})

describe('429 TOO_MANY_ATTEMPTS', () => {
  it('lê retryAfterSeconds do corpo', () => {
    const erro = { response: { status: 429, headers: {}, data: { error: 'TOO_MANY_ATTEMPTS', message: 'm', retryAfterSeconds: 120 } } }
    expect(getArchbaseRetryAfterSeconds(erro)).toBe(120)
    expect(processErrorMessage(erro)).toBe('archbase:muitas_tentativas')
  })

  it('sem o campo no corpo, lê o cabeçalho Retry-After', () => {
    const erro = { response: { status: 429, headers: { 'retry-after': '45' }, data: '' } }
    expect(getArchbaseRetryAfterSeconds(erro)).toBe(45)
    const comGet = { response: { status: 429, headers: { get: (h: string) => (h === 'retry-after' ? '30' : null) }, data: {} } }
    expect(getArchbaseRetryAfterSeconds(comGet)).toBe(30)
  })

  it('outros erros não têm prazo', () => {
    expect(getArchbaseRetryAfterSeconds({ response: { status: 400, data: { retryAfterSeconds: 10 } } })).toBeUndefined()
  })
})
