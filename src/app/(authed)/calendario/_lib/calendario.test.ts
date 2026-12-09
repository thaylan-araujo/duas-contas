import { describe, expect, it } from 'vitest'
import { montarGradeMes, agruparVencimentosPorDia } from './calendario'
import type { LinhaAPagar } from '@/app/(authed)/a-pagar/_lib/a-pagar'

// Helper: vencimento (@db.Date = meia-noite UTC) via Date.UTC, igual ao Prisma.
function venc(
  partial: Partial<LinhaAPagar> & { dia: number; status?: LinhaAPagar['status'] }
): LinhaAPagar {
  const { dia, status = 'EM_ABERTO', ...rest } = partial
  return {
    id: `t-${dia}-${status}-${rest.descricao ?? ''}`,
    descricao: rest.descricao ?? `Conta ${dia}`,
    dueDate: new Date(Date.UTC(2026, 11, dia)), // dezembro = mês 11 (0-based)
    amountCents: rest.amountCents ?? 10000,
    estimatedCents: rest.estimatedCents ?? null,
    isVariableAmount: rest.isVariableAmount ?? false,
    status,
  }
}

describe('montarGradeMes', () => {
  // Dezembro/2026: dia 1 cai numa TERÇA (getDay=2). Início de semana no DOMINGO
  // → 2 placeholders antes do dia 1. 31 dias.
  it('alinha o dia 1 pelo dia da semana (domingo=0) com placeholders iniciais', () => {
    const { semanas } = montarGradeMes('2026-12')
    const primeiraSemana = semanas[0]
    expect(primeiraSemana).toHaveLength(7)
    // 2 placeholders (dom, seg) e depois o dia 1 na coluna 2 (terça).
    expect(primeiraSemana[0]).toEqual({ dia: null, dentroDoMes: false })
    expect(primeiraSemana[1]).toEqual({ dia: null, dentroDoMes: false })
    expect(primeiraSemana[2]).toEqual({ dia: 1, dentroDoMes: true })
  })

  it('todas as semanas têm exatamente 7 células', () => {
    const { semanas } = montarGradeMes('2026-12')
    for (const semana of semanas) {
      expect(semana).toHaveLength(7)
    }
  })

  it('o total de células com dia !== null é o nº de dias do mês (31 em dez)', () => {
    const { semanas } = montarGradeMes('2026-12')
    const diasPreenchidos = semanas
      .flat()
      .filter((celula) => celula.dia !== null)
    expect(diasPreenchidos).toHaveLength(31)
    // E os dias são 1..31 em ordem.
    expect(diasPreenchidos.map((c) => c.dia)).toEqual(
      Array.from({ length: 31 }, (_, i) => i + 1)
    )
  })

  it('placeholders de fim de grade têm dentroDoMes false e dia null', () => {
    const { semanas } = montarGradeMes('2026-12')
    const ultimaSemana = semanas[semanas.length - 1]
    expect(ultimaSemana).toHaveLength(7)
    for (const celula of ultimaSemana) {
      if (celula.dia === null) {
        expect(celula.dentroDoMes).toBe(false)
      }
    }
  })

  it('fevereiro de ano não bissexto (2027-02) resolve 28 dias', () => {
    const { semanas } = montarGradeMes('2027-02')
    const dias = semanas.flat().filter((c) => c.dia !== null)
    expect(dias).toHaveLength(28)
  })

  it('rejeita mês em formato inválido', () => {
    expect(() => montarGradeMes('2026-13')).toThrow()
    expect(() => montarGradeMes('dezembro')).toThrow()
  })
})

describe('agruparVencimentosPorDia', () => {
  const hoje = new Date(2026, 11, 15) // 15/dez — relógio local

  it('agrupa por getUTCDate: 2 itens no dia 10 e 1 no dia 25', () => {
    const vencimentos = [venc({ dia: 10 }), venc({ dia: 10 }), venc({ dia: 25 })]
    const porDia = agruparVencimentosPorDia(vencimentos, hoje)
    expect(porDia[10].itens).toHaveLength(2)
    expect(porDia[25].itens).toHaveLength(1)
  })

  it('totalCents espelha somaFaltaPagar: "a definir" usa estimatedCents', () => {
    const vencimentos = [
      venc({ dia: 5, amountCents: 20000 }),
      venc({ dia: 5, isVariableAmount: true, estimatedCents: 7000 }),
      venc({ dia: 5, isVariableAmount: true, estimatedCents: null }), // 0
    ]
    const porDia = agruparVencimentosPorDia(vencimentos, hoje)
    // 20000 + 7000 + 0 = 27000 (inclui todos os itens do dia).
    expect(porDia[5].totalCents).toBe(27000)
  })

  it('total do dia INCLUI itens PAGO (não chama somaFaltaPagar, que é só EM_ABERTO)', () => {
    const vencimentos = [
      venc({ dia: 8, amountCents: 10000, status: 'PAGO' }),
      venc({ dia: 8, amountCents: 5000, status: 'EM_ABERTO' }),
    ]
    const porDia = agruparVencimentosPorDia(vencimentos, hoje)
    expect(porDia[8].totalCents).toBe(15000)
  })

  it('flags a vencer / vencido / pago a partir do hoje injetado', () => {
    const vencimentos = [
      venc({ dia: 20, status: 'EM_ABERTO' }), // >= hoje (15) → a vencer
      venc({ dia: 3, status: 'EM_ABERTO' }), // < hoje → vencido
      venc({ dia: 15, status: 'EM_ABERTO' }), // == hoje → a vencer (não vencido)
      venc({ dia: 12, status: 'PAGO' }), // pago
    ]
    const porDia = agruparVencimentosPorDia(vencimentos, hoje)

    expect(porDia[20].temAVencer).toBe(true)
    expect(porDia[20].temVencido).toBe(false)

    expect(porDia[3].temVencido).toBe(true)
    expect(porDia[3].temAVencer).toBe(false)

    // Vencimento de hoje NÃO é vencido (>= hojeUtcMs).
    expect(porDia[15].temAVencer).toBe(true)
    expect(porDia[15].temVencido).toBe(false)

    expect(porDia[12].temPago).toBe(true)
    expect(porDia[12].temAVencer).toBe(false)
    expect(porDia[12].temVencido).toBe(false)
  })

  it('ignora itens com dueDate null', () => {
    const semData: LinhaAPagar = {
      id: 'sem-data',
      descricao: 'Sem vencimento',
      dueDate: null,
      amountCents: 9999,
      estimatedCents: null,
      isVariableAmount: false,
      status: 'EM_ABERTO',
    }
    const porDia = agruparVencimentosPorDia([semData, venc({ dia: 9 })], hoje)
    expect(Object.keys(porDia)).toEqual(['9'])
  })
})
