// src/app/(authed)/lancamentos/_lib/categoria-provavel.test.ts
// Testes da memória por estabelecimento SEM IA (Fase 18, Fatia 1).
// Ambiente node (sem DOM), espelhando lista-visual.test.ts. Só contagem de
// frequência sobre histórico — nenhuma IA, serviço, loader ou Prisma.
import { describe, it, expect } from 'vitest'
import {
  normalizarDescricao,
  construirHistoricoCategoria,
  categoriaProvavel,
  type LancamentoHistorico,
} from './categoria-provavel'

// Helper: monta um LancamentoHistorico mínimo (espelha o `linha()` de lista-visual.test.ts).
function lanc(over: Partial<LancamentoHistorico> = {}): LancamentoHistorico {
  return {
    description: 'Mercado',
    categoryId: 'catA',
    ...over,
  }
}

describe('normalizarDescricao — trim + lowercase + colapsa espaços internos', () => {
  it('apara, baixa a caixa e colapsa espaços', () => {
    expect(normalizarDescricao('  MERCADO  Extra ')).toBe('mercado extra')
  })

  it('múltiplos espaços internos viram um só', () => {
    expect(normalizarDescricao('a   b\t c')).toBe('a b c')
  })

  it('string vazia / só espaços → vazia', () => {
    expect(normalizarDescricao('   ')).toBe('')
  })
})

describe('construirHistoricoCategoria — agrupa por descrição normalizada, maior contagem vence', () => {
  it('3× "Mercado" (2× catA, 1× catB) → "mercado" → catA', () => {
    const h = construirHistoricoCategoria([
      lanc({ description: 'Mercado', categoryId: 'catA' }),
      lanc({ description: 'Mercado', categoryId: 'catA' }),
      lanc({ description: 'Mercado', categoryId: 'catB' }),
    ])
    expect(h.get('mercado')).toBe('catA')
  })

  it('empate de contagem → vence o PRIMEIRO a atingir a contagem máxima', () => {
    // catB aparece primeiro; catA empata depois. Desempate determinístico: catB.
    const h = construirHistoricoCategoria([
      lanc({ description: 'Posto', categoryId: 'catB' }),
      lanc({ description: 'Posto', categoryId: 'catA' }),
    ])
    expect(h.get('posto')).toBe('catB')
  })

  it('variação de caixa/espaço agrupa na mesma chave normalizada', () => {
    const h = construirHistoricoCategoria([
      lanc({ description: '  MERCADO ', categoryId: 'catA' }),
      lanc({ description: 'mercado', categoryId: 'catA' }),
      lanc({ description: 'Mercado', categoryId: 'catB' }),
    ])
    // 3 entradas, todas na chave "mercado"; catA tem 2, catB tem 1 → catA
    expect([...h.keys()]).toEqual(['mercado'])
    expect(h.get('mercado')).toBe('catA')
  })

  it('lista vazia → Map vazio', () => {
    const h = construirHistoricoCategoria([])
    expect(h.size).toBe(0)
  })

  it('não muta a lista de entrada', () => {
    const entrada = [lanc({ description: 'X', categoryId: 'c1' })]
    const antes = entrada.slice()
    construirHistoricoCategoria(entrada)
    expect(entrada).toEqual(antes)
    expect(entrada[0]).toBe(antes[0])
  })
})

describe('categoriaProvavel — categoria mais frequente por descrição normalizada, ou null', () => {
  const historico = construirHistoricoCategoria([
    lanc({ description: 'Mercado', categoryId: 'catA' }),
    lanc({ description: 'Mercado', categoryId: 'catA' }),
    lanc({ description: 'Mercado', categoryId: 'catB' }),
  ])

  it('"mercado" com entrada no histórico → "catA"', () => {
    expect(categoriaProvavel('mercado', historico)).toBe('catA')
  })

  it('"MERCADO" (caixa diferente) normaliza antes de buscar → "catA"', () => {
    expect(categoriaProvavel('MERCADO', historico)).toBe('catA')
  })

  it('"  Mercado  " (espaços) normaliza antes de buscar → "catA"', () => {
    expect(categoriaProvavel('  Mercado  ', historico)).toBe('catA')
  })

  it('"farmácia" sem entrada no histórico → null', () => {
    expect(categoriaProvavel('farmácia', historico)).toBeNull()
  })

  it('"" (vazia) → null', () => {
    expect(categoriaProvavel('', historico)).toBeNull()
  })

  it('"   " (só espaços) → null', () => {
    expect(categoriaProvavel('   ', historico)).toBeNull()
  })
})
