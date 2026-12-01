import { t } from "i18next"

export interface ArchbaseErrorMessageOptions {
  /**
   * O erro veio da chamada de login: um 401 ali é credencial recusada. Fora do login, um 401 é sessão
   * ausente ou expirada, e culpar a senha confunde. Omitido, decide pela URL do pedido (endpoints de
   * login do archbase-security) e, sem URL, mantém a mensagem de credencial de antes.
   */
  login?: boolean
}

/** Endpoints do archbase-security em que 401 significa usuário ou senha recusados. */
const URL_DE_LOGIN = /\/auth\/(authenticate|login|login-flexible|login-social|mfa\/verify)(\?|$)/

/**
 * Códigos do archbase-security com mensagem própria na tela. O texto do servidor nesses casos ou é
 * genérico ("Access Denied") ou não diz o que fazer.
 */
const MENSAGEM_POR_CODIGO: Record<string, string> = {
  SESSAO_ENCERRADA: 'archbase:sessao_encerrada',
  ACCESS_DENIED: 'archbase:acesso_negado',
  COMPANY_NOT_ALLOWED: 'archbase:empresa_nao_permitida',
  TENANT_SELECTION_REQUIRED: 'archbase:selecione_tenant',
}

function corpoDoErro(error: any): any {
  const corpo = error?.response?.data ?? error?.data
  return corpo?.apierror ?? corpo
}

function statusDoErro(error: any): number | undefined {
  return error?.response?.status ?? error?.status
}

/**
 * Código do erro devolvido pelo backend: `code` no corpo padrão do archbase-error-handling
 * (`ArchbaseApiErrorResponse`), `error` nas recusas do login (`TOO_MANY_ATTEMPTS`, `CREDENTIALS_EXPIRED`,
 * `TENANT_SELECTION_REQUIRED`...). Só aceita valor com forma de código: alguns endpoints põem texto livre
 * em `error` ("Credenciais inválidas").
 */
export function getArchbaseErrorCode(error: any): string | undefined {
  const corpo = corpoDoErro(error)
  if (!corpo || typeof corpo !== 'object') {
    return undefined
  }
  for (const candidato of [corpo.code, corpo.error]) {
    if (typeof candidato === 'string' && /^[A-Z][A-Z0-9_]*$/.test(candidato)) {
      return candidato
    }
  }
  return undefined
}

/**
 * Segundos até o servidor voltar a aceitar a tentativa, numa recusa por excesso de tentativas (429
 * `TOO_MANY_ATTEMPTS`). Lê `retryAfterSeconds` do corpo e, na falta dele, o cabeçalho `Retry-After`.
 * `undefined` quando o erro não é esse ou não diz o prazo.
 */
export function getArchbaseRetryAfterSeconds(error: any): number | undefined {
  if (statusDoErro(error) !== 429 && getArchbaseErrorCode(error) !== 'TOO_MANY_ATTEMPTS') {
    return undefined
  }
  const doCorpo = Number(corpoDoErro(error)?.retryAfterSeconds)
  if (Number.isFinite(doCorpo) && doCorpo > 0) {
    return Math.ceil(doCorpo)
  }
  const headers = error?.response?.headers
  const bruto = typeof headers?.get === 'function'
    ? headers.get('retry-after')
    : (headers?.['retry-after'] ?? headers?.['Retry-After'])
  const doCabecalho = Number(bruto)
  return Number.isFinite(doCabecalho) && doCabecalho > 0 ? Math.ceil(doCabecalho) : undefined
}

function ehLogin(error: any, options?: ArchbaseErrorMessageOptions): boolean | undefined {
  if (options?.login !== undefined) {
    return options.login
  }
  const url = error?.config?.url ?? error?.response?.config?.url
  return typeof url === 'string' ? URL_DE_LOGIN.test(url) : undefined
}

/**
 * Junta a mensagem geral, os erros globais e os de campo do corpo de erro. Antes, havendo erro de campo, a
 * mensagem geral sumia e os `globalErrors` nunca eram lidos.
 */
function mensagensDoCorpo(apiError: any): string[] {
  const partes: string[] = []
  if (typeof apiError?.message === 'string' && apiError.message.trim()) {
    partes.push(apiError.message)
  }
  const globais = Array.isArray(apiError?.globalErrors) ? apiError.globalErrors : []
  globais.forEach((element: any) => {
    if (element?.message) {
      partes.push(element.message)
    }
  })
  const campos = apiError?.subErrors ?? apiError?.fieldErrors
  if (Array.isArray(campos)) {
    campos.forEach((element: any) => {
      const fieldName = element?.field ?? element?.property
      partes.push(fieldName ? `(${fieldName}) ${element.message}` : `${element?.message}`)
    })
  }
  return partes
}

export function processErrorMessage(error: any, options?: ArchbaseErrorMessageOptions) {
  let msgErro: any = ''
  const status = statusDoErro(error)
  const codigo = getArchbaseErrorCode(error)
  const apiError = corpoDoErro(error)

  if (status === 401) {
    // O archbase-security (3.4.5+) diz quando o token foi revogado: logout, ou outro login do
    // mesmo usuário de sessão única. Sem isso a tela culpava a senha, e a causa era o outro login.
    if (codigo === 'SESSAO_ENCERRADA') {
      return t('archbase:sessao_encerrada')
    }
    if (ehLogin(error, options) === false) {
      // Fora do login, 401 é sessão ausente ou expirada: a senha não tem nada com isso.
      const texto = typeof apiError?.message === 'string' && apiError.message.trim() ? apiError.message : null
      return texto ?? t('archbase:nao_autenticado')
    }
    return t('archbase:Usuário/senha não encontrados. Não autorizado.')
  }

  if (status === 429 || codigo === 'TOO_MANY_ATTEMPTS') {
    const segundos = getArchbaseRetryAfterSeconds(error)
    return segundos
      ? t('archbase:muitas_tentativas', { seconds: segundos })
      : t('archbase:muitas_tentativas_sem_prazo')
  }

  if (codigo && MENSAGEM_POR_CODIGO[codigo]) {
    return t(MENSAGEM_POR_CODIGO[codigo])
  }

  const partes = apiError && typeof apiError === 'object' ? mensagensDoCorpo(apiError) : []
  if (partes.length > 0) {
    msgErro = partes.join('\n')
  } else if (error.response && error.response.status && error.response.status === 404) {
    msgErro = t("archbase:recurso_nao_encontrado")
  } else if (error.response && error.response.status && error.response.status === 405) {
    msgErro = t("archbase:metodo_nao_permitido")
  } else if (error.response && error.response.status && error.response.status === 400) {
    msgErro = `${error.response?.data?.message ?? (error.response?.data && typeof error.response?.data === 'string' ? error.response.data : t("archbase:dados_incorretos"))}`
  } else if (error.response && error.response.status && error.response.status === 403) {
    msgErro = t('archbase:acesso_negado')
  } else if (error.response && error.response.status && error.response.status === 500) {
    msgErro = t('archbase:erro_servidor', {
      path: error.response.data?.path,
      message: error.response.data?.message,
    })
  } else if (error.response && error.response.data) {
    const data = error.response.data
    msgErro = typeof data === 'string'
      ? data
      : (data?.detail || data?.message || data?.title || data?.error || JSON.stringify(data))
  } else if (error.response) {
    msgErro = error.response.statusText || String(error.response.status)
  } else if (error.message && error.message === 'Network Error') {
    msgErro = t("archbase:servidor_nao_disponivel")
  } else if (error.message) {
    msgErro = error.message
  } else {
    msgErro = `${error}`
  }

  if (typeof msgErro === 'object') {
    if (error && (error.code === 'ERR_NETWORK' || error.message === 'Network Error')) {
      msgErro = t("archbase:servidor_nao_disponivel")
    } else {
      msgErro = JSON.stringify(msgErro)
    }
  }
  return `${msgErro}`
}

export function processDetailErrorMessage(error: any) {
  let msgErro = ''
  const apiError = error?.response?.data?.apierror ?? error?.response?.data
  if (apiError?.debugMessage) {
    msgErro = apiError.debugMessage
  }
  return `${msgErro}`
}
