import { describe, it, expect } from 'vitest'
import {
  prepararMaioresGastos,
  somaTotalCents,
  percentual,
  PALETA_MAIORES_GASTOS,
  COR_OUTROS,
  ROTULO_OUTROS,
  ID_OUTROS,
  type GastoCategoria,
} from './maiores-gastos'

// Preparo PURO (em memória, SÓ p/ exibição) do card "Maiores gastos" (29-UI-SPEC §5):
// cor estável por categoria, % parte/total e agrupamento opcional da cauda em "Outros".
// NÃO recalcula gasto — `categorySpending` chega pronto e ordenado desc do loader.
// Sem React/DOM (ambiente node, como mascara.test.ts).

const categorias: GastoCategoria[] = [
  { categoryId: 'c1', name: 'Mercado', totalCents: 50_000 },
  { categoryId: 'c2', name: 'Transporte', totalCents: 30_000 },
  { categoryId: 'c3', name: 'Lazer', totalCents: 20_000 },
]

describe('somaTotalCents', () => {
  it('soma os totais das categorias', () => {
    expect(somaTotalCents(categorias)).toBe(100_000)
  })

  it('lista vazia → 0', () => {
    expect(somaTotalCents([])).toBe(0)
  })
})

describe('percentual', () => {
  it('parte/total arredondado em inteiro', () => {
    expect(percentual(50_000, 100_000)).toBe(50)
    expect(percentual(30_000, 100_000)).toBe(30)
  })

  it('total 0 → 0 (sem divisão por zero)', () => {
    expect(percentual(0, 0)).toBe(0)
    expect(percentual(100, 0)).toBe(0)
  })
})

describe('prepararMaioresGastos', () => {
  it('mantém a ordem desc do loader e atribui % parte/total', () => {
    const linhas = prepararMaioresGastos(categorias)
    expect(linhas.map((l) => l.name)).toEqual(['Mercado', 'Transporte', 'Lazer'])
    expect(linhas.map((l) => l.pct)).toEqual([50, 30, 20])
  })

  it('atribui cor estável por índice a partir da paleta local', () => {
    const linhas = prepararMaioresGastos(categorias)
    expect(linhas[0].cor).toBe(PALETA_MAIORES_GASTOS[0])
    expect(linhas[1].cor).toBe(PALETA_MAIORES_GASTOS[1])
    expect(linhas[2].cor).toBe(PALETA_MAIORES_GASTOS[2])
  })

  it('NÃO recalcula o gasto (totalCents passa intacto)', () => {
    const linhas = prepararMaioresGastos(categorias)
    expect(linhas.map((l) => l.totalCents)).toEqual([50_000, 30_000, 20_000])
  })

  it('lista vazia → nenhuma linha', () => {
    expect(prepararMaioresGastos([])).toEqual([])
  })

  it('agrupa a cauda em "Outros" quando passa de maxVisiveis, preservando o total', () => {
    const muitas: GastoCategoria[] = Array.from({ length: 9 }, (_, i) => ({
      categoryId: `c${i}`,
      name: `Cat ${i}`,
      totalCents: (9 - i) * 1000, // já desc
    }))
    const soma = somaTotalCents(muitas)

    const linhas = prepararMaioresGastos(muitas, 6)
    // 6 top + 1 linha "Outros"
    expect(linhas).toHaveLength(7)

    const outros = linhas[linhas.length - 1]
    expect(outros.categoryId).toBe(ID_OUTROS)
    expect(outros.name).toBe(ROTULO_OUTROS)
    expect(outros.cor).toBe(COR_OUTROS)

    // A soma das linhas exibidas CONTINUA igual ao total.
    expect(somaTotalCents(linhas)).toBe(soma)
  })

  it('maxVisiveis <= 0 desliga o agrupamento (exibe todas)', () => {
    const muitas: GastoCategoria[] = Array.from({ length: 9 }, (_, i) => ({
      categoryId: `c${i}`,
      name: `Cat ${i}`,
      totalCents: (9 - i) * 1000,
    }))
    const linhas = prepararMaioresGastos(muitas, 0)
    expect(linhas).toHaveLength(9)
    expect(linhas.some((l) => l.categoryId === ID_OUTROS)).toBe(false)
  })
})
