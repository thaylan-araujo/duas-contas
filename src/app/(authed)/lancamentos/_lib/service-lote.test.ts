// src/app/(authed)/lancamentos/_lib/service-lote.test.ts
// Testes dos services de LOTE da seleção em massa (Fase 19, Fatia 1). Mocka o
// Prisma client (`@/lib/prisma`) no mesmo padrão de service.test.ts (vi.hoisted +
// vi.mock) e inspeciona updateMany/deleteMany/findMany/findFirst. RED → GREEN.
//
// Invariantes cobertas:
// - IDOR (T-19-01): TODO where de updateMany/deleteMany/findMany inclui userId.
// - "a definir" (T-19-02): fixa isVariableAmount EM_ABERTO fica FORA do marcar-pago.
// - categoria (T-19-04): recategorizarLote valida categoryId do usuário antes.
// - par de pró-labore (T-19-03): excluirLote PULA pairId != null, exclui só avulsos.
import { describe, it, expect, vi, beforeEach } from 'vitest'

const prismaMock = vi.hoisted(() => ({
  category: {
    findFirst: vi.fn(),
  },
  transaction: {
    findMany: vi.fn(),
    updateMany: vi.fn(),
    deleteMany: vi.fn(),
  },
}))

vi.mock('@/lib/prisma', () => ({
  prisma: prismaMock,
}))

import {
  marcarPagoLoteService,
  recategorizarLoteService,
  excluirLoteService,
} from './service'

const USER = 'user-1'

beforeEach(() => {
  vi.clearAllMocks()
  prismaMock.transaction.updateMany.mockResolvedValue({ count: 0 })
  prismaMock.transaction.deleteMany.mockResolvedValue({ count: 0 })
  prismaMock.transaction.findMany.mockResolvedValue([])
  prismaMock.category.findFirst.mockResolvedValue({ id: 'cat-1', userId: USER })
})

// ---------------------------------------------------------------------------
describe('marcarPagoLoteService (marca PAGO em lote; pula "a definir")', () => {
  it('marca só os elegíveis e PULA os "a definir" (fixa variável EM_ABERTO)', async () => {
    // t1 comum EM_ABERTO (elegível), t2 "a definir" (fixa variável EM_ABERTO, pular),
    // t3 já PAGO (pular)
    prismaMock.transaction.findMany.mockResolvedValueOnce([
      { id: 't1', status: 'EM_ABERTO', fixedAccount: { isVariableAmount: false } },
      { id: 't2', status: 'EM_ABERTO', fixedAccount: { isVariableAmount: true } },
      { id: 't3', status: 'PAGO', fixedAccount: null },
    ])
    prismaMock.transaction.updateMany.mockResolvedValueOnce({ count: 1 })

    const result = await marcarPagoLoteService(['t1', 't2', 't3'], USER)

    // updateMany só sobre os elegíveis (t1)
    expect(prismaMock.transaction.updateMany).toHaveBeenCalledTimes(1)
    const call = prismaMock.transaction.updateMany.mock.calls[0][0]
    expect(call.where.id.in).toEqual(['t1'])
    expect(call.data).toEqual({ status: 'PAGO' })

    expect(result.marcadas).toBe(1)
    expect(result.puladas).toBe(2) // t2 (a definir) + t3 (já pago)
  })

  it('o where de findMany SEMPRE inclui userId (IDOR)', async () => {
    prismaMock.transaction.findMany.mockResolvedValueOnce([
      { id: 't1', status: 'EM_ABERTO', fixedAccount: null },
    ])
    prismaMock.transaction.updateMany.mockResolvedValueOnce({ count: 1 })
    await marcarPagoLoteService(['t1'], USER)
    expect(prismaMock.transaction.findMany.mock.calls[0][0].where.userId).toBe(USER)
  })

  it('o where de updateMany SEMPRE inclui userId (IDOR)', async () => {
    prismaMock.transaction.findMany.mockResolvedValueOnce([
      { id: 't1', status: 'EM_ABERTO', fixedAccount: null },
    ])
    prismaMock.transaction.updateMany.mockResolvedValueOnce({ count: 1 })
    await marcarPagoLoteService(['t1'], USER)
    expect(prismaMock.transaction.updateMany.mock.calls[0][0].where.userId).toBe(USER)
  })

  it('ids vazio → não toca o banco, devolve zeros', async () => {
    const result = await marcarPagoLoteService([], USER)
    expect(prismaMock.transaction.findMany).not.toHaveBeenCalled()
    expect(prismaMock.transaction.updateMany).not.toHaveBeenCalled()
    expect(result).toEqual({ marcadas: 0, puladas: 0 })
  })

  it('nenhum elegível → não chama updateMany', async () => {
    prismaMock.transaction.findMany.mockResolvedValueOnce([
      { id: 't2', status: 'EM_ABERTO', fixedAccount: { isVariableAmount: true } },
    ])
    const result = await marcarPagoLoteService(['t2'], USER)
    expect(prismaMock.transaction.updateMany).not.toHaveBeenCalled()
    expect(result.marcadas).toBe(0)
    expect(result.puladas).toBe(1)
  })
})

// ---------------------------------------------------------------------------
describe('recategorizarLoteService (troca categoria em lote; valida dono)', () => {
  it('valida que categoryId pertence ao usuário antes do updateMany', async () => {
    prismaMock.transaction.updateMany.mockResolvedValueOnce({ count: 2 })
    await recategorizarLoteService(['t1', 't2'], 'cat-1', USER)
    expect(prismaMock.category.findFirst).toHaveBeenCalledWith({
      where: { id: 'cat-1', userId: USER },
    })
  })

  it('categoria de outro usuário → lança e NÃO chama updateMany', async () => {
    prismaMock.category.findFirst.mockResolvedValueOnce(null)
    await expect(
      recategorizarLoteService(['t1'], 'cat-x', USER)
    ).rejects.toThrow('Categoria não encontrada.')
    expect(prismaMock.transaction.updateMany).not.toHaveBeenCalled()
  })

  it('updateMany where inclui userId (IDOR) e data.categoryId', async () => {
    prismaMock.transaction.updateMany.mockResolvedValueOnce({ count: 2 })
    const result = await recategorizarLoteService(['t1', 't2'], 'cat-1', USER)
    const call = prismaMock.transaction.updateMany.mock.calls[0][0]
    expect(call.where.userId).toBe(USER)
    expect(call.where.id.in).toEqual(['t1', 't2'])
    expect(call.data).toEqual({ categoryId: 'cat-1' })
    expect(result.recategorizadas).toBe(2)
  })

  it('ids vazio → não toca o banco', async () => {
    const result = await recategorizarLoteService([], 'cat-1', USER)
    expect(prismaMock.category.findFirst).not.toHaveBeenCalled()
    expect(prismaMock.transaction.updateMany).not.toHaveBeenCalled()
    expect(result).toEqual({ recategorizadas: 0 })
  })
})

// ---------------------------------------------------------------------------
describe('excluirLoteService (exclui avulsos; pula par de pró-labore)', () => {
  it('exclui só os avulsos (pairId null) e PULA os pareados', async () => {
    prismaMock.transaction.findMany.mockResolvedValueOnce([
      { id: 't1', pairId: null },
      { id: 't2', pairId: 'pair-1' }, // pareado → pular
      { id: 't3', pairId: null },
    ])
    prismaMock.transaction.deleteMany.mockResolvedValueOnce({ count: 2 })

    const result = await excluirLoteService(['t1', 't2', 't3'], USER)

    const call = prismaMock.transaction.deleteMany.mock.calls[0][0]
    expect(call.where.id.in).toEqual(['t1', 't3'])
    expect(call.where.userId).toBe(USER)
    expect(result.excluidas).toBe(2)
    expect(result.puladas).toBe(1) // t2 pareado
  })

  it('o where de findMany inclui userId (IDOR)', async () => {
    prismaMock.transaction.findMany.mockResolvedValueOnce([
      { id: 't1', pairId: null },
    ])
    prismaMock.transaction.deleteMany.mockResolvedValueOnce({ count: 1 })
    await excluirLoteService(['t1'], USER)
    expect(prismaMock.transaction.findMany.mock.calls[0][0].where.userId).toBe(USER)
  })

  it('todos pareados → não chama deleteMany, reporta todos como pulados', async () => {
    prismaMock.transaction.findMany.mockResolvedValueOnce([
      { id: 't1', pairId: 'pair-1' },
      { id: 't2', pairId: 'pair-2' },
    ])
    const result = await excluirLoteService(['t1', 't2'], USER)
    expect(prismaMock.transaction.deleteMany).not.toHaveBeenCalled()
    expect(result.excluidas).toBe(0)
    expect(result.puladas).toBe(2)
  })

  it('ids vazio → não toca o banco', async () => {
    const result = await excluirLoteService([], USER)
    expect(prismaMock.transaction.findMany).not.toHaveBeenCalled()
    expect(prismaMock.transaction.deleteMany).not.toHaveBeenCalled()
    expect(result).toEqual({ excluidas: 0, puladas: 0 })
  })
})
