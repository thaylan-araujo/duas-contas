// src/app/(authed)/visao-geral/_lib/actions.test.ts
// Testa marcarPagoAction: no sucesso revalida '/lancamentos' (além de
// '/visao-geral' e '/planejamento') e devolve { success: true }; quando o
// service lança um erro conhecido, repassa { success: false, error }.
//
// Espelha o padrão de mock de service.test.ts: vi.hoisted + vi.mock do prisma,
// mock de @/lib/supabase/server (getUser) e de next/cache (revalidatePath).
import { describe, it, expect, vi, beforeEach } from 'vitest'

const USER_ID = 'user-1'

// markTransacaoPagaService vive em ./geracao-mensal — mockamos o módulo inteiro
// para controlar sucesso/erro sem tocar o prisma real.
const geracaoMock = vi.hoisted(() => ({
  markTransacaoPagaService: vi.fn(),
  gerarContasDoMesService: vi.fn(),
}))

vi.mock('./geracao-mensal', () => geracaoMock)

vi.mock('@/lib/supabase/server', () => ({
  createSupabaseServerClient: vi.fn(async () => ({
    auth: {
      getUser: vi.fn(async () => ({ data: { user: { id: USER_ID } } })),
    },
  })),
}))

vi.mock('next/cache', () => ({
  revalidatePath: vi.fn(),
}))

import { marcarPagoAction } from './actions'
import { revalidatePath } from 'next/cache'

beforeEach(() => {
  vi.clearAllMocks()
})

describe('marcarPagoAction', () => {
  it('no sucesso revalida /lancamentos e devolve { success: true }', async () => {
    geracaoMock.markTransacaoPagaService.mockResolvedValueOnce(undefined)

    const result = await marcarPagoAction('tx-1')

    expect(result).toEqual({ success: true })
    expect(revalidatePath).toHaveBeenCalledWith('/lancamentos')
    // mantém as revalidações já existentes
    expect(revalidatePath).toHaveBeenCalledWith('/visao-geral')
    expect(revalidatePath).toHaveBeenCalledWith('/planejamento')
  })

  it('repassa erro conhecido do service como { success: false, error }', async () => {
    geracaoMock.markTransacaoPagaService.mockRejectedValueOnce(
      new Error('Informe o valor real para marcar como pago.')
    )

    const result = await marcarPagoAction('tx-1')

    expect(result).toEqual({
      success: false,
      error: 'Informe o valor real para marcar como pago.',
    })
    // num erro, nada deve ser revalidado
    expect(revalidatePath).not.toHaveBeenCalled()
  })

  it('rejeita id vazio sem chamar o service', async () => {
    const result = await marcarPagoAction('')
    expect(result).toEqual({ success: false, error: 'Lançamento inválido.' })
    expect(geracaoMock.markTransacaoPagaService).not.toHaveBeenCalled()
  })
})
