// src/app/(authed)/visao-geral/_lib/projecao-fechamento.test.ts
// Testes da função pura projetarFechamento (Quick 261209-ju7).
// Valores em centavos Int, com separador _ no estilo de a-pagar.test.ts.
import { describe, it, expect } from 'vitest'
import { projetarFechamento, type EntradaProjecao } from './projecao-fechamento'

/** Fábrica de entrada com defaults neutros (mês atual, nada gasto). */
function entrada(over: Partial<EntradaProjecao> = {}): EntradaProjecao {
  return {
    dinheiroMesCents: over.dinheiroMesCents ?? 0,
    jaPagoCents: over.jaPagoCents ?? 0,
    variavelPagoCents: over.variavelPagoCents ?? 0,
    faltaPagarCents: over.faltaPagarCents ?? 0,
    diasDecorridos: over.diasDecorridos ?? 1,
    diasNoMes: over.diasNoMes ?? 30,
    mesEhAtual: over.mesEhAtual ?? true,
  }
}

describe('projetarFechamento', () => {
  it('mês atual no MEIO do mês: projeta gasto variável futuro pela média diária', () => {
    // variável pago 300,00 em 10 dias → média 30,00/dia × 20 dias restantes = 600,00
    const r = projetarFechamento(
      entrada({
        dinheiroMesCents: 1_000_00,
        jaPagoCents: 400_00,
        variavelPagoCents: 300_00,
        faltaPagarCents: 0,
        diasDecorridos: 10,
        diasNoMes: 30,
        mesEhAtual: true,
      })
    )
    expect(r.gastoVariavelFuturoEstimado).toBe(600_00)
    // gastoProjetado = jaPago 400 + faltaPagar 0 + futuro 600 = 1000,00
    expect(r.gastoProjetadoMes).toBe(1_000_00)
    // projeção = dinheiro 1000 − 1000 = 0
    expect(r.projecaoFechamentoCents).toBe(0)
  })

  it('mês atual no INÍCIO (diasDecorridos=1): extrapola o restante do mês, sem dividir por zero', () => {
    // variável pago 50,00 em 1 dia → 50,00/dia × 29 dias restantes = 1450,00
    const r = projetarFechamento(
      entrada({
        dinheiroMesCents: 2_000_00,
        jaPagoCents: 100_00,
        variavelPagoCents: 50_00,
        faltaPagarCents: 0,
        diasDecorridos: 1,
        diasNoMes: 30,
        mesEhAtual: true,
      })
    )
    expect(r.gastoVariavelFuturoEstimado).toBe(1_450_00)
    expect(Number.isFinite(r.projecaoFechamentoCents)).toBe(true)
  })

  it('mês NÃO atual: gastoVariavelFuturoEstimado = 0 (fechamento sem projeção futura)', () => {
    const r = projetarFechamento(
      entrada({
        dinheiroMesCents: 1_000_00,
        jaPagoCents: 400_00,
        variavelPagoCents: 300_00,
        faltaPagarCents: 50_00,
        diasDecorridos: 30,
        diasNoMes: 30,
        mesEhAtual: false,
      })
    )
    expect(r.gastoVariavelFuturoEstimado).toBe(0)
    // gastoProjetado = 400 + 50 + 0 = 450,00 ; projeção = 1000 − 450 = 550,00
    expect(r.gastoProjetadoMes).toBe(450_00)
    expect(r.projecaoFechamentoCents).toBe(550_00)
  })

  it('saldo NEGATIVO: dinheiro menor que o gasto projetado → projeção < 0', () => {
    const r = projetarFechamento(
      entrada({
        dinheiroMesCents: 500_00,
        jaPagoCents: 400_00,
        variavelPagoCents: 300_00,
        faltaPagarCents: 0,
        diasDecorridos: 10,
        diasNoMes: 30,
        mesEhAtual: true,
      })
    )
    // futuro = 300/10*20 = 600 ; projetado = 400 + 0 + 600 = 1000 ; projeção = 500 − 1000 = -500
    expect(r.projecaoFechamentoCents).toBe(-500_00)
    expect(r.projecaoFechamentoCents).toBeLessThan(0)
  })

  it('dinheiroMes ZERO: projeção = -gastoProjetadoMes', () => {
    const r = projetarFechamento(
      entrada({
        dinheiroMesCents: 0,
        jaPagoCents: 100_00,
        variavelPagoCents: 0,
        faltaPagarCents: 50_00,
        diasDecorridos: 10,
        diasNoMes: 30,
        mesEhAtual: true,
      })
    )
    expect(r.projecaoFechamentoCents).toBe(-r.gastoProjetadoMes)
    expect(r.projecaoFechamentoCents).toBe(-150_00)
  })

  it('guarda diasDecorridos=0 no mês atual: futuro = 0 (nunca NaN/Infinity)', () => {
    const r = projetarFechamento(
      entrada({
        dinheiroMesCents: 1_000_00,
        jaPagoCents: 0,
        variavelPagoCents: 300_00,
        faltaPagarCents: 0,
        diasDecorridos: 0,
        diasNoMes: 30,
        mesEhAtual: true,
      })
    )
    expect(r.gastoVariavelFuturoEstimado).toBe(0)
    expect(Number.isNaN(r.projecaoFechamentoCents)).toBe(false)
    expect(Number.isFinite(r.projecaoFechamentoCents)).toBe(true)
  })

  it('arredonda o gasto variável futuro para Int (Math.round)', () => {
    // 100/3 = 33,33.../dia × restante — garante Int no resultado
    const r = projetarFechamento(
      entrada({
        variavelPagoCents: 100,
        diasDecorridos: 3,
        diasNoMes: 30,
        mesEhAtual: true,
      })
    )
    expect(Number.isInteger(r.gastoVariavelFuturoEstimado)).toBe(true)
    // Math.round(100/3 * 27) = Math.round(900) = 900
    expect(r.gastoVariavelFuturoEstimado).toBe(900)
  })
})
