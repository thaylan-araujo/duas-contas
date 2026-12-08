// src/app/(authed)/lancamentos/_lib/categoria-provavel.ts
// Memória por estabelecimento SEM IA (Fase 18, Fatia 1).
// Só contagem de frequência sobre o histórico: dado o texto digitado e um mapa
// (descrição normalizada → categoria mais usada), devolve a categoria provável.
// Função PURA — sem 'use client'/'use server', sem Prisma, sem schema, sem
// dependência de locale/timezone/DOM. Espelha o estilo de lista-visual.ts.

/**
 * Shape mínimo consumido por este módulo. Definido localmente para não acoplar
 * ao Prisma — qualquer objeto com estes campos serve (ex.: o retorno de
 * getHistoricoCategoriasCasa em loader.ts, que é { description, categoryId }[]).
 */
export interface LancamentoHistorico {
  description: string
  categoryId: string
}

/**
 * Histórico compacto: descrição normalizada → categoryId mais frequente para
 * aquela chave. É o resultado de construirHistoricoCategoria, consumido por
 * categoriaProvavel no cliente.
 */
export type HistoricoCategoria = Map<string, string>

/**
 * Chave de agrupamento: trim + lowercase + colapso dos espaços internos.
 * Duas descrições que só diferem em caixa/espaçamento caem na mesma chave.
 */
export function normalizarDescricao(desc: string): string {
  return desc.trim().toLowerCase().replace(/\s+/g, ' ')
}

/**
 * Monta o histórico (descrição normalizada → categoria mais frequente) a partir
 * dos lançamentos. Para cada chave, a categoria com MAIOR contagem vence.
 *
 * Regra de desempate (determinística): vence o PRIMEIRO categoryId a atingir a
 * contagem máxima na ordem de iteração da lista. Como só trocamos o vencedor
 * quando a nova contagem é ESTRITAMENTE maior (>), um empate preserva quem
 * chegou primeiro à liderança.
 *
 * Pura: não muta a lista de entrada.
 */
export function construirHistoricoCategoria(
  lancamentos: readonly LancamentoHistorico[]
): HistoricoCategoria {
  // chave normalizada → (categoryId → contagem)
  const contagens = new Map<string, Map<string, number>>()
  // chave normalizada → { categoryId vencedor, contagem do vencedor }
  const vencedor = new Map<string, { categoryId: string; count: number }>()

  for (const l of lancamentos) {
    const chave = normalizarDescricao(l.description)
    let porCategoria = contagens.get(chave)
    if (!porCategoria) {
      porCategoria = new Map<string, number>()
      contagens.set(chave, porCategoria)
    }
    const novoCount = (porCategoria.get(l.categoryId) ?? 0) + 1
    porCategoria.set(l.categoryId, novoCount)

    const atual = vencedor.get(chave)
    // Só assume a liderança quando ESTRITAMENTE maior → empate mantém o 1º.
    if (!atual || novoCount > atual.count) {
      vencedor.set(chave, { categoryId: l.categoryId, count: novoCount })
    }
  }

  const historico: HistoricoCategoria = new Map()
  for (const [chave, { categoryId }] of vencedor) {
    historico.set(chave, categoryId)
  }
  return historico
}

/**
 * Devolve o categoryId provável para a descrição digitada, ou null quando não
 * há match. Match por igualdade da chave NORMALIZADA (normaliza a entrada antes
 * de buscar). Descrição vazia/só espaços → null.
 */
export function categoriaProvavel(
  descricao: string,
  historico: HistoricoCategoria
): string | null {
  const chave = normalizarDescricao(descricao)
  if (chave === '') return null
  return historico.get(chave) ?? null
}
