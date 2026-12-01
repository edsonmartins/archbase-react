// @vitest-environment jsdom
/**
 * A tela de login com as recusas do archbase-security: 429 `TOO_MANY_ATTEMPTS` desabilita o envio até o
 * prazo, e `TENANT_SELECTION_REQUIRED` exige a escolha do tenant, que vai em `onLogin`.
 */
import React from 'react'
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest'
import { MantineProvider } from '@mantine/core'

vi.mock('@archbase/core', async (original) => ({
  ...(await original<any>()),
  getI18nextInstance: () => ({
    t: (chave: string, opcoes?: any) =>
      typeof opcoes === 'object' && opcoes?.seconds !== undefined ? `${chave}:${opcoes.seconds}` : chave,
  }),
  useArchbasePasswordRemember: () => ({
    username: 'a@b.c',
    password: 'segredo',
    rememberMe: false,
    clearRememberMe: () => {},
  }),
}))

const { ArchbaseLogin } = await import('../src/ArchbaseLogin')

beforeAll(() => {
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: (query: string) => ({
      matches: false,
      media: query,
      onchange: null,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      addListener: vi.fn(),
      removeListener: vi.fn(),
      dispatchEvent: vi.fn(),
    }),
  })
  // O Select do Mantine usa ResizeObserver e scrollIntoView, que o jsdom não tem.
  ;(globalThis as any).ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  }
  Element.prototype.scrollIntoView = vi.fn()
})

afterEach(() => {
  cleanup()
  vi.useRealTimers()
})

const renderizar = (props: any) =>
  render(
    <MantineProvider>
      <ArchbaseLogin onLogin={vi.fn(async () => {})} {...props} />
    </MantineProvider>,
  )

const botaoEntrar = () => screen.getAllByRole('button').find((b) => /signIn|tentar_novamente_em/.test(b.textContent ?? ''))!

describe('ArchbaseLogin — 429', () => {
  it('desabilita o envio com contagem até o prazo e libera depois', () => {
    vi.useFakeTimers()
    const onLogin = vi.fn(async () => {})
    renderizar({ onLogin, loginBlockedUntil: Date.now() + 3000 })

    expect((botaoEntrar() as HTMLButtonElement).disabled).toBe(true)
    expect(botaoEntrar().textContent).toContain('archbase:tentar_novamente_em:3')

    act(() => {
      vi.advanceTimersByTime(3100)
    })

    expect((botaoEntrar() as HTMLButtonElement).disabled).toBe(false)
    fireEvent.click(botaoEntrar())
    expect(onLogin).toHaveBeenCalledWith('a@b.c', 'segredo', false)
  })
})

describe('ArchbaseLogin — seleção de tenant', () => {
  it('com tenantOptions, exige a escolha e a passa em onLogin', () => {
    const onLogin = vi.fn(async () => {})
    renderizar({ onLogin, tenantOptions: [{ tenantId: 't1', nome: 'Empresa 1' }, { tenantId: 't2', nome: 'Empresa 2' }] })

    expect((botaoEntrar() as HTMLButtonElement).disabled).toBe(true)

    fireEvent.click(screen.getByPlaceholderText('archbase:tenant_login_placeholder'))
    fireEvent.click(screen.getByText('Empresa 2'))

    expect((botaoEntrar() as HTMLButtonElement).disabled).toBe(false)
    fireEvent.click(botaoEntrar())
    expect(onLogin).toHaveBeenCalledWith('a@b.c', 'segredo', false, 't2')
  })

  it('sem tenantOptions, onLogin recebe só os três argumentos de antes', () => {
    const onLogin = vi.fn(async () => {})
    renderizar({ onLogin })
    fireEvent.click(botaoEntrar())
    expect(onLogin).toHaveBeenCalledWith('a@b.c', 'segredo', false)
  })
})
