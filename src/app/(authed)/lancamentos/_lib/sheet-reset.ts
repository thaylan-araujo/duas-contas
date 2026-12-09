// src/app/(authed)/lancamentos/_lib/sheet-reset.ts
// Lógica PURA do reinício do TransactionSheet após "Salvar e criar outra"
// (Fase 35, Fatia 2). Extraída para módulo testável (node env, sem DOM) pela
// mesma razão do quick-add-reset: a invariante crítica — "categoria E tags
// NUNCA herdadas entre lançamentos" (bug do Organizze) — precisa de teste
// explícito e o repo não tem harness de React.
//
// Diferença-chave vs `valoresReinicioRapido` (quick-add-reset.ts):
//  - o Sheet TEM tags → este reinício PRECISA zerar `tagIds: []`;
//  - `empresaId` é INJETÁVEL (preservado como passado, default null = Casa),
//    porque o Sheet roda no contexto ativo (Casa hoje; empresa no futuro).
// Por isso NÃO reusa nem modifica `valoresReinicioRapido` (contrato diferente).

import type { TransactionFormInput } from './schema'

/**
 * Valores de REINÍCIO do formulário do TransactionSheet após "Salvar e criar
 * outra". Mantém a DATA e o TIPO do lançamento anterior (continuidade do fluxo
 * de lançar vários seguidos) e ZERA o resto.
 *
 * INVARIANTES (regressão do Organizze):
 *  - `categoryId` DEVE ser '' — a categoria nunca é herdada do anterior.
 *  - `tagIds` DEVE ser [] — nenhuma tag é herdada do anterior.
 *
 * `empresaId` é preservado como passado (default null = Casa) e `status` volta
 * ao default 'PAGO' (um lançamento comum já aconteceu).
 */
export function valoresReinicioSheet(atual: {
  date: string
  type: 'ENTRADA' | 'SAIDA'
  empresaId?: string | null
}): TransactionFormInput {
  return {
    date: atual.date, // MANTÉM a data do lançamento anterior
    type: atual.type, // MANTÉM o tipo (SAÍDA/ENTRADA) do anterior
    description: '', // LIMPA a descrição
    amountCents: 0, // LIMPA o valor
    categoryId: '', // LIMPA a categoria — NUNCA herdada (invariante)
    empresaId: atual.empresaId ?? null, // preservado; default Casa
    status: 'PAGO', // volta ao default
    notes: '', // LIMPA a observação
    dueDate: '', // LIMPA o vencimento
    tagIds: [], // LIMPA as tags — NUNCA herdadas (invariante)
  }
}
