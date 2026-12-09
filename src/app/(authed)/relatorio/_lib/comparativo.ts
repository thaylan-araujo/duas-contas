// src/app/(authed)/relatorio/_lib/comparativo.ts
// Comparação PURA "mês atual × mês anterior" (quick 261209-mjo).
// TypeScript puro — SEM React, SEM Prisma, SEM 'use client' (espelha evolucao.ts).
// É a FONTE ÚNICA, testada, da variação (delta/%/direção) e da COR SEMÂNTICA que o
// card do Relatório consome. A cor reflete o SIGNIFICADO (bom/ruim/neutro), não a
// direção crua: gastar menos é BOM mesmo que o número "caiu". Não formata moeda
// aqui — quem formata é o card (formatBRL).

/** Direção crua do delta (o sinal do número), independente de ser bom ou ruim. */
export type Direcao = 'subiu' | 'caiu' | 'igual'

/** Resultado da comparação de um valor atual contra o mês anterior. */
export interface Comparacao {
  /** atual - anterior, em centavos inteiros (positivo = subiu). */
  deltaCents: number
  /**
   * Variação percentual (delta/anterior*100), arredondada a 1 casa.
   * `null` quando o anterior é 0 — guarda contra divisão por zero: o UI mostra
   * "sem dados do mês anterior" em vez de Infinity/NaN.
   */
  pct: number | null
  direcao: Direcao
}

/** Tipo de métrica — define o que é BOM/RUIM em corVariacao. */
export type TipoMetrica = 'receita' | 'despesa' | 'saldo'

/**
 * Compara o valor ATUAL (centavos) contra o ANTERIOR (centavos).
 * delta = atual - anterior; direcao pelo sinal do delta; pct = delta/anterior*100
 * arredondado a 1 casa — anterior === 0 → pct null (sem divisão por zero).
 */
export function compararValores(
  atualCents: number,
  anteriorCents: number
): Comparacao {
  const deltaCents = atualCents - anteriorCents

  const direcao: Direcao =
    deltaCents > 0 ? 'subiu' : deltaCents < 0 ? 'caiu' : 'igual'

  const pct =
    anteriorCents === 0
      ? null
      : Math.round((deltaCents / anteriorCents) * 100 * 10) / 10

  return { deltaCents, pct, direcao }
}

/**
 * Mapeia o delta para o SIGNIFICADO (bom/ruim/neutro) conforme o tipo de métrica:
 * - despesa: delta < 0 (gastou menos) → 'bom'; delta > 0 → 'ruim'; 0 → 'neutro'
 * - receita: delta > 0 (recebeu mais) → 'bom'; delta < 0 → 'ruim'; 0 → 'neutro'
 * - saldo:   delta > 0 (saldo maior)  → 'bom'; delta < 0 → 'ruim'; 0 → 'neutro'
 * A cor NUNCA é o único canal no UI — sempre acompanha seta + texto.
 */
export function corVariacao(
  tipo: TipoMetrica,
  deltaCents: number
): 'bom' | 'ruim' | 'neutro' {
  if (deltaCents === 0) return 'neutro'

  if (tipo === 'despesa') {
    return deltaCents < 0 ? 'bom' : 'ruim'
  }
  // receita e saldo: subir é bom, cair é ruim.
  return deltaCents > 0 ? 'bom' : 'ruim'
}
