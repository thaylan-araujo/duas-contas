// src/app/(authed)/lancamentos/_lib/lista-visual.ts
// Funções PURAS da lista de lançamentos em cartão único (Fase 16, Fatia 1).
// Derivam só dos lançamentos já carregados — sem query, sem serviço, sem Prisma,
// sem schema. Nenhuma regra de "posso gastar"/teto: Saldo e Previsto são meras
// somas dos itens exibidos. As classes de cor são ESTÁTICAS e completas (nunca
// interpoladas), como em src/lib/empresa-cores.ts, para o JIT do Tailwind v4.

/**
 * Shape mínimo consumido pelas funções desta lib. Definido localmente para não
 * acoplar ao Prisma — qualquer objeto com estes campos serve.
 */
export interface LinhaLista {
  id: string
  date: Date
  type: 'ENTRADA' | 'SAIDA'
  status: 'PAGO' | 'EM_ABERTO'
  amountCents: number
  categoryId: string
}

/** Grupo de um dia: chave YYYY-MM-DD + itens na ordem de entrada. */
export interface GrupoDia<T extends { date: Date }> {
  dateKey: string
  items: T[]
}

/** Descritor de cor do ícone de categoria — classes estáticas da paleta. */
export interface CorCategoria {
  bgLight: string
  text: string
}

/** Zero-padding local (evita dependência de locale/timezone). */
function pad2(n: number): string {
  return n < 10 ? `0${n}` : String(n)
}

// Chave de dia (YYYY-MM-DD) lida em UTC: a data de lançamento é @db.Date
// (data-calendário) e o Prisma a devolve como meia-noite UTC; ler em local
// "puxa um dia" em fusos negativos (Brasil UTC-3) — agrupava no dia errado.
function chaveDia(date: Date): string {
  return `${date.getUTCFullYear()}-${pad2(date.getUTCMonth() + 1)}-${pad2(date.getUTCDate())}`
}

/**
 * Agrupa os lançamentos por dia (data local), com os grupos ordenados do mais
 * recente para o mais antigo. A ordem dos itens DENTRO de cada grupo é a ordem
 * de entrada (preservada). Pura: não muta o array recebido.
 */
export function agruparPorData<T extends { date: Date }>(
  transactions: T[]
): GrupoDia<T>[] {
  const mapa = new Map<string, T[]>()
  for (const t of transactions) {
    const key = chaveDia(t.date)
    const bucket = mapa.get(key)
    if (bucket) {
      bucket.push(t)
    } else {
      mapa.set(key, [t])
    }
  }
  return Array.from(mapa.entries())
    .map(([dateKey, items]) => ({ dateKey, items }))
    .sort((a, b) => (a.dateKey < b.dateKey ? 1 : a.dateKey > b.dateKey ? -1 : 0))
}

/**
 * Verdadeiro se o lançamento (`date`, @db.Date lido em UTC) cai no mesmo dia-
 * calendário que `hoje` (o "agora" do usuário, lido em local). `hoje` é injetável
 * para os testes não dependerem do relógio.
 */
export function ehHoje(date: Date, hoje: Date): boolean {
  return (
    date.getUTCFullYear() === hoje.getFullYear() &&
    date.getUTCMonth() === hoje.getMonth() &&
    date.getUTCDate() === hoje.getDate()
  )
}

/** Sinal do valor por tipo: ENTRADA soma, SAIDA subtrai. */
function sinal(t: Pick<LinhaLista, 'type' | 'amountCents'>): number {
  return t.type === 'ENTRADA' ? t.amountCents : -t.amountCents
}

/**
 * Totais do rodapé do cartão:
 * - saldoCents    = Σ dos lançamentos PAGO (ENTRADA soma, SAIDA subtrai)
 * - previstoCents = Σ de TODOS (PAGO + EM_ABERTO), mesmo sinal por tipo
 * Mera soma dos itens já carregados — sem regra de negócio.
 */
export function calcularTotais(
  transactions: Pick<LinhaLista, 'type' | 'status' | 'amountCents'>[]
): { saldoCents: number; previstoCents: number } {
  let saldoCents = 0
  let previstoCents = 0
  for (const t of transactions) {
    const v = sinal(t)
    previstoCents += v
    if (t.status === 'PAGO') saldoCents += v
  }
  return { saldoCents, previstoCents }
}

/**
 * Filtros da barra da lista. Cada campo tem um valor NEUTRO que não filtra:
 * tipo/status = 'TODOS', categoriaId = 'TODAS', q = '' (ou só espaços),
 * tagId = 'TODAS'. Intervalo de datas: dataInicio/dataFim = '' (vazio) = neutro;
 * quando preenchidos, usam o formato 'YYYY-MM-DD' (dia local), comparável por
 * string com a chave de dia derivada de item.date (ver `chaveDia`).
 */
export interface FiltrosLista {
  tipo: 'TODOS' | 'ENTRADA' | 'SAIDA'
  categoriaId: string
  status: 'TODOS' | 'PAGO' | 'EM_ABERTO'
  q: string
  tagId: string
  dataInicio: string
  dataFim: string
}

/**
 * Filtra os lançamentos já carregados aplicando E lógico entre os critérios
 * ATIVOS — critérios neutros não removem nada. Busca por `description` é
 * case-insensitive e por substring; q vazia/espaços não filtra. O filtro por
 * tag é single-tag (MVP): com `tagId` ativo (≠ 'TODAS') mantém só os itens cujo
 * array `tags` contém uma tag com esse id; item sem tags nunca casa um tagId
 * ativo. O item aceita `tags?: { id: string }[]` de forma OPCIONAL — a forma
 * mínima, sem acoplar ao Prisma. O intervalo de datas compara o DIA LOCAL do
 * item (chave 'YYYY-MM-DD' via `chaveDia`, sem drift de fuso) com dataInicio/
 * dataFim: passa se (dataInicio vazio OU diaDoItem ≥ dataInicio) E (dataFim
 * vazio OU diaDoItem ≤ dataFim). Pura: devolve um novo array (via filter) e não
 * muta a entrada.
 */
export function filtrarLancamentos<
  T extends Pick<LinhaLista, 'type' | 'status' | 'categoryId' | 'date'> & {
    description: string
    tags?: { id: string }[]
  },
>(lista: readonly T[], f: FiltrosLista): T[] {
  const termo = f.q.trim().toLowerCase()
  return lista.filter((item) => {
    if (f.tipo !== 'TODOS' && item.type !== f.tipo) return false
    if (f.categoriaId !== 'TODAS' && item.categoryId !== f.categoriaId) return false
    if (f.status !== 'TODOS' && item.status !== f.status) return false
    if (termo !== '' && !item.description.toLowerCase().includes(termo)) return false
    if (f.tagId !== 'TODAS' && !item.tags?.some((t) => t.id === f.tagId)) return false
    if (f.dataInicio !== '' || f.dataFim !== '') {
      const dia = chaveDia(item.date)
      if (f.dataInicio !== '' && dia < f.dataInicio) return false
      if (f.dataFim !== '' && dia > f.dataFim) return false
    }
    return true
  })
}

/**
 * Paleta FIXA de 5 cores de categoria. Classes COMPLETAS e ESTÁTICAS — nunca
 * montar por interpolação (o JIT do Tailwind v4 não detecta classes dinâmicas).
 * Todos os tokens já existem no @theme (--color-empresa-*(-light)).
 */
const PALETA_CATEGORIA: readonly CorCategoria[] = [
  { bgLight: 'bg-empresa-verde-light', text: 'text-empresa-verde' },
  { bgLight: 'bg-empresa-roxo-light', text: 'text-empresa-roxo' },
  { bgLight: 'bg-empresa-rosa-light', text: 'text-empresa-rosa' },
  { bgLight: 'bg-empresa-ambar-light', text: 'text-empresa-ambar' },
  { bgLight: 'bg-empresa-cinza-light', text: 'text-empresa-cinza' },
]

/**
 * Cor determinística para um categoryId: hash simples (soma de char codes) →
 * índice na paleta fixa. Mesmo id sempre devolve a mesma cor.
 */
export function corDaCategoria(categoryId: string): CorCategoria {
  let hash = 0
  for (let i = 0; i < categoryId.length; i++) {
    hash = (hash + categoryId.charCodeAt(i)) % PALETA_CATEGORIA.length
  }
  return PALETA_CATEGORIA[hash]
}

/**
 * Cor do VALOR pela SITUAÇÃO de pagamento (não pelo tipo). Classes ESTÁTICAS de
 * token (nunca hex / nunca text-red-600), para o JIT do Tailwind v4:
 * - EM_ABERTO (a pagar/a receber pendente), qualquer tipo → vermelho em destaque
 *   (token destructive). Inclui EM_ABERTO + ENTRADA (ainda pendente).
 * - PAGO + SAIDA (despesa paga) → cinza neutro (token text-secondary).
 * - PAGO + ENTRADA (receita recebida) → verde (token positive).
 * Os tokens destructive/positive/text-secondary já existem no globals.css e são
 * usados na tela "A pagar" (dark-mode safe).
 */
export function corValorLancamento(
  t: Pick<LinhaLista, 'type' | 'status'>
): string {
  if (t.status === 'EM_ABERTO') return 'text-destructive font-semibold'
  return t.type === 'ENTRADA' ? 'text-positive' : 'text-text-secondary'
}

/**
 * Separa a lista exibida em duas regiões de apresentação:
 * - `aPagar`: itens EM_ABERTO ordenados por vencimento ascendente (vencimento
 *   mais cedo primeiro); itens sem `dueDate` (null/ausente) vão para o FIM.
 *   Comparação em UTC via getTime() (ausência = Infinity), replicando a semântica
 *   de ordenarPorVencimento (a-pagar.ts). Não muta a entrada (spread antes do sort).
 * - `grupos`: os demais itens (status PAGO) passados por `agruparPorData` (reuso;
 *   mantém o agrupamento/ordenação por dia atual).
 */
export function separarAPagarDoResto<
  T extends Pick<LinhaLista, 'status'> & { date: Date; dueDate?: Date | null },
>(lista: readonly T[]): { aPagar: T[]; grupos: GrupoDia<T>[] } {
  const aPagar = lista
    .filter((t) => t.status === 'EM_ABERTO')
    .slice()
    .sort((a, b) => {
      const tempoA = a.dueDate ? a.dueDate.getTime() : Infinity
      const tempoB = b.dueDate ? b.dueDate.getTime() : Infinity
      return tempoA - tempoB
    })
  const pagos = lista.filter((t) => t.status === 'PAGO')
  return { aPagar, grupos: agruparPorData(pagos) }
}
