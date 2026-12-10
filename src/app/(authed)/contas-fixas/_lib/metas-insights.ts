// src/app/(authed)/contas-fixas/_lib/metas-insights.ts
// Funções puras de insight de meta (META-01) — SEM Prisma, SEM I/O.
// Reaproveitam o idioma de computeGoalMonthly (service.ts): date-fns
// parse('yyyy-MM') + differenceInCalendarMonths, `now` injetável para testes
// determinísticos. Datas @db.Date (GoalMovement.date) são lidas com getUTC*
// (regra de fuso do projeto — ler em local "pula um dia" no Brasil).
import { addMonths, differenceInCalendarMonths, format, parse } from 'date-fns'

/** Estado do card de meta, em ordem de precedência (ver computeFaltaEEstado). */
export type GoalEstado =
  | 'sem_valor'
  | 'concluida'
  | 'sem_prazo'
  | 'prazo_vencido'
  | 'em_andamento'

/** Status do ritmo da meta comparado ao prazo. */
export type RitmoStatus = 'adiantada' | 'no_ritmo' | 'atrasada' | 'na'

interface FaltaInput {
  targetCents: number
  savedCents: number
  deadline: string | null | undefined // 'YYYY-MM'
}

/**
 * Quanto falta, o % de progresso e o estado da meta.
 *
 * - faltamCents = max(0, meta − guardado).
 * - pct = meta<=0 ? 0 : min(100, round(guardado/meta*100)) — mesmo idioma do
 *   pct atual de GoalCard / computeReservaTotal.
 * - estado, nesta ORDEM de precedência:
 *   'sem_valor' → 'concluida' → 'sem_prazo' → 'prazo_vencido' → 'em_andamento'.
 */
export function computeFaltaEEstado(
  { targetCents, savedCents, deadline }: FaltaInput,
  now: Date = new Date()
): { faltamCents: number; pct: number; estado: GoalEstado } {
  const faltamCents = Math.max(0, targetCents - savedCents)
  const pct =
    targetCents <= 0
      ? 0
      : Math.min(100, Math.round((savedCents / targetCents) * 100))

  let estado: GoalEstado
  if (targetCents <= 0) {
    estado = 'sem_valor'
  } else if (savedCents >= targetCents) {
    estado = 'concluida'
  } else if (!deadline) {
    estado = 'sem_prazo'
  } else {
    const deadlineDate = parse(deadline, 'yyyy-MM', new Date())
    estado =
      differenceInCalendarMonths(deadlineDate, now) < 0
        ? 'prazo_vencido'
        : 'em_andamento'
  }

  return { faltamCents, pct, estado }
}

interface RitmoInput {
  targetCents: number
  savedCents: number
  deadline: string | null | undefined // 'YYYY-MM'
  createdAt: Date
}

/**
 * Ritmo da meta comparado ao prazo: compara o guardado com o esperado linear
 * até agora (meta × meses decorridos / meses totais).
 *
 * Guardas → { status: 'na', diffCents: 0 }: sem valor; sem deadline; já
 * concluída; ou mesesTotais <= 0 (prazo no mesmo mês da criação ou antes).
 *
 * tolerância = max(1, round(meta × 5%)) — piso 1 evita 0 em metas minúsculas.
 */
export function computeRitmoPrazo(
  { targetCents, savedCents, deadline, createdAt }: RitmoInput,
  now: Date = new Date()
): { status: RitmoStatus; diffCents: number } {
  const na = { status: 'na' as const, diffCents: 0 }

  if (targetCents <= 0) return na
  if (!deadline) return na
  if (savedCents >= targetCents) return na

  const deadlineDate = parse(deadline, 'yyyy-MM', new Date())
  const mesesTotais = differenceInCalendarMonths(deadlineDate, createdAt)
  if (mesesTotais <= 0) return na

  // mesesDecorridos limitado a [0, mesesTotais].
  const mesesDecorridos = Math.min(
    mesesTotais,
    Math.max(0, differenceInCalendarMonths(now, createdAt))
  )

  const esperadoAteAgora = Math.round(
    targetCents * (mesesDecorridos / mesesTotais)
  )
  const diffCents = savedCents - esperadoAteAgora
  const tolerancia = Math.max(1, Math.round(targetCents * 0.05))

  let status: RitmoStatus
  if (Math.abs(diffCents) <= tolerancia) {
    status = 'no_ritmo'
  } else if (diffCents > 0) {
    status = 'adiantada'
  } else {
    status = 'atrasada'
  }

  return { status, diffCents }
}

/** Movimento mínimo para a projeção (date lido com getUTC*). */
export interface MovimentoProjecao {
  tipo: 'APORTE' | 'RETIRADA'
  amountCents: number
  date: Date
}

/** Compara ano/mês de duas datas em UTC: <0 se a<b, 0 se igual, >0 se a>b. */
function compararAnoMesUTC(a: Date, b: Date): number {
  const ya = a.getUTCFullYear()
  const yb = b.getUTCFullYear()
  if (ya !== yb) return ya - yb
  return a.getUTCMonth() - b.getUTCMonth()
}

/**
 * Projeta a data de conclusão ('YYYY-MM') pelo ritmo real de aportes.
 *
 * - null quando: sem movimentos; já concluída (saved>=target>0); ou meta<=0.
 * - janela: últimos 6 meses a partir de `now` (inclusivo), OU desde o 1º
 *   movimento se for mais recente — comparando ano/mês em UTC do date vs now.
 * - liquidoMensal = (soma APORTE − soma RETIRADA na janela) / mesesDaJanela,
 *   onde mesesDaJanela = max(1, meses entre o movimento mais antigo da janela e
 *   now, +1). null quando liquidoMensal <= 0.
 * - mesesRestantes = ceil((meta − guardado) / liquidoMensal);
 *   resultado = format(addMonths(now, mesesRestantes), 'yyyy-MM').
 */
export function computeProjecaoRitmo(
  movements: MovimentoProjecao[],
  { savedCents, targetCents }: { savedCents: number; targetCents: number },
  now: Date = new Date()
): string | null {
  if (movements.length === 0) return null
  if (targetCents <= 0) return null
  if (savedCents >= targetCents) return null

  // Limite inferior da janela: 6 meses atrás a partir de now (comparação por
  // ano/mês em UTC). Construímos uma data UTC equivalente ao mês de `now` menos 6.
  const nowAnoMesUTC = new Date(Date.UTC(now.getFullYear(), now.getMonth(), 1))
  const limiteJanela = new Date(
    Date.UTC(now.getFullYear(), now.getMonth() - 6, 1)
  )

  // Movimentos dentro da janela: date no intervalo [limiteJanela, now] por ano/mês.
  const naJanela = movements.filter(
    (m) =>
      compararAnoMesUTC(m.date, limiteJanela) >= 0 &&
      compararAnoMesUTC(m.date, nowAnoMesUTC) <= 0
  )
  if (naJanela.length === 0) return null

  const soma = naJanela.reduce(
    (acc, m) => acc + (m.tipo === 'APORTE' ? m.amountCents : -m.amountCents),
    0
  )

  // Movimento mais antigo da janela (por ano/mês UTC).
  const maisAntigo = naJanela.reduce((min, m) =>
    compararAnoMesUTC(m.date, min.date) < 0 ? m : min
  )
  const mesesEntre =
    (now.getFullYear() - maisAntigo.date.getUTCFullYear()) * 12 +
    (now.getMonth() - maisAntigo.date.getUTCMonth())
  const mesesDaJanela = Math.max(1, mesesEntre + 1)

  const liquidoMensal = soma / mesesDaJanela
  if (liquidoMensal <= 0) return null

  const mesesRestantes = Math.ceil((targetCents - savedCents) / liquidoMensal)
  return format(addMonths(now, mesesRestantes), 'yyyy-MM')
}
