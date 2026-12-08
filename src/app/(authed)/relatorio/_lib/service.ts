// src/app/(authed)/relatorio/_lib/service.ts
// Camada de dados do Relatório mensal (Fatia 33-01 / VISFID-05).
//
// `getEvolucaoMensal` é a ÚNICA consulta nova do Relatório. NÃO reimplementa o
// `where` nem toca o schema: reusa getTotalEntradas/getTotalSpent de visao-geral
// (lógica já validada e testada), espelhando EXATAMENTE a janela de mês e os
// filtros — Casa (empresaId null), receita = ENTRADA (sem filtro de status),
// despesa = SAIDA + status PAGO. Sempre escopada por userId (IDOR — T-33-01;
// essas funções já filtram userId no where).
import {
  getTotalEntradas,
  getTotalSpent,
} from '@/app/(authed)/visao-geral/_lib/service'
import { montarMesesAte, type PontoEvolucao } from './evolucao'

/**
 * Evolução mensal da Casa dos últimos `nMeses` meses ATÉ `mesAncora`, em ordem
 * cronológica (mais antigo → âncora por último, para o eixo X ler da esquerda p/
 * direita). Devolve `{ month, entradasCents, despesasCents }[]`.
 *
 * - `mesAncora` default = mês atual ('YYYY-MM'); a página (33-03) passa o `month`
 *   da query string explicitamente.
 * - A janela de meses vem de `montarMesesAte` (helper puro testado; valida o mês
 *   e trata a virada de ano via date-fns).
 * - Casa-only: NÃO passa empresaId (default null em getTotalEntradas/getTotalSpent).
 * - Escopo por userId é garantido pelas funções reusadas.
 * - Promise.all sobre os meses para não serializar as chamadas.
 */
export async function getEvolucaoMensal(
  userId: string,
  nMeses = 6,
  mesAncora?: string
): Promise<PontoEvolucao[]> {
  const ancora = mesAncora ?? new Date().toISOString().slice(0, 7)
  const meses = montarMesesAte(ancora, nMeses)

  return Promise.all(
    meses.map(async (month) => {
      const [entradasCents, despesasCents] = await Promise.all([
        getTotalEntradas(userId, month), // Casa (empresaId null) + ENTRADA
        getTotalSpent(userId, month), // Casa + SAIDA + status PAGO
      ])
      return { month, entradasCents, despesasCents }
    })
  )
}
