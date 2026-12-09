// src/app/(authed)/lancamentos/_lib/sheet-reset.test.ts
// Testa a lógica pura do reinício do TransactionSheet após "Salvar e criar
// outra" (Fase 35, Fatia 2). Invariante anti-regressão Organizze: categoria E
// tags NUNCA herdadas entre lançamentos. Diferença-chave vs quick-add-reset:
// o Sheet tem TAGS, logo este reinício precisa zerar tagIds ([]); além disso
// o empresaId é injetável (preservado como passado, default null = Casa).
import { describe, it, expect } from 'vitest'
import { valoresReinicioSheet } from './sheet-reset'

describe('valoresReinicioSheet (Salvar e criar outra — TransactionSheet)', () => {
  it('MANTÉM a data do lançamento anterior', () => {
    const r = valoresReinicioSheet({ date: '2026-12-08', type: 'SAIDA' })
    expect(r.date).toBe('2026-12-08')
  })

  it('MANTÉM o tipo do lançamento anterior (ENTRADA)', () => {
    const r = valoresReinicioSheet({ date: '2026-12-08', type: 'ENTRADA' })
    expect(r.type).toBe('ENTRADA')
  })

  it('MANTÉM o tipo do lançamento anterior (SAIDA)', () => {
    const r = valoresReinicioSheet({ date: '2026-12-08', type: 'SAIDA' })
    expect(r.type).toBe('SAIDA')
  })

  it('LIMPA a descrição (string vazia)', () => {
    const r = valoresReinicioSheet({ date: '2026-12-08', type: 'SAIDA' })
    expect(r.description).toBe('')
  })

  it('LIMPA o valor (amountCents = 0)', () => {
    const r = valoresReinicioSheet({ date: '2026-12-08', type: 'SAIDA' })
    expect(r.amountCents).toBe(0)
  })

  it('INVARIANTE: categoria NUNCA herdada — categoryId sempre vazio', () => {
    const r = valoresReinicioSheet({ date: '2026-12-08', type: 'SAIDA' })
    expect(r.categoryId).toBe('')
  })

  it('INVARIANTE: tags NUNCA herdadas — tagIds sempre []', () => {
    // O Sheet (diferente do QuickAdd) tem tags. Nenhuma tag pode vazar do
    // lançamento anterior para o próximo.
    const r = valoresReinicioSheet({ date: '2026-12-08', type: 'SAIDA' })
    expect(r.tagIds).toEqual([])
  })

  it('zera observação e vencimento', () => {
    const r = valoresReinicioSheet({ date: '2026-12-08', type: 'ENTRADA' })
    expect(r.notes).toBe('')
    expect(r.dueDate).toBe('')
  })

  it('status volta ao default PAGO', () => {
    const r = valoresReinicioSheet({ date: '2026-12-08', type: 'SAIDA' })
    expect(r.status).toBe('PAGO')
  })

  it('empresaId default é null (Casa) quando não informado', () => {
    const r = valoresReinicioSheet({ date: '2026-12-08', type: 'SAIDA' })
    expect(r.empresaId).toBeNull()
  })

  it('empresaId injetado é preservado como passado', () => {
    const r = valoresReinicioSheet({
      date: '2026-12-08',
      type: 'SAIDA',
      empresaId: 'emp-123',
    })
    expect(r.empresaId).toBe('emp-123')
  })
})
