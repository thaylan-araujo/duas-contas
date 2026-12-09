// src/app/(authed)/calendario/_lib/loader.ts
// Loader da tela "Calendário" (Casa). Quick 261209-nvq. Orquestra o leitor Prisma
// e entrega a lista crua de vencimentos — NÃO agrupa aqui.
//
// Por que o agrupamento não acontece no loader: a classificação "vencido" depende
// do "hoje" do RELÓGIO (regra de fuso). O server renderiza no horário do servidor,
// que pode divergir do fuso do usuário; por isso o agrupamento (agruparVencimentos-
// PorDia) roda no CLIENTE (CalendarioMes) com `new Date()` do navegador. O loader
// só entrega a lista; a grade + agrupamento são montados no cliente.
import { getVencimentosDoMes } from './service'
import type { LinhaAPagar } from '@/app/(authed)/a-pagar/_lib/a-pagar'

export interface CalendarioData {
  /** Vencimentos (SAIDA Casa) do mês, ambos status, crus (agrupados no cliente). */
  vencimentos: LinhaAPagar[]
}

export async function loadCalendarioData(
  userId: string,
  month: string
): Promise<CalendarioData> {
  const vencimentos = await getVencimentosDoMes(userId, month)
  return { vencimentos }
}
