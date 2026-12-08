// src/app/(authed)/lancamentos/_lib/selecao.test.ts
// Testes das funções PURAS da seleção em massa (sem React, sem Prisma) — a soma
// dos selecionados (ENTRADA soma, SAIDA subtrai) e os helpers imutáveis de Set.
// RED → GREEN (TDD). Fase 19, Fatia 1.
import { describe, it, expect } from 'vitest'
import {
  somaSelecionados,
  toggleSelecionado,
  selecionarTodos,
  type LinhaSelecionavel,
} from './selecao'

const lista: LinhaSelecionavel[] = [
  { id: 'a', type: 'ENTRADA', amountCents: 2000 },
  { id: 'b', type: 'SAIDA', amountCents: 5000 },
  { id: 'c', type: 'ENTRADA', amountCents: 1000 },
  { id: 'd', type: 'SAIDA', amountCents: 300 },
]

describe('somaSelecionados (soma pura dos selecionados, sinal por tipo)', () => {
  it('nenhum id selecionado → 0', () => {
    expect(somaSelecionados(lista, new Set())).toBe(0)
    expect(somaSelecionados(lista, [])).toBe(0)
  })

  it('uma SAIDA de 5000 e uma ENTRADA de 2000 → -3000', () => {
    expect(somaSelecionados(lista, new Set(['a', 'b']))).toBe(-3000)
  })

  it('aceita array de ids além de Set', () => {
    expect(somaSelecionados(lista, ['a', 'b'])).toBe(-3000)
  })

  it('só conta os selecionados (ignora os não selecionados)', () => {
    // só 'a' (ENTRADA 2000) selecionada
    expect(somaSelecionados(lista, new Set(['a']))).toBe(2000)
    // só 'b' (SAIDA 5000) selecionada
    expect(somaSelecionados(lista, new Set(['b']))).toBe(-5000)
  })

  it('ids que não existem na lista são ignorados (não quebram)', () => {
    expect(somaSelecionados(lista, new Set(['a', 'inexistente']))).toBe(2000)
    expect(somaSelecionados(lista, new Set(['zzz']))).toBe(0)
  })

  it('soma mista de várias linhas com sinal correto', () => {
    // a(+2000) + b(-5000) + c(+1000) + d(-300) = -2300
    expect(somaSelecionados(lista, new Set(['a', 'b', 'c', 'd']))).toBe(-2300)
  })
})

describe('toggleSelecionado (imutável — novo Set a cada chamada)', () => {
  it('adiciona um id ausente', () => {
    const base = new Set(['a'])
    const next = toggleSelecionado(base, 'b')
    expect(next.has('a')).toBe(true)
    expect(next.has('b')).toBe(true)
  })

  it('remove um id presente', () => {
    const base = new Set(['a', 'b'])
    const next = toggleSelecionado(base, 'b')
    expect(next.has('b')).toBe(false)
    expect(next.has('a')).toBe(true)
  })

  it('não muta o Set recebido (imutável)', () => {
    const base = new Set(['a'])
    const next = toggleSelecionado(base, 'b')
    expect(next).not.toBe(base)
    expect(base.has('b')).toBe(false) // o original ficou intacto
    expect(base.size).toBe(1)
  })
})

describe('selecionarTodos (selecionar/limpar todos)', () => {
  it('nenhum visível selecionado → marca todos', () => {
    const result = selecionarTodos(['a', 'b', 'c'], new Set())
    expect([...result].sort()).toEqual(['a', 'b', 'c'])
  })

  it('parte visível selecionada → marca todos', () => {
    const result = selecionarTodos(['a', 'b', 'c'], new Set(['a']))
    expect([...result].sort()).toEqual(['a', 'b', 'c'])
  })

  it('todos os visíveis já selecionados → limpa (Set vazio)', () => {
    const result = selecionarTodos(['a', 'b'], new Set(['a', 'b']))
    expect(result.size).toBe(0)
  })

  it('lista de visíveis vazia → Set vazio (nada a marcar)', () => {
    const result = selecionarTodos([], new Set())
    expect(result.size).toBe(0)
  })

  it('não muta o Set recebido (imutável)', () => {
    const base = new Set(['a'])
    const result = selecionarTodos(['a', 'b'], base)
    expect(result).not.toBe(base)
    expect(base.size).toBe(1)
  })
})
