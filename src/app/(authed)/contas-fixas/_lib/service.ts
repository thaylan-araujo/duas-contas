// src/app/(authed)/contas-fixas/_lib/service.ts
// Pure TypeScript business logic — no 'use server'.
// Pure display calc (computeAnnualMonthly / computeGoalMonthly) carry the
// correction risk (FIXA-02 / META-01) and are unit-tested without Prisma.
import { differenceInCalendarMonths, parse } from 'date-fns'
import { GoalMovementTipo } from '@prisma/client'
import { prisma } from '@/lib/prisma'
import type {
  FixedAccountFormData,
  AnnualExpenseFormData,
  GoalFormData,
} from './schema'

// ---------------------------------------------------------------------------
// Pure display calculations (no Prisma) — D-05 / META-01, Pitfalls 1 & 3
// ---------------------------------------------------------------------------

/**
 * "Guardar por mês" de um gasto anual = valor no ano ÷ 12 (D-05, FIXA-02).
 * Display only — nunca vira meta. Math.round para resolver frações de centavo
 * (Pitfall 1). Ex.: 100000 (R$1.000,00/ano) → 8333 (R$83,33/mês).
 */
export function computeAnnualMonthly(yearlyCents: number): number {
  return Math.round(yearlyCents / 12)
}

/** Shape mínimo de uma meta para o cálculo "guardar por mês". */
export interface GoalMonthlyInput {
  targetCents: number
  savedCents: number
  deadline: string | null | undefined // 'YYYY-MM'
}

/**
 * "Guardar por mês" para chegar na meta = (meta − guardado) ÷ meses até o prazo
 * (D-06, META-01, spec §Cálculos).
 *
 * Guard de divisão por zero/negativa (Pitfall 3):
 * - deadline null/undefined → retorna null (não divide).
 * - prazo no passado OU igual ao mês atual (meses ≤ 0) → retorna null.
 * Caso contrário: Math.round((meta − guardado) / meses).
 *
 * Usa date-fns differenceInCalendarMonths (não hand-roll — 03-RESEARCH §Don't
 * Hand-Roll) para lidar corretamente com viradas de ano.
 */
export function computeGoalMonthly(
  goal: GoalMonthlyInput,
  now: Date = new Date()
): number | null {
  if (!goal.deadline) return null

  // parse 'YYYY-MM' para uma Date (primeiro dia do mês do prazo).
  const deadlineDate = parse(goal.deadline, 'yyyy-MM', new Date())
  const months = differenceInCalendarMonths(deadlineDate, now)

  if (months <= 0) return null

  return Math.round((goal.targetCents - goal.savedCents) / months)
}

/** Shape mínimo de uma meta para o cálculo da reserva total. */
export interface ReservaGoalInput {
  savedCents: number
  targetCents: number
}

/**
 * Reserva total (Fase 36): soma o guardado e a meta de todas as metas e calcula
 * o % geral. Espelha o idioma do pct de GoalCard: Math.min(100, Math.round(...))
 * e guarda a divisão por zero (metaCents === 0 → pct 0). Lista vazia → tudo 0.
 */
export function computeReservaTotal(goals: ReservaGoalInput[]): {
  guardadoCents: number
  metaCents: number
  pct: number
} {
  const guardadoCents = goals.reduce((sum, g) => sum + g.savedCents, 0)
  const metaCents = goals.reduce((sum, g) => sum + g.targetCents, 0)
  const pct =
    metaCents === 0 ? 0 : Math.min(100, Math.round((guardadoCents / metaCents) * 100))
  return { guardadoCents, metaCents, pct }
}

/**
 * Validação da retirada (Fase 36 / T-36-02): só pode retirar um valor positivo
 * e menor ou igual ao saldo cacheado — o saldo nunca fica negativo.
 */
export function podeRetirar(amountCents: number, savedCents: number): boolean {
  return amountCents > 0 && amountCents <= savedCents
}

// ---------------------------------------------------------------------------
// FixedAccount CRUD (FIXA-01) — ownership-guarded (IDOR: T-03-06)
// ---------------------------------------------------------------------------

export async function getFixedAccounts(userId: string) {
  return prisma.fixedAccount.findMany({
    where: { userId },
    orderBy: { dueDay: 'asc' },
  })
}

export async function createFixedAccountService(
  data: FixedAccountFormData & { userId: string }
) {
  return prisma.fixedAccount.create({ data })
}

export async function updateFixedAccountService(
  id: string,
  userId: string,
  data: FixedAccountFormData
) {
  const record = await prisma.fixedAccount.findFirst({ where: { id, userId } })
  if (!record) throw new Error('Conta fixa não encontrada.')
  return prisma.fixedAccount.update({ where: { id }, data })
}

export async function deleteFixedAccountService(id: string, userId: string) {
  const record = await prisma.fixedAccount.findFirst({ where: { id, userId } })
  if (!record) throw new Error('Conta fixa não encontrada.')
  return prisma.fixedAccount.delete({ where: { id } })
}

// ---------------------------------------------------------------------------
// AnnualExpense CRUD (FIXA-02) — ownership-guarded (IDOR: T-03-06)
// ---------------------------------------------------------------------------

export async function getAnnualExpenses(userId: string) {
  return prisma.annualExpense.findMany({
    where: { userId },
    orderBy: { dueMonth: 'asc' },
  })
}

export async function createAnnualExpenseService(
  data: AnnualExpenseFormData & { userId: string }
) {
  return prisma.annualExpense.create({ data })
}

export async function updateAnnualExpenseService(
  id: string,
  userId: string,
  data: AnnualExpenseFormData
) {
  const record = await prisma.annualExpense.findFirst({ where: { id, userId } })
  if (!record) throw new Error('Gasto anual não encontrado.')
  return prisma.annualExpense.update({ where: { id }, data })
}

export async function deleteAnnualExpenseService(id: string, userId: string) {
  const record = await prisma.annualExpense.findFirst({ where: { id, userId } })
  if (!record) throw new Error('Gasto anual não encontrado.')
  return prisma.annualExpense.delete({ where: { id } })
}

// ---------------------------------------------------------------------------
// Goal CRUD + seed (META-01 / META-02) — ownership-guarded (IDOR: T-03-06)
// ---------------------------------------------------------------------------

/**
 * Metas semeadas no primeiro acesso (D-06 / META-02): APENAS por nome.
 * alvo/guardado zerados, prazo nulo para o usuário preencher.
 */
export const SEED_GOAL_NAMES = [
  'Reserva de emergência',
  'Caixinha do carro',
] as const

/**
 * Retorna as metas do usuário; se não houver nenhuma, semeia as duas metas
 * padrão (por nome somente) dentro de uma transação — idempotente, no mesmo
 * espírito de getOrCreateMonthlyBudget (visao-geral/service.ts).
 */
export async function getOrSeedGoals(userId: string) {
  // include.movements herda o escopo `where: { userId }` (sem N+1; IDOR seguro).
  // Movimentos ordenados do mais recente ao mais antigo (mesmo idioma de
  // getGoalMovements) para o card mostrar o "último" de relance.
  const include = {
    movements: {
      orderBy: [{ date: 'desc' as const }, { createdAt: 'desc' as const }],
    },
  }

  const existing = await prisma.goal.findMany({
    where: { userId },
    orderBy: { createdAt: 'asc' },
    include,
  })
  if (existing.length > 0) return existing

  // Semeia as duas metas padrão e re-consulta com o MESMO include, garantindo
  // shape idêntico ao ramo existente (metas recém-criadas → movements: []).
  await prisma.$transaction(
    SEED_GOAL_NAMES.map((name) =>
      prisma.goal.create({
        data: { userId, name, targetCents: 0, savedCents: 0, deadline: null },
      })
    )
  )

  return prisma.goal.findMany({
    where: { userId },
    orderBy: { createdAt: 'asc' },
    include,
  })
}

export async function createGoalService(
  data: GoalFormData & { userId: string }
) {
  const { deadline, ...rest } = data
  return prisma.goal.create({
    data: { ...rest, deadline: deadline ?? null },
  })
}

export async function updateGoalService(
  id: string,
  userId: string,
  data: GoalFormData
) {
  const record = await prisma.goal.findFirst({ where: { id, userId } })
  if (!record) throw new Error('Meta não encontrada.')
  const { deadline, ...rest } = data
  return prisma.goal.update({
    where: { id },
    data: { ...rest, deadline: deadline ?? null },
  })
}

export async function deleteGoalService(id: string, userId: string) {
  const record = await prisma.goal.findFirst({ where: { id, userId } })
  if (!record) throw new Error('Meta não encontrada.')
  return prisma.goal.delete({ where: { id } })
}

// ---------------------------------------------------------------------------
// GoalMovement — aporte/retirada (Fase 36, META-01) — ownership-guarded (IDOR)
// ---------------------------------------------------------------------------
// savedCents é o saldo cacheado da meta: movimento + saldo são atualizados
// atomicamente numa única prisma.$transaction (T-36-03). Aportes/retiradas NÃO
// criam nenhum Transaction nem afetam o "posso gastar".

/** Converte 'yyyy-MM-dd' para Date de forma determinística (sem drift de fuso). */
function parseMovementDate(date: string): Date {
  return parse(date, 'yyyy-MM-dd', new Date())
}

interface GoalMovementServiceInput {
  goalId: string
  userId: string
  amountCents: number
  date: string // 'yyyy-MM-dd'
  note?: string
}

/**
 * Lista os movimentos da meta, do mais recente ao mais antigo. Confirma posse
 * por {id, userId} (T-36-01) — meta de outro usuário lança 'Meta não encontrada.'
 */
export async function getGoalMovements(goalId: string, userId: string) {
  const record = await prisma.goal.findFirst({ where: { id: goalId, userId } })
  if (!record) throw new Error('Meta não encontrada.')
  return prisma.goalMovement.findMany({
    where: { goalId, userId },
    orderBy: [{ date: 'desc' }, { createdAt: 'desc' }],
  })
}

/**
 * Aporte: cria um GoalMovement APORTE e soma amountCents em Goal.savedCents numa
 * única transação. userId vem SEMPRE da sessão (nunca do input) + guard de posse.
 */
export async function aportarMeta({
  goalId,
  userId,
  amountCents,
  date,
  note,
}: GoalMovementServiceInput) {
  const record = await prisma.goal.findFirst({ where: { id: goalId, userId } })
  if (!record) throw new Error('Meta não encontrada.')

  return prisma.$transaction([
    prisma.goalMovement.create({
      data: {
        goalId,
        userId,
        tipo: GoalMovementTipo.APORTE,
        amountCents,
        date: parseMovementDate(date),
        note: note || null,
      },
    }),
    prisma.goal.update({
      where: { id: goalId },
      data: { savedCents: { increment: amountCents } },
    }),
  ])
}

/**
 * Retirada: valida amountCents ≤ savedCents via podeRetirar (saldo nunca
 * negativa — T-36-02); se falhar, lança 'Valor maior que o saldo da meta.'.
 * Em sucesso, cria um GoalMovement RETIRADA e subtrai de savedCents numa única
 * transação. userId SEMPRE da sessão + guard de posse.
 */
export async function retirarMeta({
  goalId,
  userId,
  amountCents,
  date,
  note,
}: GoalMovementServiceInput) {
  const record = await prisma.goal.findFirst({ where: { id: goalId, userId } })
  if (!record) throw new Error('Meta não encontrada.')

  if (!podeRetirar(amountCents, record.savedCents)) {
    throw new Error('Valor maior que o saldo da meta.')
  }

  return prisma.$transaction([
    prisma.goalMovement.create({
      data: {
        goalId,
        userId,
        tipo: GoalMovementTipo.RETIRADA,
        amountCents,
        date: parseMovementDate(date),
        note: note || null,
      },
    }),
    prisma.goal.update({
      where: { id: goalId },
      data: { savedCents: { decrement: amountCents } },
    }),
  ])
}
