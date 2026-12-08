// src/app/(authed)/relatorio/_lib/evolucao.ts
// Helpers PUROS do bloco 4 do Relatório (Fatia 33-01 / VISFID-05).
// TypeScript puro — SEM React, SEM Prisma, SEM 'use client' (maximamente testável
// no ambiente node; espelha consolidado/_lib/projecao.ts). É a FONTE ÚNICA, testada,
// da janela de meses e do rótulo "Mês/AA" pt-BR que o gráfico (33-02) e a página
// (33-03) vão consumir.
//
// Aritmética de mês via date-fns (addMonths/format sobre o frame local de parse) —
// NUNCA hand-roll de mês/ano (precedente projecao.ts/contas-fixas), para a virada de
// ano sair sempre correta.
import { addMonths, format, parse } from 'date-fns'
import { ptBR } from 'date-fns/locale'

// Mesmo monthRegex das funções validadas em visao-geral/_lib/service.ts — o
// mesAncora vem da query string (entrada não confiável) e é validado antes de
// virar janela de datas (T-33-02).
const monthRegex = /^\d{4}-(0[1-9]|1[0-2])$/

/**
 * Shape de um ponto da evolução mensal (bloco 4). Mora aqui (puro) para o
 * service.ts e o gráfico reusarem o mesmo tipo sem duplicar.
 */
export interface PontoEvolucao {
  month: string
  entradasCents: number
  despesasCents: number
}

/**
 * Lista cronológica dos últimos `nMeses` meses ATÉ `mesAncora` ('YYYY-MM'),
 * do mais antigo ao âncora (âncora por último — o eixo X lê da esquerda p/ direita).
 * Virada de ano via date-fns (addMonths), nunca aritmética manual.
 * `nMeses < 1` é tratado como 1 (clamp defensivo). Mês âncora inválido lança
 * `Error('Formato de mês inválido')` (mesma mensagem/validação do projeto).
 */
export function montarMesesAte(mesAncora: string, nMeses: number): string[] {
  if (!monthRegex.test(mesAncora)) throw new Error('Formato de mês inválido')
  const n = Math.max(1, Math.trunc(nMeses))
  // parse 'YYYY-MM' → primeiro dia do mês âncora (frame de tempo local).
  const base = parse(mesAncora, 'yyyy-MM', new Date())

  const meses: string[] = []
  for (let i = -(n - 1); i <= 0; i++) {
    meses.push(format(addMonths(base, i), 'yyyy-MM'))
  }
  return meses
}

/**
 * Rótulo "Mês/AA" pt-BR de um mês 'YYYY-MM' (ex.: 2026-12 → 'dez/26') — a forma
 * curta pedida pelo UI-SPEC do bloco 4. Normaliza removendo um eventual ponto final
 * da abreviação do mês (ex.: 'dez.') para ficar limpo.
 */
export function rotuloMesAno(month: string): string {
  if (!monthRegex.test(month)) throw new Error('Formato de mês inválido')
  const d = parse(month, 'yyyy-MM', new Date())
  return format(d, 'MMM/yy', { locale: ptBR }).replace('.', '')
}
