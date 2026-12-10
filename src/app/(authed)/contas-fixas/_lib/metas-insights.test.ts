// src/app/(authed)/contas-fixas/_lib/metas-insights.test.ts
// Testes das 3 funções puras de insight de meta (META-01).
// Sem Prisma: cobrem os 5 estados (computeFaltaEEstado), os 4 ritmos
// (computeRitmoPrazo) e os 4 casos de projeção (computeProjecaoRitmo).
//
// Convenção de fuso (regra do projeto):
// - `now`, `createdAt` e prazos 'YYYY-MM' → new Date(ano, mesIndex, dia) LOCAL,
//   para viverem no mesmo frame do date-fns parse('yyyy-MM').
// - datas de movimento @db.Date → new Date(Date.UTC(...)), espelhando como o
//   Prisma entrega (meia-noite UTC), já que elas são lidas com getUTC*.
import { describe, it, expect } from 'vitest'
import {
  computeFaltaEEstado,
  computeRitmoPrazo,
  computeProjecaoRitmo,
} from './metas-insights'

describe('computeFaltaEEstado (5 estados — META-01)', () => {
  it("'sem_valor' quando targetCents <= 0", () => {
    const r = computeFaltaEEstado(
      { targetCents: 0, savedCents: 0, deadline: null },
      new Date(2026, 11, 9)
    )
    expect(r.estado).toBe('sem_valor')
  })

  it("'concluida' quando saved >= target > 0", () => {
    const r = computeFaltaEEstado(
      { targetCents: 100_000, savedCents: 100_000, deadline: '2027-01' },
      new Date(2026, 11, 9)
    )
    expect(r.estado).toBe('concluida')
    expect(r.faltamCents).toBe(0)
    expect(r.pct).toBe(100)
  })

  it("'sem_prazo' quando tem valor, não concluída e deadline null — faltam/pct corretos", () => {
    const r = computeFaltaEEstado(
      { targetCents: 1_200_000, savedCents: 600_000, deadline: null },
      new Date(2026, 11, 9)
    )
    expect(r.estado).toBe('sem_prazo')
    expect(r.faltamCents).toBe(600_000)
    expect(r.pct).toBe(50)
  })

  it("'prazo_vencido' quando tem valor, não concluída e o prazo já passou", () => {
    const r = computeFaltaEEstado(
      { targetCents: 1_200_000, savedCents: 600_000, deadline: '2026-10' },
      new Date(2026, 11, 9) // dez/2026 — prazo out/2026 já passou
    )
    expect(r.estado).toBe('prazo_vencido')
    expect(r.faltamCents).toBe(600_000)
    expect(r.pct).toBe(50)
  })

  it("'em_andamento' com prazo futuro e saved<target — faltam/pct exatos", () => {
    const r = computeFaltaEEstado(
      { targetCents: 1_200_000, savedCents: 600_000, deadline: '2027-06' },
      new Date(2026, 11, 9)
    )
    expect(r.estado).toBe('em_andamento')
    expect(r.faltamCents).toBe(600_000)
    expect(r.pct).toBe(50)
  })
})

describe('computeRitmoPrazo (4 ritmos — META-01)', () => {
  it("'adiantada' quando guardou bem acima do esperado", () => {
    // criada jan/2026, prazo jan/2027 (12 meses), now jul/2026 (6 decorridos).
    // esperado ≈ 600.000; guardou 1.000.000 → adiantada.
    const r = computeRitmoPrazo(
      {
        targetCents: 1_200_000,
        savedCents: 1_000_000,
        deadline: '2027-01',
        createdAt: new Date(2026, 0, 1),
      },
      new Date(2026, 6, 1)
    )
    expect(r.status).toBe('adiantada')
    expect(r.diffCents).toBeGreaterThan(0)
  })

  it("'no_ritmo' quando bate o esperado dentro de ±5%", () => {
    // esperado ≈ 600.000; guardou 600.000 → no ritmo.
    const r = computeRitmoPrazo(
      {
        targetCents: 1_200_000,
        savedCents: 600_000,
        deadline: '2027-01',
        createdAt: new Date(2026, 0, 1),
      },
      new Date(2026, 6, 1)
    )
    expect(r.status).toBe('no_ritmo')
  })

  it("'atrasada' quando guardou bem abaixo do esperado", () => {
    // esperado ≈ 600.000; guardou 100.000 → atrasada.
    const r = computeRitmoPrazo(
      {
        targetCents: 1_200_000,
        savedCents: 100_000,
        deadline: '2027-01',
        createdAt: new Date(2026, 0, 1),
      },
      new Date(2026, 6, 1)
    )
    expect(r.status).toBe('atrasada')
    expect(r.diffCents).toBeLessThan(0)
  })

  it("'na' sem deadline, sem valor, concluída ou mesesTotais<=0", () => {
    const base = { createdAt: new Date(2026, 0, 1) }
    const now = new Date(2026, 6, 1)
    // sem deadline
    expect(
      computeRitmoPrazo(
        { targetCents: 1_200_000, savedCents: 600_000, deadline: null, ...base },
        now
      ).status
    ).toBe('na')
    // sem valor
    expect(
      computeRitmoPrazo(
        { targetCents: 0, savedCents: 0, deadline: '2027-01', ...base },
        now
      ).status
    ).toBe('na')
    // concluída
    expect(
      computeRitmoPrazo(
        { targetCents: 1_200_000, savedCents: 1_200_000, deadline: '2027-01', ...base },
        now
      ).status
    ).toBe('na')
    // mesesTotais <= 0 (prazo no mesmo mês da criação)
    expect(
      computeRitmoPrazo(
        {
          targetCents: 1_200_000,
          savedCents: 600_000,
          deadline: '2026-01',
          createdAt: new Date(2026, 0, 1),
        },
        now
      ).status
    ).toBe('na')
  })
})

describe('computeProjecaoRitmo (4 casos — META-01)', () => {
  it('aportes regulares positivos → retorna a string YYYY-MM esperada', () => {
    // now = out/2026. Aportes de R$1.000,00 em ago, set, out (3 meses na janela).
    // liquidoMensal = 300.000 / 3 = 100.000. Faltam 600.000 → ceil(6) = 6 meses.
    // addMonths(out/2026, 6) = abr/2027.
    const now = new Date(2026, 9, 15) // out/2026 local
    const movements = [
      { tipo: 'APORTE' as const, amountCents: 100_000, date: new Date(Date.UTC(2026, 7, 10)) },
      { tipo: 'APORTE' as const, amountCents: 100_000, date: new Date(Date.UTC(2026, 8, 10)) },
      { tipo: 'APORTE' as const, amountCents: 100_000, date: new Date(Date.UTC(2026, 9, 10)) },
    ]
    const r = computeProjecaoRitmo(
      movements,
      { savedCents: 600_000, targetCents: 1_200_000 },
      now
    )
    expect(r).toBe('2027-04')
  })

  it('líquido <= 0 (retiradas >= aportes) → null', () => {
    const now = new Date(2026, 9, 15)
    const movements = [
      { tipo: 'APORTE' as const, amountCents: 100_000, date: new Date(Date.UTC(2026, 8, 10)) },
      { tipo: 'RETIRADA' as const, amountCents: 100_000, date: new Date(Date.UTC(2026, 9, 10)) },
    ]
    const r = computeProjecaoRitmo(
      movements,
      { savedCents: 600_000, targetCents: 1_200_000 },
      now
    )
    expect(r).toBeNull()
  })

  it('sem movimentos → null', () => {
    const r = computeProjecaoRitmo(
      [],
      { savedCents: 600_000, targetCents: 1_200_000 },
      new Date(2026, 9, 15)
    )
    expect(r).toBeNull()
  })

  it('já concluída → null', () => {
    const now = new Date(2026, 9, 15)
    const movements = [
      { tipo: 'APORTE' as const, amountCents: 100_000, date: new Date(Date.UTC(2026, 9, 10)) },
    ]
    const r = computeProjecaoRitmo(
      movements,
      { savedCents: 1_200_000, targetCents: 1_200_000 },
      now
    )
    expect(r).toBeNull()
  })
})
