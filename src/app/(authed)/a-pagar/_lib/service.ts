// src/app/(authed)/a-pagar/_lib/service.ts
// Leitor Prisma da tela "A pagar" (Casa). Quick 261209-j5u. SEM 'use server'.
//
// getFaltaPagarCasa lê TODAS as saídas EM_ABERTO da Casa (empresaId null) do mês —
// ESPELHA a janela de mês e o escopo exato de getEmAbertoCasa
// (visao-geral/_lib/service.ts): mesmo monthRegex, mesmo start/end, SEMPRE
// escopado por userId (IDOR — T-j5u-01). Diferente de getContasFixasLancamentosMes:
// NÃO filtra por categoria/tipo — "falta pagar" é toda saída EM_ABERTO da Casa no mês.
import { prisma } from '@/lib/prisma'
import type { LinhaAPagar } from './a-pagar'

const monthRegex = /^\d{4}-(0[1-9]|1[0-2])$/

/**
 * Lê as linhas SAIDA EM_ABERTO da Casa (empresaId null) do mês, no shape
 * `LinhaAPagar` que a tela e a função pura somaFaltaPagar consomem.
 * `isVariableAmount` vem da fixa vinculada (null → false). Escopado por userId.
 */
export async function getFaltaPagarCasa(
  userId: string,
  month: string
): Promise<LinhaAPagar[]> {
  if (!monthRegex.test(month)) throw new Error('Formato de mês inválido')
  const [year, monthNum] = month.split('-').map(Number)
  const start = new Date(year, monthNum - 1, 1)
  const end = new Date(year, monthNum, 0, 23, 59, 59, 999)

  const rows = await prisma.transaction.findMany({
    where: {
      userId,
      empresaId: null, // Casa
      type: 'SAIDA',
      status: 'EM_ABERTO',
      date: { gte: start, lte: end },
    },
    select: {
      id: true,
      description: true,
      status: true,
      amountCents: true,
      estimatedCents: true,
      dueDate: true,
      fixedAccount: { select: { isVariableAmount: true } },
    },
  })

  return rows.map((r) => ({
    id: r.id,
    descricao: r.description,
    dueDate: r.dueDate,
    amountCents: r.amountCents,
    estimatedCents: r.estimatedCents,
    isVariableAmount: r.fixedAccount?.isVariableAmount ?? false,
    status: r.status,
  }))
}
