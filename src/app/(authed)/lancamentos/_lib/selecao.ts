// src/app/(authed)/lancamentos/_lib/selecao.ts
// Funções PURAS da seleção em massa (Fase 19, Fatia 1). Sem React, sem Prisma,
// sem 'use client'/'use server' — rodam no ambiente node do vitest, igual a
// lista-visual.ts. A soma dos selecionados reusa a mesma convenção de sinal de
// calcularTotais (ENTRADA soma, SAIDA subtrai); os helpers de Set são imutáveis.

/**
 * Shape mínimo consumido pela soma. Definido localmente para não acoplar ao
 * Prisma — qualquer objeto com estes campos serve (mesmo padrão de LinhaLista).
 */
export interface LinhaSelecionavel {
  id: string
  type: 'ENTRADA' | 'SAIDA'
  amountCents: number
}

/** Sinal do valor por tipo: ENTRADA soma, SAIDA subtrai (mesma regra de calcularTotais). */
function sinal(t: Pick<LinhaSelecionavel, 'type' | 'amountCents'>): number {
  return t.type === 'ENTRADA' ? t.amountCents : -t.amountCents
}

/**
 * Soma (em centavos) apenas dos lançamentos cujo id está em `selecionados`,
 * com ENTRADA somando e SAIDA subtraindo. `selecionados` pode ser um Set ou um
 * array (normalizado para Set). Nenhum id selecionado → 0. Ids que não existem
 * na lista são ignorados. Pura: não muta a entrada.
 */
export function somaSelecionados(
  lista: readonly LinhaSelecionavel[],
  selecionados: Set<string> | readonly string[]
): number {
  const set = selecionados instanceof Set ? selecionados : new Set(selecionados)
  if (set.size === 0) return 0
  let total = 0
  for (const item of lista) {
    if (set.has(item.id)) total += sinal(item)
  }
  return total
}

/**
 * Devolve um NOVO Set com `id` adicionado se ausente ou removido se presente.
 * Imutável — não muta o Set recebido.
 */
export function toggleSelecionado(
  set: Set<string>,
  id: string
): Set<string> {
  const next = new Set(set)
  if (next.has(id)) {
    next.delete(id)
  } else {
    next.add(id)
  }
  return next
}

/**
 * "Selecionar/limpar todos": se todos os `idsVisiveis` já estão em `setAtual`
 * (e há ao menos um visível), devolve um Set vazio (desmarca todos); senão
 * devolve um Set com todos os `idsVisiveis` (marca todos). Imutável.
 */
export function selecionarTodos(
  idsVisiveis: readonly string[],
  setAtual: Set<string>
): Set<string> {
  if (
    idsVisiveis.length > 0 &&
    idsVisiveis.every((id) => setAtual.has(id))
  ) {
    return new Set<string>()
  }
  return new Set(idsVisiveis)
}
