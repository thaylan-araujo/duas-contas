// src/app/(authed)/visao-geral/_lib/variavel-pace.test.ts
import { describe, it, expect } from 'vitest'
import { classifyVariavelPace, AMBAR_THRESHOLD_PCT } from './variavel-pace'

describe('classifyVariavelPace', () => {
  it('sem limite → "sem-limite"', () => {
    expect(classifyVariavelPace(123456, null)).toBe('sem-limite')
    expect(classifyVariavelPace(0, null)).toBe('sem-limite')
  })

  it('gasto bem abaixo do limite → "verde"', () => {
    // 100,00 de 500,00 = 20%
    expect(classifyVariavelPace(10000, 50000)).toBe('verde')
  })

  it('logo abaixo do limiar âmbar (79%) → "verde"', () => {
    // 79,00 de 100,00 = 79%
    expect(classifyVariavelPace(7900, 10000)).toBe('verde')
  })

  it('no limiar âmbar (80%) → "ambar"', () => {
    expect(classifyVariavelPace(8000, 10000)).toBe('ambar')
    expect(AMBAR_THRESHOLD_PCT).toBe(80)
  })

  it('perto do limite mas sem estourar (100%) → "ambar"', () => {
    expect(classifyVariavelPace(10000, 10000)).toBe('ambar')
  })

  it('acima do limite → "vermelho" (estourou)', () => {
    expect(classifyVariavelPace(10001, 10000)).toBe('vermelho')
    expect(classifyVariavelPace(20000, 10000)).toBe('vermelho')
  })

  it('limite zero com gasto > 0 → "vermelho"', () => {
    expect(classifyVariavelPace(1, 0)).toBe('vermelho')
  })

  it('limite zero e gasto zero → "verde" (não estourou)', () => {
    expect(classifyVariavelPace(0, 0)).toBe('verde')
  })
})
