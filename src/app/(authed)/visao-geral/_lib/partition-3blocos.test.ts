// src/app/(authed)/visao-geral/_lib/partition-3blocos.test.ts
// Fase 12 (ROADMAP-P12-C5): a partição Contas vs Variável é um SPLIT EXATO por
// category.tipo — cada lançamento PAGO cai em UM só bloco. fixedAccountId NÃO
// entra na matemática do chip (só no display do bloco Contas). A identidade é
// SEMPRE assertada contra computeComprometido (nunca contra número somado à mão):
// contasCents + variavelCents === computeComprometido(totalSpentPago, emAberto),
// de modo que o total "posso gastar" é idêntico ao da Fase 10 (só reparticiona).
// Metas fica FORA da soma (travado 30/11). Sem Prisma.
import { describe, it, expect } from 'vitest'
import { partition3Blocos } from './contas-fixas-bloco'
import {
  computeComprometido,
  type EmAbertoLinha,
} from '@/app/(authed)/planejamento/_lib/comprometido'

describe('partition3Blocos — split exato por tipo (ROADMAP-P12-C5)', () => {
  it('caso crítico (BLOCKER 1): PAGO com fixedAccountId numa categoria VARIAVEL conta em variavelCents, nunca em contasCents', () => {
    // Cenário: o Σ PAGO de categorias VARIAVEL (variavelPagoCents) JÁ inclui um
    // lançamento que por acaso tem fixedAccountId != null — mas sua categoria é
    // VARIAVEL, então ele pertence ao bloco Variável pelo TIPO. fixedAccountId não
    // entra na matemática: não há dupla contagem com o bloco Contas.
    const contasPagoCents = 150_000 // ex.: aluguel PAGO (categoria CONTA)
    const variavelPagoCents = 42_000 // inclui um PAGO com fixedAccountId numa categoria VARIAVEL
    const emAberto: EmAbertoLinha[] = []

    const r = partition3Blocos(contasPagoCents, variavelPagoCents, emAberto)

    // o PAGO fixedAccountId-VARIAVEL está em variavelCents, não em contasCents
    expect(r.variavelCents).toBe(42_000)
    expect(r.contasCents).toBe(150_000)

    // identidade: total idêntico à Fase 10 (sem overlap, sem dupla contagem)
    const totalSpentPago = contasPagoCents + variavelPagoCents
    expect(r.contasCents + r.variavelCents).toBe(
      computeComprometido(totalSpentPago, emAberto)
    )
  })

  it('EM_ABERTO entra só em contasCents: "a definir" usa estimatedCents; valor certo usa amountCents', () => {
    const contasPagoCents = 100_000
    const variavelPagoCents = 30_000
    const emAberto: EmAbertoLinha[] = [
      // conta "a definir" (luz) → usa estimatedCents 18000
      { amountCents: 0, estimatedCents: 18_000, isVariableAmount: true },
      // conta de valor certo (internet) → usa amountCents 10000
      { amountCents: 10_000, estimatedCents: null, isVariableAmount: false },
    ]

    const r = partition3Blocos(contasPagoCents, variavelPagoCents, emAberto)

    // contas = PAGO 100000 + em-aberto (18000 + 10000) = 128000
    expect(r.contasCents).toBe(128_000)
    // variável = só o PAGO de tipo VARIAVEL
    expect(r.variavelCents).toBe(30_000)

    // identidade contra computeComprometido (não número à mão)
    const totalSpentPago = contasPagoCents + variavelPagoCents
    expect(r.contasCents + r.variavelCents).toBe(
      computeComprometido(totalSpentPago, emAberto)
    )
  })

  it('"a definir" sem estimativa soma 0 no em-aberto (R-5)', () => {
    const emAberto: EmAbertoLinha[] = [
      { amountCents: 0, estimatedCents: null, isVariableAmount: true },
    ]
    const r = partition3Blocos(50_000, 20_000, emAberto)
    expect(r.contasCents).toBe(50_000) // em-aberto sem estimativa não infla
    expect(r.variavelCents).toBe(20_000)
    expect(r.contasCents + r.variavelCents).toBe(
      computeComprometido(70_000, emAberto)
    )
  })

  it('teto da fase (ROADMAP-P12-C5): contas PAGO + variável PAGO + em-aberto preservam o total; Metas fora', () => {
    const contasPagoCents = 150_000
    const variavelPagoCents = 80_000
    const emAberto: EmAbertoLinha[] = [
      { amountCents: 0, estimatedCents: 25_000, isVariableAmount: true },
      { amountCents: 12_000, estimatedCents: null, isVariableAmount: false },
    ]

    const r = partition3Blocos(contasPagoCents, variavelPagoCents, emAberto)
    const totalSpentPago = contasPagoCents + variavelPagoCents

    // identidade por construção — Metas NÃO entra na soma
    expect(r.contasCents + r.variavelCents).toBe(
      computeComprometido(totalSpentPago, emAberto)
    )
    // variavelCents é exatamente o Σ PAGO de tipo VARIAVEL (em-aberto é só de contas)
    expect(r.variavelCents).toBe(80_000)
  })

  it('sem gasto nenhum → ambos os blocos em 0 e identidade trivial', () => {
    const r = partition3Blocos(0, 0, [])
    expect(r.contasCents).toBe(0)
    expect(r.variavelCents).toBe(0)
    expect(r.contasCents + r.variavelCents).toBe(computeComprometido(0, []))
  })
})
