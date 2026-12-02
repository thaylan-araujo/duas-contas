// src/app/(authed)/lancamentos/_lib/lista-visual.test.ts
// Testes das funções puras da lista em cartão único (Fase 16, Fatia 1).
// Ambiente node (sem DOM), espelhando selo.test.ts. Só soma/agrupamento/hash —
// nenhuma regra de negócio, serviço, loader ou Prisma.
import { describe, it, expect } from 'vitest'
import {
  agruparPorData,
  ehHoje,
  calcularTotais,
  corDaCategoria,
  type LinhaLista,
} from './lista-visual'

// Helper: monta uma linha mínima para os testes.
function linha(over: Partial<LinhaLista> & Pick<LinhaLista, 'id' | 'date'>): LinhaLista {
  return {
    type: 'SAIDA',
    status: 'PAGO',
    amountCents: 0,
    categoryId: 'cat',
    ...over,
  }
}

describe('agruparPorData — agrupa lançamentos por dia, mais recente primeiro', () => {
  it('dois lançamentos no mesmo dia caem no mesmo grupo', () => {
    const items = [
      linha({ id: 'a', date: new Date(2026, 10, 15, 9, 0) }),
      linha({ id: 'b', date: new Date(2026, 10, 15, 18, 0) }),
    ]
    const grupos = agruparPorData(items)
    expect(grupos).toHaveLength(1)
    expect(grupos[0].dateKey).toBe('2026-11-15')
    expect(grupos[0].items.map((i) => i.id)).toEqual(['a', 'b'])
  })

  it('dias diferentes viram grupos distintos em ordem decrescente por data', () => {
    const items = [
      linha({ id: 'antigo', date: new Date(2026, 10, 10) }),
      linha({ id: 'novo', date: new Date(2026, 10, 20) }),
      linha({ id: 'medio', date: new Date(2026, 10, 15) }),
    ]
    const grupos = agruparPorData(items)
    expect(grupos.map((g) => g.dateKey)).toEqual([
      '2026-11-20',
      '2026-11-15',
      '2026-11-10',
    ])
  })

  it('preserva a ordem de entrada dentro de cada grupo', () => {
    const items = [
      linha({ id: 'x', date: new Date(2026, 0, 5, 8) }),
      linha({ id: 'y', date: new Date(2026, 0, 5, 7) }),
      linha({ id: 'z', date: new Date(2026, 0, 5, 23) }),
    ]
    const grupos = agruparPorData(items)
    expect(grupos[0].items.map((i) => i.id)).toEqual(['x', 'y', 'z'])
  })

  it('lista vazia → nenhum grupo', () => {
    expect(agruparPorData([])).toEqual([])
  })
})

describe('ehHoje — compara ano/mês/dia local (data de referência injetável)', () => {
  it('mesma data → true', () => {
    expect(ehHoje(new Date(2026, 11, 2, 23, 59), new Date(2026, 11, 2, 0, 1))).toBe(true)
  })

  it('outro dia do mesmo mês → false', () => {
    expect(ehHoje(new Date(2026, 11, 1), new Date(2026, 11, 2))).toBe(false)
  })

  it('vira-de-mês → false', () => {
    expect(ehHoje(new Date(2026, 10, 30), new Date(2026, 11, 1))).toBe(false)
  })

  it('vira-de-ano → false', () => {
    expect(ehHoje(new Date(2025, 11, 31), new Date(2026, 0, 1))).toBe(false)
  })
})

describe('calcularTotais — Saldo (Σ pago) × Previsto (Σ tudo), sinal por tipo', () => {
  it('lista mista pago/em-aberto, entradas e saídas', () => {
    const items = [
      linha({ id: '1', type: 'ENTRADA', status: 'PAGO', amountCents: 10000 }),
      linha({ id: '2', type: 'SAIDA', status: 'PAGO', amountCents: 3000 }),
      linha({ id: '3', type: 'ENTRADA', status: 'EM_ABERTO', amountCents: 5000 }),
      linha({ id: '4', type: 'SAIDA', status: 'EM_ABERTO', amountCents: 2000 }),
    ]
    const { saldoCents, previstoCents } = calcularTotais(items)
    // Saldo: só PAGO → 10000 - 3000 = 7000
    expect(saldoCents).toBe(7000)
    // Previsto: tudo → 10000 - 3000 + 5000 - 2000 = 10000
    expect(previstoCents).toBe(10000)
  })

  it('lista vazia → 0/0', () => {
    expect(calcularTotais([])).toEqual({ saldoCents: 0, previstoCents: 0 })
  })

  it('só em-aberto → saldo 0, previsto reflete o sinal', () => {
    const items = [
      linha({ id: '1', type: 'SAIDA', status: 'EM_ABERTO', amountCents: 4500 }),
    ]
    const { saldoCents, previstoCents } = calcularTotais(items)
    expect(saldoCents).toBe(0)
    expect(previstoCents).toBe(-4500)
  })
})

describe('corDaCategoria — hash determinístico categoryId → cor da paleta fixa', () => {
  const PALETA_BG = [
    'bg-empresa-verde-light',
    'bg-empresa-roxo-light',
    'bg-empresa-rosa-light',
    'bg-empresa-ambar-light',
    'bg-empresa-cinza-light',
  ]
  const PALETA_TEXT = [
    'text-empresa-verde',
    'text-empresa-roxo',
    'text-empresa-rosa',
    'text-empresa-ambar',
    'text-empresa-cinza',
  ]

  it('mesmo id → sempre a mesma cor (determinismo)', () => {
    const a = corDaCategoria('categoria-alimentacao')
    const b = corDaCategoria('categoria-alimentacao')
    expect(a).toEqual(b)
  })

  it('só usa classes estáticas da paleta permitida', () => {
    for (const id of ['a', 'b', 'c', 'd', 'e', 'f', 'xyz', '123', 'categoria-grande']) {
      const cor = corDaCategoria(id)
      expect(PALETA_BG).toContain(cor.bgLight)
      expect(PALETA_TEXT).toContain(cor.text)
    }
  })

  it('ids diferentes distribuem entre mais de uma cor', () => {
    const cores = new Set(
      ['cat-1', 'cat-2', 'cat-3', 'cat-4', 'cat-5', 'cat-6', 'cat-7', 'cat-8'].map(
        (id) => corDaCategoria(id).bgLight
      )
    )
    expect(cores.size).toBeGreaterThan(1)
  })

  it('id vazio não quebra e retorna uma cor da paleta', () => {
    const cor = corDaCategoria('')
    expect(PALETA_BG).toContain(cor.bgLight)
  })
})
