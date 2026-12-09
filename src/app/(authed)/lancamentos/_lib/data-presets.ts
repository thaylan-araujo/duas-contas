// src/app/(authed)/lancamentos/_lib/data-presets.ts
// Atalhos de data (presets) para o filtro "Data" dos Lançamentos. Helper PURO —
// só calcula o intervalo [dataInicio, dataFim] que PREENCHE os campos já
// existentes em FiltrosLista (dataInicio/dataFim). A lista continua mensal
// (interseção) — isto é só apresentação, não muda filtrarLancamentos.
//
// Formato das datas: 'YYYY-MM-DD' em DIA LOCAL (getFullYear/getMonth/getDate),
// idêntico ao `chaveDia` de lista-visual.ts — nunca toISOString, que
// introduziria drift de fuso ao redor da meia-noite.

/** Atalhos oferecidos no menu "Data". */
export type DataPreset = 'hoje' | 'ontem' | '7d' | '14d' | '30d'

/** Rótulos pt-BR de cada preset (ordem do menu). */
export const PRESET_LABELS: Record<DataPreset, string> = {
  hoje: 'Hoje',
  ontem: 'Ontem',
  '7d': 'Últimos 7 dias',
  '14d': 'Últimos 14 dias',
  '30d': 'Últimos 30 dias',
}

/** Zero-padding local (evita dependência de locale/timezone). */
function pad2(n: number): string {
  return n < 10 ? `0${n}` : String(n)
}

/** 'YYYY-MM-DD' em dia LOCAL (sem UTC/drift), igual ao chaveDia da lista. */
function chaveDiaLocal(d: Date): string {
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`
}

/**
 * Devolve uma cópia de `base` com `n` dias subtraídos, usando o construtor
 * local new Date(y, m, d - n) — o Date normaliza d-n que estoura o início do
 * mês (ex.: 3 de dezembro menos 6 → 27 de novembro), sem drift de fuso.
 */
function menosDias(base: Date, n: number): Date {
  return new Date(base.getFullYear(), base.getMonth(), base.getDate() - n)
}

/**
 * Intervalo [dataInicio, dataFim] (ambos 'YYYY-MM-DD' local) para um preset,
 * relativo a `hoje` (injetável para testes não dependerem do relógio):
 * - hoje  = [hoje, hoje]
 * - ontem = [hoje-1, hoje-1]
 * - 7d    = [hoje-6, hoje]
 * - 14d   = [hoje-13, hoje]
 * - 30d   = [hoje-29, hoje]
 * O fim é sempre `hoje` (exceto 'ontem', fechado em ontem).
 */
export function intervaloPreset(
  preset: DataPreset,
  hoje: Date
): { dataInicio: string; dataFim: string } {
  const fimHoje = chaveDiaLocal(hoje)
  switch (preset) {
    case 'hoje':
      return { dataInicio: fimHoje, dataFim: fimHoje }
    case 'ontem': {
      const ontem = chaveDiaLocal(menosDias(hoje, 1))
      return { dataInicio: ontem, dataFim: ontem }
    }
    case '7d':
      return { dataInicio: chaveDiaLocal(menosDias(hoje, 6)), dataFim: fimHoje }
    case '14d':
      return { dataInicio: chaveDiaLocal(menosDias(hoje, 13)), dataFim: fimHoje }
    case '30d':
      return { dataInicio: chaveDiaLocal(menosDias(hoje, 29)), dataFim: fimHoje }
  }
}

/**
 * Rótulo discreto "dd/mm–dd/mm" a partir de um par 'YYYY-MM-DD'. Usado pelo chip
 * quando o intervalo é personalizado (não casa com um preset). Se só um dos
 * lados estiver preenchido, mostra "a partir de dd/mm" / "até dd/mm".
 */
export function rotuloIntervalo(dataInicio: string, dataFim: string): string {
  const br = (iso: string): string => {
    const [y, m, d] = iso.split('-')
    return `${d}/${m}`
  }
  if (dataInicio !== '' && dataFim !== '') {
    if (dataInicio === dataFim) return br(dataInicio)
    return `${br(dataInicio)}–${br(dataFim)}`
  }
  if (dataInicio !== '') return `a partir de ${br(dataInicio)}`
  if (dataFim !== '') return `até ${br(dataFim)}`
  return ''
}

/**
 * Qual preset (se algum) casa exatamente com o par [dataInicio, dataFim],
 * relativo a `hoje`. Serve ao chip para mostrar "Últimos 7 dias" em vez do
 * intervalo cru quando o usuário escolheu um atalho. Devolve null se nenhum
 * preset bate (intervalo personalizado).
 */
export function presetDoIntervalo(
  dataInicio: string,
  dataFim: string,
  hoje: Date
): DataPreset | null {
  if (dataInicio === '' || dataFim === '') return null
  const presets: DataPreset[] = ['hoje', 'ontem', '7d', '14d', '30d']
  for (const p of presets) {
    const r = intervaloPreset(p, hoje)
    if (r.dataInicio === dataInicio && r.dataFim === dataFim) return p
  }
  return null
}
