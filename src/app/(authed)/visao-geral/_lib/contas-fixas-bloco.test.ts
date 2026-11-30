// src/app/(authed)/visao-geral/_lib/contas-fixas-bloco.test.ts
// Funções puras do bloco "Contas fixas" da Casa (UAT Fase 10): o bloco agora é
// CENTRADO EM TRANSAÇÃO (uma linha por lançamento da categoria "Contas fixas" do
// mês — gerado de uma fixa OU avulso) + matemática dos chips do hero (WARNING 4 —
// Variável gasto nunca negativo, reconcilia com o comprometido). Sem Prisma.
import { describe, it, expect } from 'vitest'
import {
  montarLinhasContasFixas,
  computeChipsContasFixas,
  linhaProgressoParcela,
  type FixaTransacao,
  type LinhaContaFixa,
} from './contas-fixas-bloco'

/** Defaults FIXA p/ as fixtures existentes (os campos de parcela são Fase 13). */
const FIXA_META = {
  recorrencia: 'FIXA' as const,
  totalParcelas: null,
  parcelaInicioMonth: null,
  local: null,
}

describe('montarLinhasContasFixas (centrado em transação)', () => {
  it('monta uma linha por lançamento, usando a descrição como rótulo', () => {
    const tx: FixaTransacao[] = [
      {
        id: 'tx-aluguel',
        descricao: 'Aluguel',
        status: 'EM_ABERTO',
        amountCents: 150_000,
        estimatedCents: null,
        dueDate: new Date(2026, 10, 5),
        isVariableAmount: false,
        ...FIXA_META,
      },
    ]
    const linhas = montarLinhasContasFixas(tx)
    expect(linhas).toHaveLength(1)
    expect(linhas[0].transacaoId).toBe('tx-aluguel')
    expect(linhas[0].nome).toBe('Aluguel')
    expect(linhas[0].status).toBe('EM_ABERTO')
  })

  it('inclui um lançamento MANUAL (sem fixa vinculada) como linha', () => {
    // "Luz" digitada à mão na categoria Contas fixas: isVariableAmount false,
    // sem estimativa. Deve aparecer como uma linha normal do bloco.
    const tx: FixaTransacao[] = [
      {
        id: 'tx-luz-manual',
        descricao: 'Luz',
        status: 'EM_ABERTO',
        amountCents: 12_000,
        estimatedCents: null,
        dueDate: new Date(2026, 10, 10),
        isVariableAmount: false,
        ...FIXA_META,
      },
    ]
    const linhas = montarLinhasContasFixas(tx)
    expect(linhas).toHaveLength(1)
    const luz = linhas.find((l) => l.transacaoId === 'tx-luz-manual')!
    expect(luz.nome).toBe('Luz')
    expect(luz.amountCents).toBe(12_000)
    expect(luz.isVariableAmount).toBe(false)
  })

  it('ordena em aberto primeiro (por vencimento), depois pagas', () => {
    const tx: FixaTransacao[] = [
      { id: 't-aluguel', descricao: 'Aluguel', status: 'PAGO', amountCents: 150_000, estimatedCents: null, dueDate: new Date(2026, 10, 5), isVariableAmount: false, ...FIXA_META },
      { id: 't-net', descricao: 'Internet', status: 'EM_ABERTO', amountCents: 10_000, estimatedCents: null, dueDate: new Date(2026, 10, 15), isVariableAmount: false, ...FIXA_META },
      { id: 't-luz', descricao: 'Luz', status: 'EM_ABERTO', amountCents: 0, estimatedCents: 18_000, dueDate: new Date(2026, 10, 10), isVariableAmount: true, ...FIXA_META },
    ]
    const ordem = montarLinhasContasFixas(tx).map((l) => l.transacaoId)
    // em aberto por vencimento (luz dia 10 → net dia 15) → paga (aluguel)
    expect(ordem).toEqual(['t-luz', 't-net', 't-aluguel'])
  })
})

describe('computeChipsContasFixas (WARNING 4)', () => {
  it('Já pago = totalSpentPago; Variável = max(0, total − fixasPagas)', () => {
    // fixas: aluguel PAGO 150000; luz a definir EM_ABERTO estimativa 18000.
    // totalSpentPago = 170000 (aluguel 150000 + uma avulsa paga de 20000).
    const tx: FixaTransacao[] = [
      { id: 't1', descricao: 'Aluguel', status: 'PAGO', amountCents: 150_000, estimatedCents: null, dueDate: null, isVariableAmount: false, ...FIXA_META },
      { id: 't2', descricao: 'Luz', status: 'EM_ABERTO', amountCents: 0, estimatedCents: 18_000, dueDate: null, isVariableAmount: true, ...FIXA_META },
    ]
    const chips = computeChipsContasFixas(170_000, tx)
    expect(chips.fixasPagasCents).toBe(150_000)
    // contas fixas = aluguel pago 150000 + luz em aberto estimativa 18000
    expect(chips.contasFixasCents).toBe(168_000)
    expect(chips.jaPagoCents).toBe(170_000)
    // variável = 170000 − 150000 = 20000 (a avulsa paga)
    expect(chips.variavelCents).toBe(20_000)
  })

  it('Variável NUNCA negativo mesmo com fixasPagas > totalSpentPago', () => {
    // Defensivo: se totalSpentPago < soma das fixas pagas (inconsistência), clamp 0.
    const tx: FixaTransacao[] = [
      { id: 't1', descricao: 'Aluguel', status: 'PAGO', amountCents: 150_000, estimatedCents: null, dueDate: null, isVariableAmount: false, ...FIXA_META },
    ]
    const chips = computeChipsContasFixas(100_000, tx)
    expect(chips.variavelCents).toBe(0)
  })

  it('sem fixas → chips refletem só o gasto pago', () => {
    const chips = computeChipsContasFixas(50_000, [])
    expect(chips).toEqual({
      fixasPagasCents: 0,
      contasFixasCents: 0,
      jaPagoCents: 50_000,
      variavelCents: 50_000,
    })
  })
})

describe('linhaProgressoParcela (linha de apoio do parcelamento)', () => {
  // Base PARCELADA: total 6, início '2026-11'. dueDate em jan/2027 → parcela 3.
  // Convenção "faltam" (UI-SPEC): a parcela atual conta como ainda a pagar →
  // faltam = total − n + 1. Parcela 3/6 → faltam 4 de 6. termina = mesFinal('2026-11',6)
  // = '2027-04' → formatarMesAno → 'abr/2027'.
  const base: LinhaContaFixa = {
    transacaoId: 'tx-caldas',
    nome: 'Caldas novas 3/6',
    isVariableAmount: false,
    status: 'EM_ABERTO',
    amountCents: 20_000,
    estimatedCents: null,
    dueDate: new Date(2027, 0, 15), // janeiro/2027 → n=3
    recorrencia: 'PARCELADA',
    totalParcelas: 6,
    parcelaInicioMonth: '2026-11',
    local: 'cartão do sogro',
  }

  it('PARCELADA 3/6 → "faltam 4 de 6 · termina em abr/2027"', () => {
    expect(linhaProgressoParcela(base)).toBe('faltam 4 de 6 · termina em abr/2027')
  })

  it('PARCELADA na 1ª parcela → faltam todas (6 de 6)', () => {
    const l: LinhaContaFixa = { ...base, dueDate: new Date(2026, 10, 15) } // nov/2026 → n=1
    expect(linhaProgressoParcela(l)).toBe('faltam 6 de 6 · termina em abr/2027')
  })

  it('PARCELADA na última parcela → faltam 1 de 6', () => {
    const l: LinhaContaFixa = { ...base, dueDate: new Date(2027, 3, 15) } // abr/2027 → n=6
    expect(linhaProgressoParcela(l)).toBe('faltam 1 de 6 · termina em abr/2027')
  })

  it('FIXA → null (sem linha de progresso)', () => {
    const l: LinhaContaFixa = {
      ...base,
      recorrencia: 'FIXA',
      totalParcelas: null,
      parcelaInicioMonth: null,
    }
    expect(linhaProgressoParcela(l)).toBeNull()
  })

  it('PARCELADA com metadata ausente → null (defensivo)', () => {
    expect(linhaProgressoParcela({ ...base, totalParcelas: null })).toBeNull()
    expect(linhaProgressoParcela({ ...base, parcelaInicioMonth: null })).toBeNull()
    expect(linhaProgressoParcela({ ...base, dueDate: null })).toBeNull()
  })
})
