// src/app/(authed)/relatorio/_lib/comparativo.test.ts
// Testes Vitest da comparação PURA "mês atual × mês anterior" (quick 261209-mjo).
// Sem React/DOM, sem Prisma — só lógica pura (ambiente node), no mesmo espírito de
// evolucao.test.ts. Cobrem compararValores (subiu/caiu/igual/anterior=0/atual=0/ambos-0)
// e corVariacao (bom/ruim/neutro por tipo), onde a cor reflete o SIGNIFICADO, não a
// direção crua (gastar menos é BOM mesmo que o número "caiu").
import { describe, it, expect } from 'vitest'
import { compararValores, corVariacao } from './comparativo'

describe('compararValores (delta + % + direção, mês atual × anterior)', () => {
  it('subiu: 15000 vs 10000 → delta 5000, pct 50, direcao subiu', () => {
    expect(compararValores(15000, 10000)).toEqual({
      deltaCents: 5000,
      pct: 50,
      direcao: 'subiu',
    })
  })

  it('caiu: 8000 vs 10000 → delta -2000, pct -20, direcao caiu', () => {
    expect(compararValores(8000, 10000)).toEqual({
      deltaCents: -2000,
      pct: -20,
      direcao: 'caiu',
    })
  })

  it('igual: 10000 vs 10000 → delta 0, pct 0, direcao igual', () => {
    expect(compararValores(10000, 10000)).toEqual({
      deltaCents: 0,
      pct: 0,
      direcao: 'igual',
    })
  })

  it('anterior=0 (sem %): 5000 vs 0 → delta 5000, pct null, direcao subiu', () => {
    expect(compararValores(5000, 0)).toEqual({
      deltaCents: 5000,
      pct: null,
      direcao: 'subiu',
    })
  })

  it('atual=0: 0 vs 10000 → delta -10000, pct -100, direcao caiu', () => {
    expect(compararValores(0, 10000)).toEqual({
      deltaCents: -10000,
      pct: -100,
      direcao: 'caiu',
    })
  })

  it('ambos 0: 0 vs 0 → delta 0, pct null, direcao igual', () => {
    expect(compararValores(0, 0)).toEqual({
      deltaCents: 0,
      pct: null,
      direcao: 'igual',
    })
  })

  it('arredonda o pct a 1 casa decimal (sem Infinity/NaN)', () => {
    // 10100 vs 9000 → delta 1100, pct 12.22… → 12.2
    const r = compararValores(10100, 9000)
    expect(r.deltaCents).toBe(1100)
    expect(r.pct).toBe(12.2)
    expect(r.direcao).toBe('subiu')
  })
})

describe('corVariacao (cor por SIGNIFICADO bom/ruim/neutro, não pela direção crua)', () => {
  it('despesa: gastou menos (delta < 0) → bom', () => {
    expect(corVariacao('despesa', -2000)).toBe('bom')
  })

  it('despesa: gastou mais (delta > 0) → ruim', () => {
    expect(corVariacao('despesa', 5000)).toBe('ruim')
  })

  it('despesa: delta 0 → neutro', () => {
    expect(corVariacao('despesa', 0)).toBe('neutro')
  })

  it('receita: recebeu mais (delta > 0) → bom', () => {
    expect(corVariacao('receita', 5000)).toBe('bom')
  })

  it('receita: recebeu menos (delta < 0) → ruim', () => {
    expect(corVariacao('receita', -3000)).toBe('ruim')
  })

  it('receita: delta 0 → neutro', () => {
    expect(corVariacao('receita', 0)).toBe('neutro')
  })

  it('saldo: saldo maior (delta > 0) → bom', () => {
    expect(corVariacao('saldo', 4000)).toBe('bom')
  })

  it('saldo: saldo menor (delta < 0) → ruim', () => {
    expect(corVariacao('saldo', -4000)).toBe('ruim')
  })

  it('saldo: delta 0 → neutro', () => {
    expect(corVariacao('saldo', 0)).toBe('neutro')
  })
})
