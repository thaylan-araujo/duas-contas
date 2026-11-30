// src/app/(authed)/visao-geral/_lib/contas-fixas-bloco.ts
// Funções PURAS (sem Prisma) do bloco "Contas fixas" da Casa. O bloco é CENTRADO
// EM TRANSAÇÃO (UAT Fase 10): uma linha por lançamento Casa-SAIDA do mês na
// categoria "Contas fixas" — seja gerado de uma fixa OU digitado à mão. A
// MATEMÁTICA DOS CHIPS do hero (WARNING 4 — nunca negativo, reconcilia com o
// comprometido) opera sobre essas mesmas transações. Dinheiro = Int centavos.

import type { EmAbertoLinha } from '@/app/(authed)/planejamento/_lib/comprometido'

/**
 * Transaction da categoria "Contas fixas" no mês (shape mínimo p/ o bloco).
 * Pode ou não ter uma fixa vinculada: lançamentos avulsos têm
 * `isVariableAmount = false` e tipicamente `estimatedCents = null`.
 */
export interface FixaTransacao {
  id: string
  /** Rótulo da linha = description da transação (fixas geradas já carregam o nome). */
  descricao: string
  status: 'PAGO' | 'EM_ABERTO'
  amountCents: number
  estimatedCents: number | null
  dueDate: Date | null
  /** Da fixa vinculada (se houver); lançamento avulso → false. */
  isVariableAmount: boolean
}

/** Uma linha do bloco: um lançamento da categoria "Contas fixas" do mês. */
export interface LinhaContaFixa {
  transacaoId: string
  nome: string
  isVariableAmount: boolean
  status: 'PAGO' | 'EM_ABERTO'
  amountCents: number
  estimatedCents: number | null
  dueDate: Date | null
}

/**
 * Monta as linhas do bloco: uma por lançamento da categoria "Contas fixas" do
 * mês, usando a `descricao` da transação como rótulo. Ordena em aberto primeiro
 * (por vencimento), depois pagas — ambos por dueDate (nulos ao fim).
 */
export function montarLinhasContasFixas(
  transacoes: FixaTransacao[]
): LinhaContaFixa[] {
  const linhas: LinhaContaFixa[] = transacoes.map((t) => ({
    transacaoId: t.id,
    nome: t.descricao,
    isVariableAmount: t.isVariableAmount,
    status: t.status,
    amountCents: t.amountCents,
    estimatedCents: t.estimatedCents,
    dueDate: t.dueDate,
  }))

  const rank = (l: LinhaContaFixa): number => (l.status === 'EM_ABERTO' ? 0 : 1)

  return linhas.sort((a, b) => {
    const r = rank(a) - rank(b)
    if (r !== 0) return r
    // dueDate asc, nulos ao fim.
    const da = a.dueDate ? a.dueDate.getTime() : Number.POSITIVE_INFINITY
    const db = b.dueDate ? b.dueDate.getTime() : Number.POSITIVE_INFINITY
    return da - db
  })
}

/**
 * Matemática dos chips do hero (WARNING 4). A partir do gasto real PAGO total da
 * Casa (`totalSpentPago`) e das Transactions da categoria "Contas fixas" do mês:
 * - `fixasPagasCents` = Σ amountCents das fixas PAGO (valor REAL pago).
 * - `contasFixasCents` (chip "Contas fixas") = contribuição das fixas ao
 *   comprometido: PAGO usa amountCents; EM_ABERTO usa estimatedCents quando "a
 *   definir", senão amountCents.
 * - `jaPagoCents` (chip "Já pago") = totalSpentPago (fixas pagas + avulsas pagas).
 * - `variavelCents` (chip "Variável gasto") = max(0, totalSpentPago − fixasPagas)
 *   — NUNCA negativo; é o gasto variável real do mês (exclui as fixas pagas, que já
 *   aparecem no chip Contas fixas). Reconcilia com o comprometido sem sobreposição.
 */
export function computeChipsContasFixas(
  totalSpentPagoCents: number,
  transacoes: FixaTransacao[]
): {
  fixasPagasCents: number
  contasFixasCents: number
  jaPagoCents: number
  variavelCents: number
} {
  let fixasPagasCents = 0
  let contasFixasCents = 0

  for (const t of transacoes) {
    if (t.status === 'PAGO') {
      fixasPagasCents += t.amountCents
      contasFixasCents += t.amountCents
    } else {
      // EM_ABERTO: "a definir" usa estimativa; valor certo usa amountCents.
      contasFixasCents += t.isVariableAmount
        ? (t.estimatedCents ?? 0)
        : t.amountCents
    }
  }

  const jaPagoCents = totalSpentPagoCents
  const variavelCents = Math.max(0, totalSpentPagoCents - fixasPagasCents)

  return { fixasPagasCents, contasFixasCents, jaPagoCents, variavelCents }
}

/**
 * Partição do hero da Casa em 3 blocos (Fase 12, ROADMAP-P12-C5). O split
 * Contas vs Variável é EXATO por `category.tipo`: cada lançamento PAGO cai em UM
 * e SÓ UM bloco (BLOCKER 1 — `fixedAccountId` NÃO entra na matemática do chip; o
 * backfill já tornou a categoria "Contas fixas" tipo=CONTA, então as fixas
 * geradas já caem em Contas via tipo). Função PURA (sem Prisma); Metas fica FORA
 * (travado 30/11): não recebe nem subtrai metas.
 *
 * Entradas:
 * - `contasPagoCents`: Σ PAGO das categorias tipo=CONTA (Casa, mês).
 * - `variavelPagoCents`: Σ PAGO das categorias tipo=VARIAVEL (Casa, mês).
 * - `emAberto`: as linhas EM_ABERTO da Casa (shape EmAbertoLinha), exatamente as
 *   que `computeComprometido` consome (reaproveitar o leitor getEmAbertoCasa).
 *
 * Saídas:
 * - `contasCents` = contasPagoCents + Σ em-aberto ("a definir"/isVariableAmount
 *   usa estimatedCents ?? 0, senão amountCents — MESMA regra de computeComprometido).
 * - `variavelCents` = variavelPagoCents.
 *
 * Identidade por construção: como todo PAGO tem exatamente um tipo,
 * contasPagoCents + variavelPagoCents = totalSpentPago, logo
 * contasCents + variavelCents = totalSpentPago + Σ emAberto =
 * computeComprometido(totalSpentPago, emAberto). Sem overlap, sem dupla
 * contagem, total idêntico à Fase 10.
 */
export function partition3Blocos(
  contasPagoCents: number,
  variavelPagoCents: number,
  emAberto: EmAbertoLinha[]
): { contasCents: number; variavelCents: number } {
  // em-aberto entra só no bloco Contas, com a MESMA regra de computeComprometido:
  // "a definir" usa a estimativa (null → 0, R-5); valor certo usa amountCents.
  const emAbertoCents = emAberto.reduce((acc, linha) => {
    const valor = linha.isVariableAmount
      ? (linha.estimatedCents ?? 0)
      : linha.amountCents
    return acc + valor
  }, 0)

  return {
    contasCents: contasPagoCents + emAbertoCents,
    variavelCents: variavelPagoCents,
  }
}
