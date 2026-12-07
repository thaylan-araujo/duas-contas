// src/app/(authed)/visao-geral/_lib/service.test.ts
// R-1: os leitores de CAIXA REAL (SAIDA) da Casa filtram status='PAGO' — uma
// despesa EM_ABERTO não consome o gasto real/semanal/tetos antes de ser paga.
// As ENTRADAS NÃO são filtradas. getEmAbertoCasa devolve só as linhas SAIDA
// EM_ABERTO da Casa no shape que computeComprometido consome.
//
// Mocka o Prisma client (`@/lib/prisma`) espelhando o padrão de
// lancamentos/_lib/service.test.ts (vi.hoisted + vi.mock) e inspeciona o `where`
// passado a aggregate/groupBy/findMany.
import { describe, it, expect, vi, beforeEach } from 'vitest'

const prismaMock = vi.hoisted(() => ({
  transaction: {
    aggregate: vi.fn(),
    groupBy: vi.fn(),
    findMany: vi.fn(),
  },
  category: {
    findMany: vi.fn(),
  },
}))

vi.mock('@/lib/prisma', () => ({
  prisma: prismaMock,
}))

import {
  getTotalSpent,
  getCategorySpending,
  getWeeklySpending,
  getTotalEntradas,
  getRendaPorOrigem,
  getEmAbertoCasa,
  getVariavelCategorySpending,
  getContaCategorySpending,
  getContasFixasLancamentosMes,
} from './service'

const USER = 'user-1'
const MONTH = '2026-11'

beforeEach(() => {
  vi.clearAllMocks()
  prismaMock.transaction.aggregate.mockResolvedValue({ _sum: { amountCents: 0 } })
  prismaMock.transaction.groupBy.mockResolvedValue([])
  prismaMock.transaction.findMany.mockResolvedValue([])
  prismaMock.category.findMany.mockResolvedValue([])
})

describe('R-1 — leitores de SAIDA filtram status=PAGO', () => {
  it('getTotalSpent inclui status: PAGO no where', async () => {
    await getTotalSpent(USER, MONTH, null)
    expect(prismaMock.transaction.aggregate).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({ type: 'SAIDA', status: 'PAGO' }),
      })
    )
  })

  it('getCategorySpending inclui status: PAGO no where', async () => {
    await getCategorySpending(USER, MONTH, null)
    expect(prismaMock.transaction.groupBy).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({ type: 'SAIDA', status: 'PAGO' }),
      })
    )
  })

  it('getWeeklySpending inclui status: PAGO no where', async () => {
    await getWeeklySpending(USER, MONTH, null)
    expect(prismaMock.transaction.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({ type: 'SAIDA', status: 'PAGO' }),
      })
    )
  })
})

describe('getWeeklySpending (Fase 12/261207-sb1 — semanal só gasto variável)', () => {
  it('filtra category.tipo=VARIAVEL no where (contas fixas tipo=CONTA não entram)', async () => {
    await getWeeklySpending(USER, MONTH, null)
    expect(prismaMock.transaction.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({
          type: 'SAIDA',
          status: 'PAGO',
          category: { is: { tipo: 'VARIAVEL' } },
        }),
      })
    )
  })
})

describe('R-1 — ENTRADAS NÃO são filtradas por status', () => {
  it('getTotalEntradas NÃO inclui status no where', async () => {
    await getTotalEntradas(USER, MONTH, null)
    const where = prismaMock.transaction.aggregate.mock.calls[0][0].where
    expect(where).toEqual(expect.objectContaining({ type: 'ENTRADA' }))
    expect(where).not.toHaveProperty('status')
  })

  it('getRendaPorOrigem NÃO inclui status no where', async () => {
    await getRendaPorOrigem(USER, MONTH)
    const where = prismaMock.transaction.groupBy.mock.calls[0][0].where
    expect(where).toEqual(expect.objectContaining({ type: 'ENTRADA' }))
    expect(where).not.toHaveProperty('status')
  })
})

describe('getEmAbertoCasa (hero — Casa SAIDA EM_ABERTO)', () => {
  it('lê só linhas SAIDA, EM_ABERTO, Casa (empresaId null) do mês', async () => {
    await getEmAbertoCasa(USER, MONTH)
    expect(prismaMock.transaction.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({
          userId: USER,
          empresaId: null,
          type: 'SAIDA',
          status: 'EM_ABERTO',
        }),
      })
    )
  })

  it('mapeia para EmAbertoLinha { amountCents, estimatedCents, isVariableAmount }', async () => {
    prismaMock.transaction.findMany.mockResolvedValueOnce([
      // conta certa (sem fixa vinculada → isVariableAmount false)
      { amountCents: 15_000, estimatedCents: null, fixedAccount: null },
      // conta "a definir" (fixa com isVariableAmount true)
      {
        amountCents: 0,
        estimatedCents: 8_000,
        fixedAccount: { isVariableAmount: true },
      },
    ])
    const linhas = await getEmAbertoCasa(USER, MONTH)
    expect(linhas).toEqual([
      { amountCents: 15_000, estimatedCents: null, isVariableAmount: false },
      { amountCents: 0, estimatedCents: 8_000, isVariableAmount: true },
    ])
  })
})

describe('getVariavelCategorySpending (Fase 12 — leitor dedicado tipo=VARIAVEL)', () => {
  it('filtra Casa SAIDA PAGO + category.tipo=VARIAVEL no where', async () => {
    await getVariavelCategorySpending(USER, MONTH)
    expect(prismaMock.transaction.groupBy).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({
          userId: USER,
          empresaId: null,
          type: 'SAIDA',
          status: 'PAGO',
          category: { is: { tipo: 'VARIAVEL' } },
        }),
      })
    )
  })

  it('devolve { categoryId, name, totalCents } ordenado desc', async () => {
    prismaMock.transaction.groupBy.mockResolvedValueOnce([
      { categoryId: 'c-lazer', _sum: { amountCents: 5_000 } },
      { categoryId: 'c-alim', _sum: { amountCents: 30_000 } },
    ])
    prismaMock.category.findMany.mockResolvedValueOnce([
      { id: 'c-lazer', name: 'Lazer' },
      { id: 'c-alim', name: 'Alimentação' },
    ])
    const r = await getVariavelCategorySpending(USER, MONTH)
    expect(r).toEqual([
      { categoryId: 'c-alim', name: 'Alimentação', totalCents: 30_000 },
      { categoryId: 'c-lazer', name: 'Lazer', totalCents: 5_000 },
    ])
  })
})

describe('getContaCategorySpending (Fase 12 — Σ PAGO tipo=CONTA)', () => {
  it('filtra Casa SAIDA PAGO + category.tipo=CONTA no where', async () => {
    await getContaCategorySpending(USER, MONTH)
    expect(prismaMock.transaction.aggregate).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({
          userId: USER,
          empresaId: null,
          type: 'SAIDA',
          status: 'PAGO',
          category: { is: { tipo: 'CONTA' } },
        }),
      })
    )
  })

  it('devolve o agregado em centavos (0 quando vazio)', async () => {
    prismaMock.transaction.aggregate.mockResolvedValueOnce({
      _sum: { amountCents: 150_000 },
    })
    expect(await getContaCategorySpending(USER, MONTH)).toBe(150_000)
  })
})

describe('getContasFixasLancamentosMes (Fase 14 — lista do bloco por tipo=CONTA)', () => {
  it('filtra pela CATEGORIA tipo=CONTA (Casa), NÃO pelo nome "Contas fixas"', async () => {
    await getContasFixasLancamentosMes(USER, MONTH)
    const where = prismaMock.transaction.findMany.mock.calls[0][0].where
    // Fase 14: o match passou de name → tipo. Assim fixas com categoria própria
    // (ex.: "Despesas mãe", tipo CONTA) aparecem na lista; antes sumiam.
    expect(where.category).toEqual({ is: { tipo: 'CONTA', empresaId: null } })
    expect(JSON.stringify(where.category)).not.toContain('Contas fixas')
  })

  it('lê só linhas SAIDA da Casa (empresaId null) do mês, sem filtrar status', async () => {
    await getContasFixasLancamentosMes(USER, MONTH)
    const where = prismaMock.transaction.findMany.mock.calls[0][0].where
    expect(where).toEqual(
      expect.objectContaining({ userId: USER, empresaId: null, type: 'SAIDA' })
    )
    // o bloco mostra PAGO e EM_ABERTO → o leitor NÃO filtra status
    expect(where).not.toHaveProperty('status')
  })

  // Integridade do total "posso gastar" (14-PATTERNS Risk Verdict / ROADMAP-P14-C6):
  // este leitor alimenta SÓ a lista do bloco (montarLinhasContasFixas). A matemática
  // do hero vem de getContaCategorySpending (tipo=CONTA) + getEmAbertoCasa via
  // partition3Blocos — fontes DIFERENTES. Trocar o filtro name→tipo aqui muda QUAIS
  // linhas renderizam, nunca a soma. Prova: os leitores da partição têm o próprio
  // where, independente do where deste leitor (assertado nos describes acima).
  it('a partição do hero (getContaCategorySpending) é independente deste leitor', async () => {
    await getContasFixasLancamentosMes(USER, MONTH) // alimenta a LISTA
    await getContaCategorySpending(USER, MONTH) // alimenta o TOTAL (chips)
    const whereLista = prismaMock.transaction.findMany.mock.calls[0][0].where
    const whereTotal = prismaMock.transaction.aggregate.mock.calls[0][0].where
    // o total filtra status=PAGO; a lista não → são consultas distintas
    expect(whereTotal.status).toBe('PAGO')
    expect(whereLista).not.toHaveProperty('status')
  })
})
