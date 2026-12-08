// src/app/(authed)/lancamentos/_lib/parcela-navegador.test.ts
// Testes da derivação PURA do navegador de parcelas (Fase 19, Fatia 3 / USO-05).
// derivarParcela é uma camada fina de composição sobre os puros já testados
// (parcelaNumero/mesFinal/formatarMesAno de geracao-mensal). RED → GREEN (TDD).
import { describe, it, expect } from 'vitest'
import { derivarParcela } from './parcela-navegador'

describe('derivarParcela (navegador de parcelas — só PARCELADA dentro da faixa)', () => {
  it('parcela no meio: início 2026-11, total 6, mês 2026-12 → parcela 2/6, faltam 4, termina em abr/2027', () => {
    const r = derivarParcela(
      { recorrencia: 'PARCELADA', totalParcelas: 6, parcelaInicioMonth: '2026-11' },
      '2026-12'
    )
    expect(r).toEqual({ numero: 2, total: 6, faltam: 4, mesFinalLabel: 'abr/2027' })
  })

  it('primeira parcela: mês = mês de início → parcela 1, faltam total-1', () => {
    const r = derivarParcela(
      { recorrencia: 'PARCELADA', totalParcelas: 6, parcelaInicioMonth: '2026-11' },
      '2026-11'
    )
    expect(r).toEqual({ numero: 1, total: 6, faltam: 5, mesFinalLabel: 'abr/2027' })
  })

  it('última parcela: mês = mês final → parcela total, faltam 0', () => {
    const r = derivarParcela(
      { recorrencia: 'PARCELADA', totalParcelas: 6, parcelaInicioMonth: '2026-11' },
      '2027-04'
    )
    expect(r).toEqual({ numero: 6, total: 6, faltam: 0, mesFinalLabel: 'abr/2027' })
  })

  it('FIXA → null (o drawer não mostra o bloco de parcelas)', () => {
    const r = derivarParcela(
      { recorrencia: 'FIXA', totalParcelas: null, parcelaInicioMonth: null },
      '2026-12'
    )
    expect(r).toBeNull()
  })

  it('PARCELADA sem totalParcelas → null', () => {
    const r = derivarParcela(
      { recorrencia: 'PARCELADA', totalParcelas: null, parcelaInicioMonth: '2026-11' },
      '2026-12'
    )
    expect(r).toBeNull()
  })

  it('PARCELADA sem parcelaInicioMonth → null', () => {
    const r = derivarParcela(
      { recorrencia: 'PARCELADA', totalParcelas: 6, parcelaInicioMonth: null },
      '2026-12'
    )
    expect(r).toBeNull()
  })

  it('mês ANTES do início (parcela < 1) → null', () => {
    const r = derivarParcela(
      { recorrencia: 'PARCELADA', totalParcelas: 6, parcelaInicioMonth: '2026-11' },
      '2026-10'
    )
    expect(r).toBeNull()
  })

  it('mês DEPOIS da última parcela (parcela > total) → null', () => {
    const r = derivarParcela(
      { recorrencia: 'PARCELADA', totalParcelas: 6, parcelaInicioMonth: '2026-11' },
      '2027-05'
    )
    expect(r).toBeNull()
  })

  it('virada de ano no mesFinalLabel: início 2026-12, total 3 → termina em fev/2027', () => {
    const r = derivarParcela(
      { recorrencia: 'PARCELADA', totalParcelas: 3, parcelaInicioMonth: '2026-12' },
      '2026-12'
    )
    expect(r).toEqual({ numero: 1, total: 3, faltam: 2, mesFinalLabel: 'fev/2027' })
  })

  it('parcela única (total 1): só a de início é válida; faltam 0', () => {
    const dentro = derivarParcela(
      { recorrencia: 'PARCELADA', totalParcelas: 1, parcelaInicioMonth: '2026-11' },
      '2026-11'
    )
    expect(dentro).toEqual({ numero: 1, total: 1, faltam: 0, mesFinalLabel: 'nov/2026' })
    const fora = derivarParcela(
      { recorrencia: 'PARCELADA', totalParcelas: 1, parcelaInicioMonth: '2026-11' },
      '2026-12'
    )
    expect(fora).toBeNull()
  })
})
