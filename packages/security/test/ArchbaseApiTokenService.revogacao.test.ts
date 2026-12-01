/**
 * O token de API fica gravado só como hash e a listagem devolve `token` vazio: revogar pelo valor do token
 * mandava `?token=` vazio e o servidor respondia 200 sem revogar nada. A revogação é pelo id.
 */
import { describe, expect, it, vi } from 'vitest'
import { ArchbaseApiTokenService } from '../src/ArchbaseApiTokenService'
import { archbaseServerLogout, fetchArchbaseLoginTenants } from '../src/ArchbaseAuthenticatorHelpers'

const cliente = () => ({ post: vi.fn(async () => undefined), get: vi.fn(async () => [] as any) }) as any

describe('ArchbaseApiTokenService', () => {
  it('revokeById chama POST /api/v1/apiToken/{id}/revoke', async () => {
    const c = cliente()
    await new ArchbaseApiTokenService(c).revokeById('abc-123')
    expect(c.post).toHaveBeenCalledWith('/api/v1/apiToken/abc-123/revoke', undefined, expect.any(Object))
  })

  it('revokeById propaga o 404 do servidor', async () => {
    const c = cliente()
    c.post.mockRejectedValue({ response: { status: 404 } })
    await expect(new ArchbaseApiTokenService(c).revokeById('x')).rejects.toEqual({ response: { status: 404 } })
  })

  it('create codifica os parâmetros da query', async () => {
    const c = cliente()
    c.post.mockResolvedValue({ id: '1', token: 'valor' })
    const criado = await new ArchbaseApiTokenService(c).create('a+b@c.d', '2026-12-01T10:00:00', 'Integração & ERP', 'x y')
    const url: string = c.post.mock.calls[0][0]
    expect(url.startsWith('/api/v1/apiToken/create?')).toBe(true)
    const params = new URLSearchParams(url.split('?')[1])
    expect(params.get('email')).toBe('a+b@c.d')
    expect(params.get('name')).toBe('Integração & ERP')
    expect(params.get('description')).toBe('x y')
    expect(criado.token).toBe('valor')
  })
})

describe('helpers de authenticator HTTP', () => {
  it('archbaseServerLogout manda o token recebido, sem o renovador do cliente', async () => {
    const c = cliente()
    await archbaseServerLogout(c, 'jwt-1')
    expect(c.post).toHaveBeenCalledWith('/api/v1/auth/logout', undefined, { Authorization: 'Bearer jwt-1' }, true)
  })

  it('fetchArchbaseLoginTenants consulta por e-mail, anônimo', async () => {
    const c = cliente()
    c.get.mockResolvedValue([{ tenantId: 't1', nome: 'A' }])
    const opcoes = await fetchArchbaseLoginTenants(c, 'a+b@c.d')
    expect(c.get).toHaveBeenCalledWith('/api/v1/auth/tenants?email=a%2Bb%40c.d', {}, true)
    expect(opcoes).toEqual([{ tenantId: 't1', nome: 'A' }])
  })
})
