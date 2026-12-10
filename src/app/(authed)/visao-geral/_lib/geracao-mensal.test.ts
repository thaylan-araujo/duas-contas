// src/app/(authed)/visao-geral/_lib/geracao-mensal.test.ts
// Testes das funções PURAS da geração mensal (sem Prisma) — a decisão de
// idempotência (quais fixas faltam gerar) e a montagem do valor da linha gerada.
// RED → GREEN (TDD). Fatia 10-02, C2.
import { describe, it, expect } from 'vitest'
import {
  fixasFaltandoGerar,
  valorLinhaGerada,
  mesesEntre,
  parcelaNumero,
  mesFinal,
  formatarMesAno,
  inicioDaParcelaAtual,
  decidirLinhaDoMes,
  montarLinhaPorDirecao,
} from './geracao-mensal'

describe('fixasFaltandoGerar (idempotência — quais fixas ainda não têm linha no mês)', () => {
  const contas = [
    { id: 'fa-aluguel' },
    { id: 'fa-luz' },
    { id: 'fa-internet' },
  ]

  it('nenhuma gerada ainda → devolve todas as contas', () => {
    const result = fixasFaltandoGerar(contas, [])
    expect(result.map((c) => c.id)).toEqual([
      'fa-aluguel',
      'fa-luz',
      'fa-internet',
    ])
  })

  it('metade já gerada → devolve só as faltantes', () => {
    const result = fixasFaltandoGerar(contas, ['fa-aluguel'])
    expect(result.map((c) => c.id)).toEqual(['fa-luz', 'fa-internet'])
  })

  it('todas já geradas → devolve [] (idempotente: rodar de novo gera nada)', () => {
    const result = fixasFaltandoGerar(contas, [
      'fa-aluguel',
      'fa-luz',
      'fa-internet',
    ])
    expect(result).toEqual([])
  })

  it('ids já gerados que não estão nas contas são ignorados (não quebra)', () => {
    const result = fixasFaltandoGerar(contas, ['fa-antiga', 'fa-aluguel'])
    expect(result.map((c) => c.id)).toEqual(['fa-luz', 'fa-internet'])
  })
})

describe('valorLinhaGerada (montagem amountCents/estimatedCents da linha gerada)', () => {
  it('conta de valor certo (não "a definir") → amountCents=valor, estimatedCents=null', () => {
    const r = valorLinhaGerada({
      amountCents: 150_000,
      isVariableAmount: false,
      estimativaCents: 0,
    })
    expect(r).toEqual({ amountCents: 150_000, estimatedCents: null })
  })

  it('conta "a definir" → amountCents=0 e estimatedCents=estimativa (R-5)', () => {
    const r = valorLinhaGerada({
      amountCents: 0,
      isVariableAmount: true,
      estimativaCents: 18_000,
    })
    expect(r).toEqual({ amountCents: 0, estimatedCents: 18_000 })
  })

  it('conta "a definir" sem histórico (estimativa 0) → amountCents=0, estimatedCents=0 (não infla)', () => {
    const r = valorLinhaGerada({
      amountCents: 0,
      isVariableAmount: true,
      estimativaCents: 0,
    })
    expect(r).toEqual({ amountCents: 0, estimatedCents: 0 })
  })
})

// ---------------------------------------------------------------------------
// Fase 13 — Parcelamento: helpers puros de mês/parcela.
// ---------------------------------------------------------------------------

describe('mesesEntre (diferença inteira de meses, sem bug de virada de ano)', () => {
  it('mesmo mês → 0', () => {
    expect(mesesEntre('2026-01', '2026-01')).toBe(0)
  })

  it('cinco meses à frente no mesmo ano → 5', () => {
    expect(mesesEntre('2026-01', '2026-06')).toBe(5)
  })

  it('virada de ano dez→jan → 1 (não −11)', () => {
    expect(mesesEntre('2026-12', '2027-01')).toBe(1)
  })

  it('alvo antes do início → negativo', () => {
    expect(mesesEntre('2026-11', '2026-10')).toBe(-1)
  })

  it('vários anos à frente', () => {
    expect(mesesEntre('2026-11', '2027-11')).toBe(12)
  })
})

describe('parcelaNumero (número da parcela no mês alvo — parcela 1 no mês de início)', () => {
  it('mês de início → parcela 1', () => {
    expect(parcelaNumero('2026-11', '2026-11')).toBe(1)
  })

  it('início 2026-11, total 6 → parcelas 1..6 em 2026-11..2027-04', () => {
    const meses = [
      '2026-11',
      '2026-12',
      '2027-01',
      '2027-02',
      '2027-03',
      '2027-04',
    ]
    expect(meses.map((m) => parcelaNumero('2026-11', m))).toEqual([
      1, 2, 3, 4, 5, 6,
    ])
  })

  it('mês seguinte à última (2027-05) → 7 (fora da faixa [1..6] = STOP)', () => {
    expect(parcelaNumero('2026-11', '2027-05')).toBe(7)
  })

  it('mês antes do início → 0 ou menos (não gera)', () => {
    expect(parcelaNumero('2026-11', '2026-10')).toBe(0)
  })
})

describe('mesFinal (YYYY-MM da última parcela = início + total − 1 meses)', () => {
  it("início '2026-11', total 6 → '2027-04'", () => {
    expect(mesFinal('2026-11', 6)).toBe('2027-04')
  })

  it("total 1 → o próprio mês de início", () => {
    expect(mesFinal('2026-11', 1)).toBe('2026-11')
  })

  it('virada de ano preservada', () => {
    expect(mesFinal('2026-12', 3)).toBe('2027-02')
  })
})

describe('formatarMesAno (pt-BR "abr/2027", nunca toLocaleDateString)', () => {
  it("'2027-04' → 'abr/2027'", () => {
    expect(formatarMesAno('2027-04')).toBe('abr/2027')
  })

  it("'2026-11' → 'nov/2026'", () => {
    expect(formatarMesAno('2026-11')).toBe('nov/2026')
  })
})

describe('inicioDaParcelaAtual — inverso de parcelaNumero', () => {
  it('parcela atual 1 → o início é o próprio mês atual', () => {
    expect(inicioDaParcelaAtual('2026-12', 1)).toBe('2026-12')
  })

  it('parcela atual 3 → início = mês atual − 2 (mesmo ano)', () => {
    expect(inicioDaParcelaAtual('2026-12', 3)).toBe('2026-10')
  })

  it('virada de ano: parcela atual 3 em 2026-01 → 2025-11', () => {
    expect(inicioDaParcelaAtual('2026-01', 3)).toBe('2025-11')
  })

  it('identidade: parcelaNumero(inicioDaParcelaAtual(m, x), m) === x', () => {
    const casos: Array<[string, number]> = [
      ['2026-12', 1],
      ['2026-12', 3],
      ['2026-01', 3],
      ['2027-06', 12],
      ['2026-03', 6],
    ]
    for (const [m, x] of casos) {
      expect(parcelaNumero(inicioDaParcelaAtual(m, x), m)).toBe(x)
    }
  })
})

describe('decidirLinhaDoMes (gate PARCELADA vs FIXA — STOP após a última, rótulo N/total)', () => {
  // Parcelamento "Caldas novas", 6 parcelas, 1ª em 2026-11.
  const parcelada = {
    name: 'Caldas novas',
    recorrencia: 'PARCELADA' as const,
    totalParcelas: 6,
    parcelaInicioMonth: '2026-11',
  }

  it('PARCELADA: no mês de início (2026-11) gera "Caldas novas 1/6"', () => {
    expect(decidirLinhaDoMes(parcelada, '2026-11')).toEqual({
      gera: true,
      description: 'Caldas novas 1/6',
    })
  })

  it('PARCELADA: na última parcela (2027-04) gera "Caldas novas 6/6"', () => {
    expect(decidirLinhaDoMes(parcelada, '2027-04')).toEqual({
      gera: true,
      description: 'Caldas novas 6/6',
    })
  })

  it('PARCELADA: parcelas 1..6 em 2026-11..2027-04 geram "N/6"', () => {
    const meses = [
      '2026-11',
      '2026-12',
      '2027-01',
      '2027-02',
      '2027-03',
      '2027-04',
    ]
    expect(meses.map((m) => decidirLinhaDoMes(parcelada, m))).toEqual([
      { gera: true, description: 'Caldas novas 1/6' },
      { gera: true, description: 'Caldas novas 2/6' },
      { gera: true, description: 'Caldas novas 3/6' },
      { gera: true, description: 'Caldas novas 4/6' },
      { gera: true, description: 'Caldas novas 5/6' },
      { gera: true, description: 'Caldas novas 6/6' },
    ])
  })

  it('PARCELADA: mês 7 (2027-05) NÃO gera nada — STOP após a última', () => {
    expect(decidirLinhaDoMes(parcelada, '2027-05')).toEqual({ gera: false })
  })

  it('PARCELADA: mês antes do início (2026-10) NÃO gera (parcela < 1)', () => {
    expect(decidirLinhaDoMes(parcelada, '2026-10')).toEqual({ gera: false })
  })

  it('PARCELADA sem totalParcelas (dado incompleto) → não gera', () => {
    expect(
      decidirLinhaDoMes(
        { ...parcelada, totalParcelas: null, parcelaInicioMonth: '2026-11' },
        '2026-11'
      )
    ).toEqual({ gera: false })
  })

  it('FIXA: gera todo mês com description = conta.name (inalterado)', () => {
    const fixa = {
      name: 'Aluguel',
      recorrencia: 'FIXA' as const,
      totalParcelas: null,
      parcelaInicioMonth: null,
    }
    expect(decidirLinhaDoMes(fixa, '2026-11')).toEqual({
      gera: true,
      description: 'Aluguel',
    })
    expect(decidirLinhaDoMes(fixa, '2030-07')).toEqual({
      gera: true,
      description: 'Aluguel',
    })
  })
})

// ---------------------------------------------------------------------------
// quick-tzf — direção da fixa: DESPESA vira SAIDA/EM_ABERTO (atual),
// RECEITA vira ENTRADA/PAGO (já recebida). Valor desconhecido = default seguro.
// ---------------------------------------------------------------------------

describe('montarLinhaPorDirecao (type/status da Transaction conforme a direção da fixa)', () => {
  it('DESPESA → SAIDA/EM_ABERTO (comportamento atual, byte-idêntico)', () => {
    expect(montarLinhaPorDirecao('DESPESA')).toEqual({
      type: 'SAIDA',
      status: 'EM_ABERTO',
    })
  })

  it('RECEITA → ENTRADA/PAGO (receita recorrente entra já recebida)', () => {
    expect(montarLinhaPorDirecao('RECEITA')).toEqual({
      type: 'ENTRADA',
      status: 'PAGO',
    })
  })

  it('valor desconhecido / vazio → SAIDA/EM_ABERTO (default seguro p/ fixa antiga)', () => {
    expect(montarLinhaPorDirecao('')).toEqual({
      type: 'SAIDA',
      status: 'EM_ABERTO',
    })
    expect(montarLinhaPorDirecao('QUALQUER')).toEqual({
      type: 'SAIDA',
      status: 'EM_ABERTO',
    })
  })
})
