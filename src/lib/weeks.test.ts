import { describe, expect, it } from 'vitest'
import { weekCount, weekDateRange, weekIndexForDay } from './weeks'

describe('weekIndexForDay', () => {
  // Blocos de 7 dias a partir do dia 1 (spec §Cálculos — 261209-dzm):
  // 1–7→0, 8–14→1, 15–21→2, 22–28→3, 29–31→4.
  it('mapeia os dias de borda para o índice de semana correto', () => {
    expect(weekIndexForDay(1)).toBe(0)
    expect(weekIndexForDay(7)).toBe(0)
    expect(weekIndexForDay(8)).toBe(1)
    expect(weekIndexForDay(14)).toBe(1)
    expect(weekIndexForDay(15)).toBe(2)
    expect(weekIndexForDay(21)).toBe(2)
    expect(weekIndexForDay(22)).toBe(3)
    expect(weekIndexForDay(28)).toBe(3)
    expect(weekIndexForDay(29)).toBe(4)
    expect(weekIndexForDay(31)).toBe(4)
  })

  it('cobre todos os dias 1..31 retornando sempre 0..4', () => {
    for (let day = 1; day <= 31; day++) {
      const idx = weekIndexForDay(day)
      expect(idx).toBeGreaterThanOrEqual(0)
      expect(idx).toBeLessThanOrEqual(4)
    }
  })
})

describe('weekCount', () => {
  it('fevereiro não bissexto (28d) → 4 semanas', () => {
    expect(weekCount('2026-02')).toBe(4)
  })

  it('fevereiro bissexto (29d) → 5 semanas', () => {
    expect(weekCount('2024-02')).toBe(5)
  })

  it('mês de 30 dias (novembro) → 5 semanas', () => {
    expect(weekCount('2026-11')).toBe(5)
  })

  it('mês de 31 dias (dezembro) → 5 semanas', () => {
    expect(weekCount('2026-12')).toBe(5)
  })
})

describe('weekDateRange', () => {
  it('semana 1 (índice 0) → dias 1..7', () => {
    const { start, end } = weekDateRange('2026-01', 0)
    expect(start.getFullYear()).toBe(2026)
    expect(start.getMonth()).toBe(0) // janeiro = 0
    expect(start.getDate()).toBe(1)
    expect(end.getDate()).toBe(7)
  })

  it('semana 2 (índice 1) → dias 8..14', () => {
    const { start, end } = weekDateRange('2026-01', 1)
    expect(start.getDate()).toBe(8)
    expect(end.getDate()).toBe(14)
  })

  it('semana 3 (índice 2) → dias 15..21', () => {
    const { start, end } = weekDateRange('2026-01', 2)
    expect(start.getDate()).toBe(15)
    expect(end.getDate()).toBe(21)
  })

  it('semana 4 (índice 3) → dias 22..28', () => {
    const { start, end } = weekDateRange('2026-01', 3)
    expect(start.getDate()).toBe(22)
    expect(end.getDate()).toBe(28)
  })

  // A última semana (parcial) termina no ÚLTIMO dia do mês — a borda de maior risco.
  it('semana 5 (índice 4) em dezembro (31d) → dias 29..31', () => {
    const { start, end } = weekDateRange('2026-12', 4)
    expect(start.getDate()).toBe(29)
    expect(end.getDate()).toBe(31)
  })

  it('semana 5 (índice 4) em abril (30d) → dias 29..30', () => {
    const { start, end } = weekDateRange('2026-04', 4)
    expect(start.getDate()).toBe(29)
    expect(end.getDate()).toBe(30)
  })

  it('semana 5 (índice 4) em fevereiro bissexto (2024) → dia 29', () => {
    const { start, end } = weekDateRange('2024-02', 4)
    expect(start.getDate()).toBe(29)
    expect(end.getMonth()).toBe(1) // fevereiro = 1
    expect(end.getDate()).toBe(29)
  })

  it('start e end caem sempre no mês informado', () => {
    for (const month of ['2026-02', '2024-02', '2026-04', '2026-01', '2026-12']) {
      const count = weekCount(month)
      for (let idx = 0; idx < count; idx++) {
        const { start, end } = weekDateRange(month, idx)
        const [y, m] = month.split('-').map(Number)
        expect(start.getFullYear()).toBe(y)
        expect(start.getMonth()).toBe(m - 1)
        expect(end.getMonth()).toBe(m - 1)
        // end nunca antes de start
        expect(end.getDate()).toBeGreaterThanOrEqual(start.getDate())
      }
    }
  })
})
