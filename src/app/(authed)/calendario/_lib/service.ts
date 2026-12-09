// src/app/(authed)/calendario/_lib/service.ts
// Leitor Prisma da tela "Calendário" (Casa). Quick 261209-nvq. SEM 'use server'.
//
// getVencimentosDoMes lê as SAIDAS da Casa (empresaId null) cujo VENCIMENTO
// (dueDate) cai no mês — espelhando o estilo e o escopo anti-IDOR de
// getFaltaPagarCasa (a-pagar/_lib/service.ts): mesmo monthRegex, SEMPRE escopado
// por userId (T-nvq-01), Casa + type 'SAIDA'. Diferenças de escopo:
//   - traz AMBOS os status (EM_ABERTO e PAGO) — a grade pinta por status;
//   - filtra pela coluna `dueDate` (não `date`), em JANELA UTC.
// Por que UTC (e não a janela local de getFaltaPagarCasa): dueDate é @db.Date e o
// Prisma devolve MEIA-NOITE UTC (regra "datas @db.Date em UTC"). Usar a janela
// local `new Date(year, ...)` recortaria o mês errado em fusos negativos (Brasil
// UTC-3) — o vencimento 2026-12-01T00:00Z cairia fora de um start local de dez.
import { prisma } from '@/lib/prisma'
import type { LinhaAPagar } from '@/app/(authed)/a-pagar/_lib/a-pagar'

const monthRegex = /^\d{4}-(0[1-9]|1[0-2])$/

/**
 * Lê as linhas SAIDA da Casa (empresaId null) com `dueDate` no mês `month`
 * ('YYYY-MM'), AMBOS os status, no shape `LinhaAPagar` (reusado — o shape bate:
 * id, descricao, dueDate, amountCents, estimatedCents, isVariableAmount, status).
 * Janela UTC sobre dueDate (Date.UTC) + `not: null` (só contas com vencimento).
 * `isVariableAmount` vem da fixa vinculada (null → false). Escopado por userId.
 */
export async function getVencimentosDoMes(
  userId: string,
  month: string
): Promise<LinhaAPagar[]> {
  if (!monthRegex.test(month)) throw new Error('Formato de mês inválido')
  const [year, monthNum] = month.split('-').map(Number)
  // Janela em UTC: dueDate é @db.Date (meia-noite UTC). Date.UTC(year, mês, 0)
  // resolve o último dia do mês nativamente (fevereiro/bissexto/30-31 dias).
  const start = new Date(Date.UTC(year, monthNum - 1, 1))
  const end = new Date(Date.UTC(year, monthNum, 0, 23, 59, 59, 999))

  const rows = await prisma.transaction.findMany({
    where: {
      userId,
      empresaId: null, // Casa
      type: 'SAIDA',
      dueDate: { gte: start, lte: end, not: null },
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
