// src/app/(authed)/lancamentos/_lib/selo.ts
// Helper puro (sem JSX, sem React) do rótulo do selo de uma linha EM_ABERTO na
// lista de Lançamentos, por tipo: SAÍDA → "A pagar", ENTRADA → "A receber".
// Módulo TS puro para rodar no ambiente `node` do vitej (sem jsdom).
//
// Por que não reusar StatusPill: o StatusPill rotula por STATUS (Pago/Em aberto)
// e é usado pelo bloco Contas fixas; o design da lista pede rótulo por TIPO.
// Para não quebrar o bloco, a TransactionRow renderiza a pílula âmbar usando
// este texto por tipo (mesmo visual do EM_ABERTO).

export const SELO_A_PAGAR = 'A pagar'
export const SELO_A_RECEBER = 'A receber'

export function seloEmAberto(type: 'ENTRADA' | 'SAIDA'): string {
  return type === 'ENTRADA' ? SELO_A_RECEBER : SELO_A_PAGAR
}
