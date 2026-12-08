// src/app/(authed)/lancamentos/_lib/valor.test.ts
// Testes da máscara de valor pt-BR (parseBRLInput) — Fase 18, Fatia 1.
// Ambiente node (sem DOM), espelhando o cabeçalho de lista-visual.test.ts.
// Comportamento IDÊNTICO ao que vivia local no TransactionSheet; só mudou de lugar.
import { describe, it, expect } from 'vitest'
import { parseBRLInput } from './valor'

describe('parseBRLInput — string pt-BR → centavos (Int), comportamento legado', () => {
  it('"1.234,56" (milhar + decimais) → 123456', () => {
    expect(parseBRLInput('1.234,56')).toBe(123456)
  })

  it('"50" (inteiro cru) → 5000', () => {
    expect(parseBRLInput('50')).toBe(5000)
  })

  it('"0,99" (só centavos) → 99', () => {
    expect(parseBRLInput('0,99')).toBe(99)
  })

  it('"R$ 10,00" (prefixo/espaço são ignorados) → 1000', () => {
    expect(parseBRLInput('R$ 10,00')).toBe(1000)
  })

  it('"" (vazio) → 0', () => {
    expect(parseBRLInput('')).toBe(0)
  })

  it('"abc" (sem dígitos) → 0', () => {
    expect(parseBRLInput('abc')).toBe(0)
  })

  it('"0" (zero) → 0 (value <= 0 retorna 0)', () => {
    expect(parseBRLInput('0')).toBe(0)
  })

  it('"-0,00" (zera após limpar) → 0 (value <= 0 retorna 0)', () => {
    // O sinal "-" é removido pela limpeza (regex [^\d,.]); o que sobra é "0.00",
    // cujo parseFloat é 0 → cai no guard value <= 0. Comportamento legado verbatim.
    expect(parseBRLInput('-0,00')).toBe(0)
  })
})
