// src/app/(authed)/lancamentos/_lib/quick-add-reset.ts
// Lógica PURA do reset do lançamento rápido (Fase 18, Fatia 2).
// Extraída para um módulo testável (node env, sem DOM) porque a invariante
// crítica — "categoria NUNCA herdada entre lançamentos" (evita o bug do
// Organizze) — precisa de teste explícito e o repo não tem harness de React.
// O QuickAddSheet consome estas funções no "Salvar e criar outra"; assim o
// comportamento é garantido por código testado, não só por um comentário.

import type { TransactionFormInput } from './schema'

/**
 * Valores de REINÍCIO do formulário do lançamento rápido após "Salvar e criar
 * outra". Mantém a DATA e o TIPO do lançamento anterior (continuidade do fluxo)
 * e ZERA valor + descrição + categoria.
 *
 * INVARIANTE (regressão do Organizze): `categoryId` DEVE ser '' (vazio) — a
 * categoria nunca é herdada do lançamento anterior; será re-sugerida apenas
 * pela próxima descrição digitada. `empresaId` permanece null (Casa-only) e
 * `status` volta a 'PAGO' (o rápido nasce sempre pago).
 */
export function valoresReinicioRapido(
  atual: Pick<TransactionFormInput, 'date' | 'type'>
): TransactionFormInput {
  return {
    date: atual.date, // MANTÉM a data do lançamento anterior
    type: atual.type, // MANTÉM o tipo (SAÍDA/ENTRADA) do anterior
    description: '', // LIMPA a descrição
    amountCents: 0, // LIMPA o valor
    categoryId: '', // LIMPA a categoria — NUNCA herdada (invariante)
    empresaId: null, // Casa-only
    status: 'PAGO', // o rápido nasce sempre PAGO
    notes: '',
    dueDate: '',
  }
}

/**
 * Valores iniciais (abrir o sheet pela primeira vez): data = hoje, tipo = SAÍDA,
 * Casa (empresaId null), PAGO, demais campos vazios. `hoje` é injetável para
 * manter a função pura e testável sem depender do relógio.
 */
export function valoresIniciaisRapido(hoje: string): TransactionFormInput {
  return {
    date: hoje,
    type: 'SAIDA',
    description: '',
    amountCents: 0,
    categoryId: '',
    empresaId: null,
    status: 'PAGO',
    notes: '',
    dueDate: '',
  }
}
