/**
 * Faixa de semana compartilhada da Casa (fonte única — PLAN-04).
 *
 * Regra das semanas (spec §Cálculos — atualizado 261209-dzm):
 *   Blocos de EXATAMENTE 7 dias a partir do dia 1; a última semana é parcial
 *   (1–6 dias). O número de semanas é DINÂMICO conforme o tamanho do mês:
 *     semana 1 = dias 1–7
 *     semana 2 = dias 8–14
 *     semana 3 = dias 15–21
 *     semana 4 = dias 22–28
 *     semana 5 = dias 29 até o fim (só em meses de 29/30/31 dias — parcial)
 *   Ex.: dezembro (31d) → 5 semanas; fevereiro não bissexto (28d) → 4 semanas.
 *
 * Esta lógica era inline em `getWeeklySpending` (visao-geral/_lib/service.ts).
 * Extraída aqui para que o gráfico semanal do dashboard e os cartões semanais
 * do planejamento concordem sobre em qual semana uma transação cai — não
 * duplicar as faixas (anti-pattern).
 */

/**
 * Índice de semana (0..N) para um dia do mês (1..31). Blocos de 7 dias a partir
 * do dia 1: 1–7→0, 8–14→1, 15–21→2, 22–28→3, 29–31→4.
 */
export function weekIndexForDay(day: number): number {
  return Math.ceil(day / 7) - 1
}

/**
 * Quantidade de semanas no mês `month` ('YYYY-MM'). Blocos de 7 dias a partir
 * do dia 1, com a última parcial: 28→4; 29/30/31→5. `new Date(y, m, 0)` resolve
 * o último dia nativamente (fevereiro/bissexto/30-31 dias).
 */
export function weekCount(month: string): number {
  const [year, monthNum] = month.split('-').map(Number)
  const lastDay = new Date(year, monthNum, 0).getDate()
  return Math.ceil(lastDay / 7)
}

/**
 * Intervalo de datas [start, end] da semana `weekIndex` no mês `month`
 * ('YYYY-MM'). A última semana termina no último dia do mês — `new Date(y, m, 0)`
 * resolve 28/29/30/31 nativamente (fevereiro/bissexto/30-31 dias), sem lógica
 * manual de ano bissexto (03-RESEARCH §Don't Hand-Roll).
 */
export function weekDateRange(
  month: string,
  weekIndex: number
): { start: Date; end: Date } {
  const [year, monthNum] = month.split('-').map(Number)
  const lastDay = new Date(year, monthNum, 0).getDate() // último dia do mês
  const startDay = weekIndex * 7 + 1
  const endDay = Math.min(startDay + 6, lastDay)
  return {
    start: new Date(year, monthNum - 1, startDay),
    end: new Date(year, monthNum - 1, endDay),
  }
}
