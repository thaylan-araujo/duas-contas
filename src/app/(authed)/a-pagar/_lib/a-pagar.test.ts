// src/app/(authed)/a-pagar/_lib/a-pagar.test.ts
// Testes das funções puras da tela "A pagar" (Casa). Quick 261209-j5u.
// Datas construídas via Date.UTC (as datas @db.Date são meia-noite UTC).
import { describe, it, expect } from 'vitest'
import { somaFaltaPagar, ordenarPorVencimento, type LinhaAPagar } from './a-pagar'

/** Fábrica de linha com defaults (valor certo, em aberto, sem vencimento). */
function linha(over: Partial<LinhaAPagar> = {}): LinhaAPagar {
  return {
    id: over.id ?? 'id',
    descricao: over.descricao ?? 'Conta',
    dueDate: over.dueDate ?? null,
    amountCents: over.amountCents ?? 0,
    estimatedCents: over.estimatedCents ?? null,
    isVariableAmount: over.isVariableAmount ?? false,
    status: over.status ?? 'EM_ABERTO',
  }
}

describe('somaFaltaPagar', () => {
  it('soma valor-certo + a-definir-com-estimativa; a-definir-sem-estimativa soma 0', () => {
    const linhas: LinhaAPagar[] = [
      linha({ id: 'aluguel', amountCents: 150_000 }), // valor certo
      linha({ id: 'luz', isVariableAmount: true, estimatedCents: 18_000 }), // a definir com estimativa
      linha({ id: 'agua', isVariableAmount: true, estimatedCents: null }), // a definir sem estimativa → 0
    ]
    // 150000 + 18000 + 0 = 168000
    expect(somaFaltaPagar(linhas)).toBe(168_000)
  })

  it('ignora linhas PAGO (só conta EM_ABERTO)', () => {
    const linhas: LinhaAPagar[] = [
      linha({ id: 'pago', amountCents: 999_999, status: 'PAGO' }),
      linha({ id: 'aberto', amountCents: 10_000, status: 'EM_ABERTO' }),
    ]
    expect(somaFaltaPagar(linhas)).toBe(10_000)
  })

  it('entrada vazia → 0', () => {
    expect(somaFaltaPagar([])).toBe(0)
  })
})

describe('ordenarPorVencimento', () => {
  it('coloca o vencimento mais cedo primeiro e null por último', () => {
    const linhas: LinhaAPagar[] = [
      linha({ id: 'sem-data', dueDate: null }),
      linha({ id: 'dia-15', dueDate: new Date(Date.UTC(2026, 11, 15)) }),
      linha({ id: 'dia-05', dueDate: new Date(Date.UTC(2026, 11, 5)) }),
    ]
    const ordem = ordenarPorVencimento(linhas).map((l) => l.id)
    expect(ordem).toEqual(['dia-05', 'dia-15', 'sem-data'])
  })

  it('não muta o array de entrada', () => {
    const linhas: LinhaAPagar[] = [
      linha({ id: 'dia-15', dueDate: new Date(Date.UTC(2026, 11, 15)) }),
      linha({ id: 'dia-05', dueDate: new Date(Date.UTC(2026, 11, 5)) }),
    ]
    const copia = [...linhas]
    ordenarPorVencimento(linhas)
    expect(linhas.map((l) => l.id)).toEqual(copia.map((l) => l.id))
  })
})
