// src/app/(authed)/a-pagar/_lib/loader.ts
// Loader da tela "A pagar" (Casa). Quick 261209-j5u. Orquestra os leitores Prisma
// + a matemática pura — não duplica nenhuma regra.
//
// "Já paguei" REUSA getTotalSpent (visao-geral/_lib/service) — Casa, SAIDA, PAGO,
// mês. "Falta pagar" = somaFaltaPagar sobre as saídas EM_ABERTO da Casa do mês
// (getFaltaPagarCasa), com a lista já ordenada por vencimento (ordenarPorVencimento).
import { getTotalSpent } from '@/app/(authed)/visao-geral/_lib/service'
import { getFaltaPagarCasa } from './service'
import { somaFaltaPagar, ordenarPorVencimento, type LinhaAPagar } from './a-pagar'

export interface APagarData {
  /** Σ SAIDA PAGO da Casa no mês (número grande "Já paguei"). */
  jaPagueiCents: number
  /** Σ EM_ABERTO (estimativa nas "a definir") — número grande "Falta pagar". */
  faltaPagarCents: number
  /** Linhas EM_ABERTO da Casa do mês, ordenadas por vencimento (null por último). */
  linhas: LinhaAPagar[]
}

export async function loadAPagarData(
  userId: string,
  month: string
): Promise<APagarData> {
  const [jaPagueiCents, linhasBrutas] = await Promise.all([
    getTotalSpent(userId, month, null), // Casa (empresaId null)
    getFaltaPagarCasa(userId, month),
  ])

  const faltaPagarCents = somaFaltaPagar(linhasBrutas)
  const linhas = ordenarPorVencimento(linhasBrutas)

  return { jaPagueiCents, faltaPagarCents, linhas }
}
