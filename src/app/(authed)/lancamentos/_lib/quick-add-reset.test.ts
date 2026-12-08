// src/app/(authed)/lancamentos/_lib/quick-add-reset.test.ts
// Testa a lógica pura do reset do lançamento rápido. O caso central é a
// INVARIANTE anti-regressão do Organizze: a categoria NUNCA é herdada após
// "Salvar e criar outra".
import { describe, it, expect } from 'vitest'
import {
  valoresReinicioRapido,
  valoresIniciaisRapido,
} from './quick-add-reset'

describe('valoresReinicioRapido (Salvar e criar outra)', () => {
  it('MANTÉM a data do lançamento anterior', () => {
    const r = valoresReinicioRapido({ date: '2026-12-08', type: 'SAIDA' })
    expect(r.date).toBe('2026-12-08')
  })

  it('MANTÉM o tipo do lançamento anterior (ENTRADA)', () => {
    const r = valoresReinicioRapido({ date: '2026-12-08', type: 'ENTRADA' })
    expect(r.type).toBe('ENTRADA')
  })

  it('LIMPA o valor (amountCents = 0)', () => {
    const r = valoresReinicioRapido({ date: '2026-12-08', type: 'SAIDA' })
    expect(r.amountCents).toBe(0)
  })

  it('LIMPA a descrição (string vazia)', () => {
    const r = valoresReinicioRapido({ date: '2026-12-08', type: 'SAIDA' })
    expect(r.description).toBe('')
  })

  it('INVARIANTE: categoria NUNCA herdada — categoryId sempre vazio', () => {
    // Mesmo partindo de um lançamento anterior que tinha categoria, o reinício
    // zera a categoria. Isto reproduz e previne o bug do Organizze.
    const r = valoresReinicioRapido({ date: '2026-12-08', type: 'SAIDA' })
    expect(r.categoryId).toBe('')
  })

  it('permanece Casa-only (empresaId null) e PAGO', () => {
    const r = valoresReinicioRapido({ date: '2026-12-08', type: 'SAIDA' })
    expect(r.empresaId).toBeNull()
    expect(r.status).toBe('PAGO')
  })

  it('zera observação e vencimento', () => {
    const r = valoresReinicioRapido({ date: '2026-12-08', type: 'ENTRADA' })
    expect(r.notes).toBe('')
    expect(r.dueDate).toBe('')
  })
})

describe('valoresIniciaisRapido (abrir o sheet)', () => {
  it('usa a data injetada (hoje) e tipo SAÍDA default', () => {
    const r = valoresIniciaisRapido('2026-12-08')
    expect(r.date).toBe('2026-12-08')
    expect(r.type).toBe('SAIDA')
  })

  it('nasce Casa (empresaId null), PAGO, valor e categoria vazios', () => {
    const r = valoresIniciaisRapido('2026-12-08')
    expect(r.empresaId).toBeNull()
    expect(r.status).toBe('PAGO')
    expect(r.amountCents).toBe(0)
    expect(r.categoryId).toBe('')
    expect(r.description).toBe('')
  })
})
