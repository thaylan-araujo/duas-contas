// src/app/(authed)/lancamentos/_lib/selo.test.ts
// Testes do rótulo do selo por TIPO (helper puro, ambiente node).
import { describe, it, expect } from 'vitest'
import { seloEmAberto, SELO_A_PAGAR, SELO_A_RECEBER } from './selo'

describe('seloEmAberto — rótulo do selo EM_ABERTO por tipo', () => {
  it('SAIDA → "A pagar"', () => {
    expect(seloEmAberto('SAIDA')).toBe('A pagar')
    expect(seloEmAberto('SAIDA')).toBe(SELO_A_PAGAR)
  })

  it('ENTRADA → "A receber"', () => {
    expect(seloEmAberto('ENTRADA')).toBe('A receber')
    expect(seloEmAberto('ENTRADA')).toBe(SELO_A_RECEBER)
  })
})
