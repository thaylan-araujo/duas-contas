// src/app/(authed)/lancamentos/_lib/parcela-navegador.ts
// Derivação PURA do navegador de parcelas do drawer de detalhes (Fase 19, Fatia 3
// / USO-05). Camada FINA de composição sobre os puros já testados da Fase 13
// (parcelaNumero/mesFinal/formatarMesAno em geracao-mensal) — NÃO reimplementa
// aritmética de mês (differenceInCalendarMonths/addMonths vivem lá).
//
// TS puro (sem React/Prisma) para rodar no ambiente `node` do vitest.
import {
  parcelaNumero,
  mesFinal,
  formatarMesAno,
} from '@/app/(authed)/visao-geral/_lib/geracao-mensal'

/** Campos escalares da conta fixa necessários para derivar a parcela. */
export interface FixaParcela {
  recorrencia: string
  totalParcelas: number | null
  parcelaInicioMonth: string | null
}

/**
 * Bloco do navegador de parcelas quando a linha é uma parcela válida; `null`
 * quando NÃO deve aparecer (FIXA, sem fixa, campos ausentes ou fora da faixa).
 */
export type NavegadorParcela = {
  numero: number
  total: number
  faltam: number
  mesFinalLabel: string
} | null

/**
 * Dado os campos da fixa + o 'YYYY-MM' do mês da linha, devolve o navegador de
 * parcelas OU null. Regra (espelha a STOP CONDITION de decidirLinhaDoMes):
 *  - recorrencia !== 'PARCELADA' → null (FIXA ou sem fixa).
 *  - totalParcelas/parcelaInicioMonth ausentes → null.
 *  - numero = parcelaNumero(inicio, mes) fora de [1..total] → null.
 *  - dentro da faixa → { numero, total, faltam: total-numero,
 *    mesFinalLabel: formatarMesAno(mesFinal(inicio, total)) }.
 */
export function derivarParcela(
  fixa: FixaParcela | null | undefined,
  mesDaLinhaYYYYMM: string
): NavegadorParcela {
  if (!fixa || fixa.recorrencia !== 'PARCELADA') return null

  const { totalParcelas, parcelaInicioMonth } = fixa
  if (totalParcelas == null || parcelaInicioMonth == null) return null

  const numero = parcelaNumero(parcelaInicioMonth, mesDaLinhaYYYYMM)
  if (numero < 1 || numero > totalParcelas) return null

  return {
    numero,
    total: totalParcelas,
    faltam: totalParcelas - numero,
    mesFinalLabel: formatarMesAno(mesFinal(parcelaInicioMonth, totalParcelas)),
  }
}
