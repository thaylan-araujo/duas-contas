// src/app/(authed)/contas-fixas/_lib/loader.ts
// Plain module (no 'use server') — orchestrates the parallel data fetches
// for the /contas-fixas Server Component page.
import { prisma } from '@/lib/prisma'
import {
  getFixedAccounts,
  getAnnualExpenses,
  getOrSeedGoals,
} from './service'

/** Categoria da Casa oferecida no seletor do FixedAccountSheet (14-02). */
export interface CasaCategory {
  id: string
  name: string
}

/**
 * Fetches fixed accounts, annual expenses, (seeded) goals, and the Casa
 * categories in parallel. getOrSeedGoals seeds the two default goals on first
 * access (META-02). As categorias são escopadas à Casa (empresaId null) — padrão
 * de getCategories em lancamentos/_lib/service.ts, mas filtrado por Casa.
 */
export async function loadContasFixasData(userId: string) {
  const [fixedAccounts, annualExpenses, goals, categories] = await Promise.all([
    getFixedAccounts(userId),
    getAnnualExpenses(userId),
    getOrSeedGoals(userId),
    prisma.category.findMany({
      where: { userId, empresaId: null },
      orderBy: { name: 'asc' },
      select: { id: true, name: true },
    }),
  ])

  return { fixedAccounts, annualExpenses, goals, categories }
}
