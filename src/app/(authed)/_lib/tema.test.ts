import { describe, expect, it } from 'vitest'
import { resolverTemaInicial, proximoTema } from './tema'

// Helpers PUROS de tema (Fase 37, Fatia 02). O valor salvo chega SEMPRE por
// parâmetro — igual ao padrão de shell.ts, onde a hora/mês chegam de fora.
// Nenhum helper toca em DOM nem em localStorage por dentro.

describe('resolverTemaInicial', () => {
  it('"escuro" salvo → "escuro"', () => {
    expect(resolverTemaInicial('escuro')).toBe('escuro')
  })

  it('"claro" salvo → "claro"', () => {
    expect(resolverTemaInicial('claro')).toBe('claro')
  })

  it('ausente (null) → padrão "claro"', () => {
    expect(resolverTemaInicial(null)).toBe('claro')
  })

  it('valor inválido/legado → cai no padrão "claro"', () => {
    expect(resolverTemaInicial('xyz')).toBe('claro')
  })
})

describe('proximoTema', () => {
  // Alternância simples entre os dois únicos temas.
  it('"claro" → "escuro"', () => {
    expect(proximoTema('claro')).toBe('escuro')
  })

  it('"escuro" → "claro"', () => {
    expect(proximoTema('escuro')).toBe('claro')
  })
})
