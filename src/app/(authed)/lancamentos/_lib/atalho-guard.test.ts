// src/app/(authed)/lancamentos/_lib/atalho-guard.test.ts
// Testes do guard puro devoIgnorarAtalho (Fase 35, Fatia 3). Node env, sem DOM:
// os eventos são objetos "event-like" sintéticos, como o helper espera.
import { describe, it, expect } from 'vitest'
import { devoIgnorarAtalho, type AtalhoEventLike } from './atalho-guard'

// Base neutra: sem modificadores, alvo neutro (BODY), sem contentEditable.
function evento(overrides: Partial<AtalhoEventLike> = {}): AtalhoEventLike {
  return {
    ctrlKey: false,
    metaKey: false,
    altKey: false,
    target: { tagName: 'BODY', isContentEditable: false },
    ...overrides,
  }
}

describe('devoIgnorarAtalho', () => {
  it('ignora quando ctrlKey está pressionado', () => {
    expect(devoIgnorarAtalho(evento({ ctrlKey: true }), false)).toBe(true)
  })

  it('ignora quando metaKey (cmd) está pressionado', () => {
    expect(devoIgnorarAtalho(evento({ metaKey: true }), false)).toBe(true)
  })

  it('ignora quando altKey está pressionado', () => {
    expect(devoIgnorarAtalho(evento({ altKey: true }), false)).toBe(true)
  })

  it('ignora quando o alvo é um INPUT', () => {
    expect(
      devoIgnorarAtalho(evento({ target: { tagName: 'INPUT' } }), false)
    ).toBe(true)
  })

  it('ignora quando o alvo é um TEXTAREA', () => {
    expect(
      devoIgnorarAtalho(evento({ target: { tagName: 'TEXTAREA' } }), false)
    ).toBe(true)
  })

  it('ignora quando o alvo é um SELECT', () => {
    expect(
      devoIgnorarAtalho(evento({ target: { tagName: 'SELECT' } }), false)
    ).toBe(true)
  })

  it('ignora quando o alvo é contentEditable', () => {
    expect(
      devoIgnorarAtalho(
        evento({ target: { tagName: 'DIV', isContentEditable: true } }),
        false
      )
    ).toBe(true)
  })

  it('ignora quando há um modal/sheet aberto', () => {
    expect(devoIgnorarAtalho(evento(), true)).toBe(true)
  })

  it('NÃO ignora para alvo neutro (BODY), sem modificador e sem modal', () => {
    expect(devoIgnorarAtalho(evento(), false)).toBe(false)
  })

  it('NÃO ignora para alvo DIV neutro (não editável)', () => {
    expect(
      devoIgnorarAtalho(
        evento({ target: { tagName: 'DIV', isContentEditable: false } }),
        false
      )
    ).toBe(false)
  })

  it('tolera comparação de tagName em minúsculas (input)', () => {
    expect(
      devoIgnorarAtalho(evento({ target: { tagName: 'input' } }), false)
    ).toBe(true)
  })

  it('NÃO quebra quando target é null', () => {
    expect(devoIgnorarAtalho(evento({ target: null }), false)).toBe(false)
  })
})
