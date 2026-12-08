import { describe, it, expect } from 'vitest'
import { MASCARA_VALOR, textoValorMascaravel } from './mascara'

// Lógica pura do "ocultar valores" (29-UI-SPEC §2): visível → mostra o valor
// formatado; oculto → mostra a máscara de bullets. Sem React/DOM.
describe('textoValorMascaravel', () => {
  it('mostra o valor formatado quando NÃO está oculto (começa visível)', () => {
    expect(textoValorMascaravel('R$ 1.234,56', false)).toBe('R$ 1.234,56')
  })

  it('mostra a máscara de bullets quando está oculto', () => {
    expect(textoValorMascaravel('R$ 1.234,56', true)).toBe(MASCARA_VALOR)
  })

  it('MASCARA_VALOR é uma string de bullets (não um número formatado)', () => {
    expect(MASCARA_VALOR).toBe('••••')
    expect(MASCARA_VALOR).not.toMatch(/\d/)
  })
})
