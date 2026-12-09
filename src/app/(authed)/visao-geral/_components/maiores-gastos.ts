// src/app/(authed)/visao-geral/_components/maiores-gastos.ts
// Preparo PURO (em memória, SÓ p/ exibição) do card "Maiores gastos" (29-UI-SPEC §5).
// NÃO é cálculo de negócio: `categorySpending` chega pronto e ordenado desc do loader
// (getCategorySpending). Aqui só derivamos, para a rosca + lista: a cor estável por
// categoria (paleta local de hex — nenhum token novo no CSS), o % parte/total e um
// agrupamento opcional da cauda em "Outros". Testável no ambiente `node` (sem React/DOM),
// no mesmo espírito de mascara.ts — o componente React fica em MaioresGastosCard.tsx.

/** Linha de gasto por categoria, como vem de getCategorySpending (ordenada desc). */
export interface GastoCategoria {
  categoryId: string
  name: string
  totalCents: number
}

/** Linha já preparada p/ a rosca + lista: + cor estável e % parte/total. */
export interface LinhaMaiorGasto extends GastoCategoria {
  /** cor hex estável (paleta local) — mesma na fatia da rosca e no ponto da lista. */
  cor: string
  /** percentual inteiro parte/total, só p/ exibição (total 0 → 0). */
  pct: number
}

// Paleta local de hex derivada dos tokens da marca (globals.css): tons de azul p/ os
// maiores + neutros de apoio. NÃO cria token de cor novo — é array local (mesma técnica
// do PACE_FILL em VariavelCategoryChart). A cauda "Outros" usa o cinza neutro.
// Tokens do tema onde há correspondência (adaptam claro/escuro); os demais são
// tons vivos que funcionam nos dois temas. Os que eram escuros fixos (#0F766E,
// #A16207, #1D4ED8) viram var() p/ clarear no modo escuro.
export const PALETA_MAIORES_GASTOS: readonly string[] = [
  'var(--color-casa)', // azul da marca (adapta)
  '#60A5FA', // azul claro
  'var(--color-positive)', // verde (adapta: mais vivo no escuro)
  '#6D28D9', // roxo
  'var(--color-dourado)', // dourado da marca (vivo nos dois temas)
  '#BE185D', // rosa
]

/** Cinza neutro p/ a fatia/ponto de "Outros" (adapta ao tema). */
export const COR_OUTROS = 'var(--color-text-secondary)'

/** Rótulo pt-BR da cauda agrupada. */
export const ROTULO_OUTROS = 'Outros'

/** id sintético estável da linha "Outros" (não é um categoryId real). */
export const ID_OUTROS = '__outros__'

/** Soma dos gastos (denominador do %). */
export function somaTotalCents(categorias: readonly GastoCategoria[]): number {
  return categorias.reduce((acc, c) => acc + c.totalCents, 0)
}

/** % inteiro parte/total p/ exibição (total 0 → 0). */
export function percentual(totalCents: number, somaCents: number): number {
  if (somaCents <= 0) return 0
  return Math.round((totalCents / somaCents) * 100)
}

/**
 * Prepara as linhas da rosca + lista: mantém a ordem desc que já vem do loader,
 * agrupa a cauda em "Outros" quando passa de `maxVisiveis` (a soma das linhas
 * exibidas CONTINUA igual ao total — "Outros" carrega o resto), atribui a cor
 * estável por índice e o % parte/total. `maxVisiveis <= 0` desliga o agrupamento
 * (exibe todas). NÃO reordena além do que já vem; NÃO recalcula gasto.
 */
export function prepararMaioresGastos(
  categorias: readonly GastoCategoria[],
  maxVisiveis = 6
): LinhaMaiorGasto[] {
  const soma = somaTotalCents(categorias)

  const precisaAgrupar = maxVisiveis > 0 && categorias.length > maxVisiveis
  const topo = precisaAgrupar ? categorias.slice(0, maxVisiveis) : categorias.slice()

  const linhas: LinhaMaiorGasto[] = topo.map((c, i) => ({
    categoryId: c.categoryId,
    name: c.name,
    totalCents: c.totalCents,
    cor: PALETA_MAIORES_GASTOS[i % PALETA_MAIORES_GASTOS.length],
    pct: percentual(c.totalCents, soma),
  }))

  if (precisaAgrupar) {
    const resto = categorias.slice(maxVisiveis)
    const restoCents = somaTotalCents(resto)
    linhas.push({
      categoryId: ID_OUTROS,
      name: ROTULO_OUTROS,
      totalCents: restoCents,
      cor: COR_OUTROS,
      pct: percentual(restoCents, soma),
    })
  }

  return linhas
}
