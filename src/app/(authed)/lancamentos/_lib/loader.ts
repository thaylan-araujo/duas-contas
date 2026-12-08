// src/app/(authed)/lancamentos/_lib/loader.ts
// Server-side data loading utilities — no 'use server' (called from Server Components directly)
import { prisma } from '@/lib/prisma'

/**
 * Loads transactions for a user filtered by month and optionally by empresa.
 * month: "YYYY-MM" string from URL search params.
 * empresaId: string (empresa) | null (Casa) | undefined (all) — if undefined,
 * returns every context; null filters the Casa (empresaId IS NULL).
 */
const monthRegex = /^\d{4}-(0[1-9]|1[0-2])$/

export async function getTransactions(
  userId: string,
  month: string,
  empresaId?: string | null
) {
  if (!monthRegex.test(month)) {
    throw new Error('Formato de mês inválido')
  }
  const [year, monthNum] = month.split('-').map(Number)
  const start = new Date(year, monthNum - 1, 1)
  const end = new Date(year, monthNum, 0, 23, 59, 59, 999)

  return prisma.transaction.findMany({
    where: {
      userId,
      date: { gte: start, lte: end },
      ...(empresaId !== undefined ? { empresaId } : {}),
    },
    include: {
      category: true,
      // Fase 34: as tags de cada lançamento alimentam os chips (34-02) e o
      // filtro (34-03). Include leve (M2M) — não mexe no where/orderBy/mês.
      tags: true,
      // Select LEVE da fixa: isVariableAmount (a definir) + os 3 escalares de
      // parcela (Fase 19, Fatia 3) para o navegador do drawer. Sem include
      // pesado, sem schema novo — o where/orderBy/intervalo de mês ficam iguais.
      fixedAccount: {
        select: {
          isVariableAmount: true,
          recorrencia: true,
          totalParcelas: true,
          parcelaInicioMonth: true,
        },
      },
    },
    orderBy: { date: 'desc' },
  })
}

/**
 * Leitura LEVE do histórico de categorias da Casa para a memória por
 * estabelecimento (Fase 18, Fatia 1) — sem schema novo, só leitura.
 *
 * Lê os lançamentos recentes da CASA (empresaId: null) dos últimos `mesesAtras`
 * meses e devolve SÓ os campos necessários ({ description, categoryId }) via
 * `select` — nada de include pesado. Ordenado por data decrescente (recência).
 *
 * O retorno é consumido por `construirHistoricoCategoria` (categoria-provavel.ts)
 * NO CLIENTE — este loader não importa aquele módulo, preservando a separação
 * server/pure. A janela default (6 meses) é ajustável via parâmetro.
 */
export async function getHistoricoCategoriasCasa(
  userId: string,
  mesesAtras = 6
): Promise<{ description: string; categoryId: string }[]> {
  const desde = new Date()
  desde.setMonth(desde.getMonth() - mesesAtras)

  return prisma.transaction.findMany({
    where: {
      userId,
      empresaId: null, // Casa
      date: { gte: desde },
    },
    select: {
      description: true,
      categoryId: true,
    },
    orderBy: { date: 'desc' },
  })
}

/**
 * Returns all categories for the given user, ordered by name.
 * Used by page.tsx to pass to TransactionSheet.
 */
export async function getCategories(userId: string) {
  return prisma.category.findMany({
    where: { userId },
    orderBy: { name: 'asc' },
  })
}

/**
 * Returns all tags for the given user, ordered by name (Fase 34 / TAGS-01).
 * Usado por page.tsx para alimentar o modal de tags (34-02) e o filtro (34-03).
 * Escopado por userId (IDOR) — mesmo padrão de getCategories.
 */
export async function getTags(userId: string) {
  return prisma.tag.findMany({
    where: { userId },
    orderBy: { name: 'asc' },
  })
}
