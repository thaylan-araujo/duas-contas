import { prisma } from '@/lib/prisma'
import { weekCount, weekIndexForDay } from '@/lib/weeks'
import type { EmAbertoLinha } from '@/app/(authed)/planejamento/_lib/comprometido'

const monthRegex = /^\d{4}-(0[1-9]|1[0-2])$/

/**
 * Returns the MonthlyBudget for the given user+month.
 * If none exists, copies ceilingCents from the most recent previous month,
 * or falls back to R$ 3.000,00 (300_000 cents) — D-04.
 */
export async function getOrCreateMonthlyBudget(userId: string, month: string) {
  // 1. Try exact match
  const existing = await prisma.monthlyBudget.findUnique({
    where: { userId_month: { userId, month } },
  })
  if (existing) return existing

  // 2. Find most recent previous month's budget for fallback
  const previous = await prisma.monthlyBudget.findFirst({
    where: { userId, month: { lt: month } },
    orderBy: { month: 'desc' },
  })
  const ceilingCents = previous?.ceilingCents ?? 300_000

  // 3. Upsert (create if still missing)
  return prisma.monthlyBudget.upsert({
    where: { userId_month: { userId, month } },
    update: {},
    create: { userId, month, ceilingCents },
  })
}

/**
 * Explicitly updates (or creates) the monthly budget ceiling.
 * Called when the user edits the ceiling via InlineCeilingEditor — D-03.
 */
export async function upsertMonthlyBudget(
  userId: string,
  month: string,
  ceilingCents: number
) {
  return prisma.monthlyBudget.upsert({
    where: { userId_month: { userId, month } },
    update: { ceilingCents },
    create: { userId, month, ceilingCents },
  })
}

/**
 * Returns the total amount spent (SAIDA) in a given month for the active context.
 * empresaId: null = Casa (empresaId IS NULL) | string = empresa específica. (EMPF-06)
 */
export async function getTotalSpent(
  userId: string,
  month: string,
  empresaId: string | null = null
): Promise<number> {
  if (!monthRegex.test(month)) throw new Error('Formato de mês inválido')
  const [year, monthNum] = month.split('-').map(Number)
  const start = new Date(year, monthNum - 1, 1)
  const end = new Date(year, monthNum, 0, 23, 59, 59, 999)

  const result = await prisma.transaction.aggregate({
    _sum: { amountCents: true },
    where: {
      userId,
      empresaId, // null = Casa; id = empresa ativa
      type: 'SAIDA',
      status: 'PAGO', // R-1: gasto real conta só o que foi pago (EM_ABERTO só no hero)
      date: { gte: start, lte: end },
    },
  })
  return result._sum.amountCents ?? 0
}

/**
 * Returns the total income (ENTRADA) in a given month for the active context.
 * É o "dinheiro do mês" (D-02/D-06): soma automática das entradas, não editável.
 * empresaId: null = Casa (empresaId IS NULL) | string = empresa específica.
 */
export async function getTotalEntradas(
  userId: string,
  month: string,
  empresaId: string | null = null
): Promise<number> {
  if (!monthRegex.test(month)) throw new Error('Formato de mês inválido')
  const [year, monthNum] = month.split('-').map(Number)
  const start = new Date(year, monthNum - 1, 1)
  const end = new Date(year, monthNum, 0, 23, 59, 59, 999)

  const result = await prisma.transaction.aggregate({
    _sum: { amountCents: true },
    where: {
      userId,
      empresaId, // null = Casa; id = empresa ativa
      type: 'ENTRADA',
      date: { gte: start, lte: end },
    },
  })
  return result._sum.amountCents ?? 0
}

/**
 * Agrega as ENTRADAS da Casa do mês por empresa de ORIGEM (PL-05/D-04).
 *
 * É Casa-only: `empresaId` é SEMPRE null aqui (a renda familiar é da Casa). O
 * agrupamento é pelo `origemEmpresaId` — a empresa DE ONDE o dinheiro veio
 * (preenchido pelo pró-labore em 04c-02); `origemEmpresaId` null = entrada sem
 * origem (ex.: salário → "Outras entradas"). Sempre filtra por userId
 * (T-04c-08 — nunca query sem escopo). A soma dos `totalCents` resultantes é
 * igual a getTotalEntradas (Casa) — mesma janela de mês.
 */
export async function getRendaPorOrigem(
  userId: string,
  month: string
): Promise<Array<{ origemEmpresaId: string | null; totalCents: number }>> {
  if (!monthRegex.test(month)) throw new Error('Formato de mês inválido')
  const [year, monthNum] = month.split('-').map(Number)
  const start = new Date(year, monthNum - 1, 1)
  const end = new Date(year, monthNum, 0, 23, 59, 59, 999)

  const grouped = await prisma.transaction.groupBy({
    by: ['origemEmpresaId'],
    where: {
      userId,
      empresaId: null, // Casa: a renda familiar é SEMPRE da Casa
      type: 'ENTRADA',
      date: { gte: start, lte: end },
    },
    _sum: { amountCents: true },
  })

  return grouped.map((g) => ({
    origemEmpresaId: g.origemEmpresaId,
    totalCents: g._sum.amountCents ?? 0,
  }))
}

/**
 * Returns spending per category for CASA SAIDA transactions in a month,
 * sorted descending by total (highest spend first).
 */
export async function getCategorySpending(
  userId: string,
  month: string,
  empresaId: string | null = null
): Promise<Array<{ categoryId: string; name: string; totalCents: number }>> {
  if (!monthRegex.test(month)) throw new Error('Formato de mês inválido')
  const [year, monthNum] = month.split('-').map(Number)
  const start = new Date(year, monthNum - 1, 1)
  const end = new Date(year, monthNum, 0, 23, 59, 59, 999)

  const grouped = await prisma.transaction.groupBy({
    by: ['categoryId'],
    where: {
      userId,
      empresaId, // null = Casa; id = empresa ativa
      type: 'SAIDA',
      status: 'PAGO', // R-1: tetos/categoria contam só o que foi pago
      date: { gte: start, lte: end },
    },
    _sum: { amountCents: true },
  })

  if (grouped.length === 0) return []

  const categoryIds = grouped.map((g) => g.categoryId)
  const categories = await prisma.category.findMany({
    where: { id: { in: categoryIds } },
    select: { id: true, name: true },
  })

  const nameMap = new Map(categories.map((c) => [c.id, c.name]))

  return grouped
    .map((g) => ({
      categoryId: g.categoryId,
      name: nameMap.get(g.categoryId) ?? g.categoryId,
      totalCents: g._sum.amountCents ?? 0,
    }))
    .sort((a, b) => b.totalCents - a.totalCents)
}

/**
 * Leitor DEDICADO do gasto PAGO por categoria tipo=VARIAVEL da Casa no mês
 * (Fase 12, ROADMAP-P12-C5). É a FONTE ÚNICA do número VARIAVEL do hero em 3
 * blocos (12-02). NÃO filtrar getCasaCategorySpending (BLOCKER 2: aquela superfície
 * é da Fase 11 e precisa continuar listando TODAS as categorias — filtrar na
 * origem a quebraria silenciosamente). Espelha getCategorySpending (mesma janela
 * de mês, userId + empresaId null + SAIDA + status PAGO), acrescentando o filtro
 * `category: { is: { tipo: 'VARIAVEL' } }`. Escopado por userId (IDOR).
 */
export async function getVariavelCategorySpending(
  userId: string,
  month: string
): Promise<Array<{ categoryId: string; name: string; totalCents: number }>> {
  if (!monthRegex.test(month)) throw new Error('Formato de mês inválido')
  const [year, monthNum] = month.split('-').map(Number)
  const start = new Date(year, monthNum - 1, 1)
  const end = new Date(year, monthNum, 0, 23, 59, 59, 999)

  const grouped = await prisma.transaction.groupBy({
    by: ['categoryId'],
    where: {
      userId,
      empresaId: null, // Casa
      type: 'SAIDA',
      status: 'PAGO', // R-1: só o que foi pago
      category: { is: { tipo: 'VARIAVEL' } }, // Fase 12: só categorias Variável
      date: { gte: start, lte: end },
    },
    _sum: { amountCents: true },
  })

  if (grouped.length === 0) return []

  const categoryIds = grouped.map((g) => g.categoryId)
  const categories = await prisma.category.findMany({
    where: { id: { in: categoryIds } },
    select: { id: true, name: true },
  })

  const nameMap = new Map(categories.map((c) => [c.id, c.name]))

  return grouped
    .map((g) => ({
      categoryId: g.categoryId,
      name: nameMap.get(g.categoryId) ?? g.categoryId,
      totalCents: g._sum.amountCents ?? 0,
    }))
    .sort((a, b) => b.totalCents - a.totalCents)
}

/**
 * Σ PAGO das categorias tipo=CONTA da Casa no mês — a origem do `contasPagoCents`
 * que o 12-02 passa a partition3Blocos (em par com getVariavelCategorySpending).
 * Mesmo escopo/janela dos demais leitores R-1 (userId + empresaId null + SAIDA +
 * PAGO), filtrando `category: { is: { tipo: 'CONTA' } }`. Devolve um agregado
 * (centavos) — o bloco Contas também soma o em-aberto via partition3Blocos.
 * Escopado por userId (IDOR). NÃO toca getTotalSpent (que não filtra tipo).
 */
export async function getContaCategorySpending(
  userId: string,
  month: string
): Promise<number> {
  if (!monthRegex.test(month)) throw new Error('Formato de mês inválido')
  const [year, monthNum] = month.split('-').map(Number)
  const start = new Date(year, monthNum - 1, 1)
  const end = new Date(year, monthNum, 0, 23, 59, 59, 999)

  const result = await prisma.transaction.aggregate({
    _sum: { amountCents: true },
    where: {
      userId,
      empresaId: null, // Casa
      type: 'SAIDA',
      status: 'PAGO', // R-1: só o que foi pago
      category: { is: { tipo: 'CONTA' } }, // Fase 12: só categorias Conta
      date: { gte: start, lte: end },
    },
  })
  return result._sum.amountCents ?? 0
}

/**
 * Returns weekly spending buckets for CASA SAIDA transactions in a month.
 * Week buckets: blocos de 7 dias a partir do dia 1 (1-7 → Sem 1, 8-14 → Sem 2,
 * …), número de semanas DINÂMICO (4 ou 5 conforme o mês; última parcial).
 * Fase 12/261207-sb1: o semanal conta SÓ o gasto variável (category tipo=VARIAVEL).
 * Contas fixas (tipo=CONTA — aluguel/água/luz/parcelas) não entram no semanal; elas
 * aparecem no bloco Contas e no total do mês (hero "Já pago" / "Gasto até hoje").
 */
export async function getWeeklySpending(
  userId: string,
  month: string,
  empresaId: string | null = null
): Promise<Array<{ week: string; totalCents: number }>> {
  if (!monthRegex.test(month)) throw new Error('Formato de mês inválido')
  const [year, monthNum] = month.split('-').map(Number)
  const start = new Date(year, monthNum - 1, 1)
  const end = new Date(year, monthNum, 0, 23, 59, 59, 999)

  const transactions = await prisma.transaction.findMany({
    where: {
      userId,
      empresaId, // null = Casa; id = empresa ativa
      type: 'SAIDA',
      status: 'PAGO', // R-1: semanal conta só o que foi pago
      category: { is: { tipo: 'VARIAVEL' } }, // Fase 12: semanal só gasto variável (contas fixas tipo=CONTA não entram)
      date: { gte: start, lte: end },
    },
    select: { date: true, amountCents: true },
  })

  const buckets = Array.from({ length: weekCount(month) }, (_, i) => ({
    week: 'Sem ' + (i + 1),
    totalCents: 0,
  }))

  for (const tx of transactions) {
    const day = new Date(tx.date).getUTCDate()
    const index = weekIndexForDay(day)
    buckets[index].totalCents += tx.amountCents
  }

  return buckets
}

/**
 * Lê as linhas SAIDA EM_ABERTO da Casa (empresaId null) do mês — a parcela que o
 * hero "posso gastar ainda" desconta além do gasto real (R-1: EM_ABERTO só entra
 * aqui, nunca em getTotalSpent/getCategorySpending/getWeeklySpending). Devolve no
 * shape `EmAbertoLinha` que a função pura `computeComprometido` consome:
 * `isVariableAmount` vem da fixa vinculada (null → false). Sempre escopado por
 * userId (IDOR — T-10-05). Reusa a mesma janela de mês dos outros leitores.
 */
export async function getEmAbertoCasa(
  userId: string,
  month: string
): Promise<EmAbertoLinha[]> {
  if (!monthRegex.test(month)) throw new Error('Formato de mês inválido')
  const [year, monthNum] = month.split('-').map(Number)
  const start = new Date(year, monthNum - 1, 1)
  const end = new Date(year, monthNum, 0, 23, 59, 59, 999)

  const rows = await prisma.transaction.findMany({
    where: {
      userId,
      empresaId: null, // Casa: EM_ABERTO é Casa-SAIDA-only nesta fase
      type: 'SAIDA',
      status: 'EM_ABERTO',
      date: { gte: start, lte: end },
    },
    select: {
      amountCents: true,
      estimatedCents: true,
      fixedAccount: { select: { isVariableAmount: true } },
    },
  })

  return rows.map((r) => ({
    amountCents: r.amountCents,
    estimatedCents: r.estimatedCents,
    isVariableAmount: r.fixedAccount?.isVariableAmount ?? false,
  }))
}

/** Um lançamento Casa da categoria "Contas fixas" no mês (bloco + chips). */
export interface ContaFixaLancamentoMes {
  id: string
  descricao: string
  status: 'PAGO' | 'EM_ABERTO'
  amountCents: number
  estimatedCents: number | null
  dueDate: Date | null
  isVariableAmount: boolean
  /** Metadata de parcela da fixa vinculada (avulso → FIXA/null). Fase 13. */
  recorrencia: 'FIXA' | 'PARCELADA'
  totalParcelas: number | null
  parcelaInicioMonth: string | null
  local: string | null
}

/**
 * Lê TODOS os lançamentos Casa-SAIDA (empresaId null) do mês cuja CATEGORIA é do
 * tipo CONTA (Fase 14) — centrado em transação (UAT Fase 10): inclui tanto as
 * fixas geradas (fixedAccountId != null) quanto as digitadas à mão (fixedAccountId
 * null). Traz status/valor/vencimento + descrição (rótulo da linha) e o
 * isVariableAmount da fixa vinculada quando houver (avulso → false). Alimenta SÓ a
 * LISTA do bloco Contas (montarLinhasContasFixas); NÃO entra na matemática do hero
 * — o total "posso gastar" vem de computeComprometido + partition3Blocos, que leem
 * de getContaCategorySpending/getEmAbertoCasa, não deste leitor (14-PATTERNS Risk
 * Verdict). Escopado por userId (IDOR). Reusa a janela de mês. NOTA: não filtra por
 * status — traz PAGO e EM_ABERTO (o bloco mostra os dois).
 *
 * Fase 14: o match passou do nome exato "Contas fixas" para o TIPO da categoria
 * (CONTA), escopado a empresaId null (Casa) para não colidir com categorias de
 * empresa. Assim, fixas com categoria própria (ex.: "Despesas mãe", tipo CONTA)
 * aparecem na lista do bloco — antes sumiam porque o filtro era só pelo nome.
 */
export async function getContasFixasLancamentosMes(
  userId: string,
  month: string
): Promise<ContaFixaLancamentoMes[]> {
  if (!monthRegex.test(month)) throw new Error('Formato de mês inválido')
  const [year, monthNum] = month.split('-').map(Number)
  const start = new Date(year, monthNum - 1, 1)
  const end = new Date(year, monthNum, 0, 23, 59, 59, 999)

  const rows = await prisma.transaction.findMany({
    where: {
      userId,
      empresaId: null, // Casa
      type: 'SAIDA',
      category: { is: { tipo: 'CONTA', empresaId: null } }, // Fase 14: por tipo, não por nome
      date: { gte: start, lte: end },
    },
    select: {
      id: true,
      description: true,
      status: true,
      amountCents: true,
      estimatedCents: true,
      dueDate: true,
      fixedAccount: {
        select: {
          isVariableAmount: true,
          recorrencia: true,
          totalParcelas: true,
          parcelaInicioMonth: true,
          local: true,
        },
      },
    },
    orderBy: { dueDate: 'asc' },
  })

  return rows.map((r) => ({
    id: r.id,
    descricao: r.description,
    status: r.status,
    amountCents: r.amountCents,
    estimatedCents: r.estimatedCents,
    dueDate: r.dueDate,
    isVariableAmount: r.fixedAccount?.isVariableAmount ?? false,
    recorrencia: r.fixedAccount?.recorrencia ?? 'FIXA',
    totalParcelas: r.fixedAccount?.totalParcelas ?? null,
    parcelaInicioMonth: r.fixedAccount?.parcelaInicioMonth ?? null,
    local: r.fixedAccount?.local ?? null,
  }))
}
