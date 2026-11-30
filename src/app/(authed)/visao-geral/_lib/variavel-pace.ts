// src/app/(authed)/visao-geral/_lib/variavel-pace.ts
// Função pura do "ritmo" (pace) de uma categoria VARIAVEL contra seu limite,
// usada pelo gráfico de barras do bloco 🛒 Variável (Fase 12, UI-SPEC §3).
// É SÓ PRESENTACIONAL — não altera "posso gastar" nem nenhum cálculo de R-1.
// Três faixas de cor: verde (tranquilo) / âmbar (perto do limite) / vermelho
// (estourou). Sem limite → "neutro" (mostra só o gasto). Nunca bloqueia nada.

/** Faixa de ritmo de uma categoria contra seu limite mensal. */
export type VariavelPace = 'sem-limite' | 'verde' | 'ambar' | 'vermelho'

/**
 * Limiar (inclusivo) em % do gasto/limite a partir do qual a barra fica âmbar
 * ("perto do limite"). Abaixo disso é verde; acima de 100% é vermelho.
 */
export const AMBAR_THRESHOLD_PCT = 80

/**
 * Classifica o ritmo de uma categoria VARIAVEL pelo gasto vs. limite (D-03).
 * - limite null → 'sem-limite' (categoria sem limite; UI mostra só o gasto).
 * - gasto > limite → 'vermelho' (estourou). Vale também para limite = 0 com
 *   gasto > 0 (qualquer gasto já estoura um limite zero).
 * - gasto / limite ≥ 80% → 'ambar' (perto do limite).
 * - caso contrário → 'verde' (tranquilo). Limite = 0 e gasto = 0 → 'verde'.
 */
export function classifyVariavelPace(
  gastoCents: number,
  limitCents: number | null
): VariavelPace {
  if (limitCents === null) return 'sem-limite'
  if (gastoCents > limitCents) return 'vermelho'
  if (limitCents === 0) return 'verde' // gasto = 0 e limite = 0 (não estourou)
  const pct = (gastoCents / limitCents) * 100
  if (pct >= AMBAR_THRESHOLD_PCT) return 'ambar'
  return 'verde'
}
