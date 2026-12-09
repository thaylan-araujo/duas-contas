import { describe, it, expect } from 'vitest'
import { formatBRL, formatDate } from './format'

describe('formatBRL — centavos → R$ 1.234,56', () => {
  it('formata centavos em reais pt-BR', () => {
    expect(formatBRL(123456)).toBe('R$ 1.234,56')
    expect(formatBRL(0)).toBe('R$ 0,00')
    expect(formatBRL(165)).toBe('R$ 1,65')
  })
})

describe('formatDate — dd/mm/aaaa lido em UTC (sem "pular um dia")', () => {
  it('data @db.Date (meia-noite UTC) exibe o MESMO dia salvo', () => {
    // Regressão do bug de fuso: Prisma devolve @db.Date como meia-noite UTC.
    // Ler em local (UTC-3) exibia 08/12 para um lançamento de 09/12. Em UTC, 09.
    expect(formatDate(new Date('2026-12-09T00:00:00.000Z'))).toBe('09/12/2026')
    expect(formatDate(new Date('2026-12-01T00:00:00.000Z'))).toBe('01/12/2026')
    expect(formatDate(new Date(Date.UTC(2027, 0, 1)))).toBe('01/01/2027')
  })
})
