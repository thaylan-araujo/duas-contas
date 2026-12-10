// src/app/(authed)/lancamentos/_lib/lista-visual.test.ts
// Testes das funções puras da lista em cartão único (Fase 16, Fatia 1).
// Ambiente node (sem DOM), espelhando selo.test.ts. Só soma/agrupamento/hash —
// nenhuma regra de negócio, serviço, loader ou Prisma.
import { describe, it, expect } from 'vitest'
import {
  agruparPorData,
  ehHoje,
  calcularTotais,
  corDaCategoria,
  corValorLancamento,
  filtrarLancamentos,
  separarAPagarDoResto,
  type LinhaLista,
} from './lista-visual'

// Linha estendida com `description` — necessária só para os testes de busca.
type LinhaComDesc = LinhaLista & { description: string }

// Helper: monta uma linha mínima para os testes.
function linha(
  over: Partial<LinhaComDesc> & Pick<LinhaLista, 'id' | 'date'>
): LinhaComDesc {
  return {
    type: 'SAIDA',
    status: 'PAGO',
    amountCents: 0,
    categoryId: 'cat',
    description: 'x',
    ...over,
  }
}

describe('agruparPorData — agrupa lançamentos por dia, mais recente primeiro', () => {
  it('dois lançamentos no mesmo dia caem no mesmo grupo', () => {
    const items = [
      linha({ id: 'a', date: new Date(2026, 10, 15, 9, 0) }),
      linha({ id: 'b', date: new Date(2026, 10, 15, 18, 0) }),
    ]
    const grupos = agruparPorData(items)
    expect(grupos).toHaveLength(1)
    expect(grupos[0].dateKey).toBe('2026-11-15')
    expect(grupos[0].items.map((i) => i.id)).toEqual(['a', 'b'])
  })

  it('dias diferentes viram grupos distintos em ordem decrescente por data', () => {
    const items = [
      linha({ id: 'antigo', date: new Date(2026, 10, 10) }),
      linha({ id: 'novo', date: new Date(2026, 10, 20) }),
      linha({ id: 'medio', date: new Date(2026, 10, 15) }),
    ]
    const grupos = agruparPorData(items)
    expect(grupos.map((g) => g.dateKey)).toEqual([
      '2026-11-20',
      '2026-11-15',
      '2026-11-10',
    ])
  })

  it('preserva a ordem de entrada dentro de cada grupo', () => {
    // Datas de lançamento são @db.Date → meia-noite UTC (chaveDia lê em UTC).
    const items = [
      linha({ id: 'x', date: new Date(Date.UTC(2026, 0, 5, 8)) }),
      linha({ id: 'y', date: new Date(Date.UTC(2026, 0, 5, 7)) }),
      linha({ id: 'z', date: new Date(Date.UTC(2026, 0, 5, 23)) }),
    ]
    const grupos = agruparPorData(items)
    expect(grupos[0].items.map((i) => i.id)).toEqual(['x', 'y', 'z'])
  })

  it('lista vazia → nenhum grupo', () => {
    expect(agruparPorData([])).toEqual([])
  })
})

describe('ehHoje — compara ano/mês/dia local (data de referência injetável)', () => {
  it('mesma data → true', () => {
    // `date` = @db.Date (UTC); `hoje` = agora local do usuário.
    expect(ehHoje(new Date(Date.UTC(2026, 11, 2, 23, 59)), new Date(2026, 11, 2, 0, 1))).toBe(true)
  })

  it('outro dia do mesmo mês → false', () => {
    expect(ehHoje(new Date(2026, 11, 1), new Date(2026, 11, 2))).toBe(false)
  })

  it('vira-de-mês → false', () => {
    expect(ehHoje(new Date(2026, 10, 30), new Date(2026, 11, 1))).toBe(false)
  })

  it('vira-de-ano → false', () => {
    expect(ehHoje(new Date(2025, 11, 31), new Date(2026, 0, 1))).toBe(false)
  })
})

describe('calcularTotais — Saldo (Σ pago) × Previsto (Σ tudo), sinal por tipo', () => {
  it('lista mista pago/em-aberto, entradas e saídas', () => {
    const items = [
      linha({ id: '1', type: 'ENTRADA', status: 'PAGO', amountCents: 10000 }),
      linha({ id: '2', type: 'SAIDA', status: 'PAGO', amountCents: 3000 }),
      linha({ id: '3', type: 'ENTRADA', status: 'EM_ABERTO', amountCents: 5000 }),
      linha({ id: '4', type: 'SAIDA', status: 'EM_ABERTO', amountCents: 2000 }),
    ]
    const { saldoCents, previstoCents } = calcularTotais(items)
    // Saldo: só PAGO → 10000 - 3000 = 7000
    expect(saldoCents).toBe(7000)
    // Previsto: tudo → 10000 - 3000 + 5000 - 2000 = 10000
    expect(previstoCents).toBe(10000)
  })

  it('lista vazia → 0/0', () => {
    expect(calcularTotais([])).toEqual({ saldoCents: 0, previstoCents: 0 })
  })

  it('só em-aberto → saldo 0, previsto reflete o sinal', () => {
    const items = [
      linha({ id: '1', type: 'SAIDA', status: 'EM_ABERTO', amountCents: 4500 }),
    ]
    const { saldoCents, previstoCents } = calcularTotais(items)
    expect(saldoCents).toBe(0)
    expect(previstoCents).toBe(-4500)
  })
})

describe('corDaCategoria — hash determinístico categoryId → cor da paleta fixa', () => {
  const PALETA_BG = [
    'bg-empresa-verde-light',
    'bg-empresa-roxo-light',
    'bg-empresa-rosa-light',
    'bg-empresa-ambar-light',
    'bg-empresa-cinza-light',
  ]
  const PALETA_TEXT = [
    'text-empresa-verde',
    'text-empresa-roxo',
    'text-empresa-rosa',
    'text-empresa-ambar',
    'text-empresa-cinza',
  ]

  it('mesmo id → sempre a mesma cor (determinismo)', () => {
    const a = corDaCategoria('categoria-alimentacao')
    const b = corDaCategoria('categoria-alimentacao')
    expect(a).toEqual(b)
  })

  it('só usa classes estáticas da paleta permitida', () => {
    for (const id of ['a', 'b', 'c', 'd', 'e', 'f', 'xyz', '123', 'categoria-grande']) {
      const cor = corDaCategoria(id)
      expect(PALETA_BG).toContain(cor.bgLight)
      expect(PALETA_TEXT).toContain(cor.text)
    }
  })

  it('ids diferentes distribuem entre mais de uma cor', () => {
    const cores = new Set(
      ['cat-1', 'cat-2', 'cat-3', 'cat-4', 'cat-5', 'cat-6', 'cat-7', 'cat-8'].map(
        (id) => corDaCategoria(id).bgLight
      )
    )
    expect(cores.size).toBeGreaterThan(1)
  })

  it('id vazio não quebra e retorna uma cor da paleta', () => {
    const cor = corDaCategoria('')
    expect(PALETA_BG).toContain(cor.bgLight)
  })
})

describe('filtrarLancamentos — tipo/categoria/status/busca, E lógico, neutro não filtra', () => {
  // Base reutilizável: variedade de tipo/categoria/status/descrição.
  function base() {
    return [
      linha({
        id: '1',
        date: new Date(2026, 0, 1),
        type: 'ENTRADA',
        status: 'PAGO',
        categoryId: 'salario',
        description: 'Pró-labore',
      }),
      linha({
        id: '2',
        date: new Date(2026, 0, 2),
        type: 'SAIDA',
        status: 'PAGO',
        categoryId: 'moradia',
        description: 'Conta de luz',
      }),
      linha({
        id: '3',
        date: new Date(2026, 0, 3),
        type: 'SAIDA',
        status: 'EM_ABERTO',
        categoryId: 'mercado',
        description: 'Mercado Extra',
      }),
      linha({
        id: '4',
        date: new Date(2026, 0, 4),
        type: 'SAIDA',
        status: 'EM_ABERTO',
        categoryId: 'mercado',
        description: 'supermercado da esquina',
      }),
    ]
  }

  const neutro = {
    tipo: 'TODOS' as const,
    categoriaId: 'TODAS',
    status: 'TODOS' as const,
    q: '',
    tagId: 'TODAS',
    dataInicio: '',
    dataFim: '',
  }

  it('Test A (tipo): SAIDA devolve só saídas; TODOS devolve tudo', () => {
    const itens = base()
    const soSaida = filtrarLancamentos(itens, { ...neutro, tipo: 'SAIDA' })
    expect(soSaida.map((i) => i.id)).toEqual(['2', '3', '4'])
    const tudo = filtrarLancamentos(itens, { ...neutro, tipo: 'TODOS' })
    expect(tudo.map((i) => i.id)).toEqual(['1', '2', '3', '4'])
  })

  it('Test B (categoria): id devolve só os dessa categoria; TODAS devolve tudo', () => {
    const itens = base()
    const soMercado = filtrarLancamentos(itens, { ...neutro, categoriaId: 'mercado' })
    expect(soMercado.map((i) => i.id)).toEqual(['3', '4'])
    const tudo = filtrarLancamentos(itens, { ...neutro, categoriaId: 'TODAS' })
    expect(tudo.map((i) => i.id)).toEqual(['1', '2', '3', '4'])
  })

  it('Test C (status): EM_ABERTO só os em aberto; PAGO só os pagos; TODOS tudo', () => {
    const itens = base()
    const emAberto = filtrarLancamentos(itens, { ...neutro, status: 'EM_ABERTO' })
    expect(emAberto.map((i) => i.id)).toEqual(['3', '4'])
    const pagos = filtrarLancamentos(itens, { ...neutro, status: 'PAGO' })
    expect(pagos.map((i) => i.id)).toEqual(['1', '2'])
    const tudo = filtrarLancamentos(itens, { ...neutro, status: 'TODOS' })
    expect(tudo.map((i) => i.id)).toEqual(['1', '2', '3', '4'])
  })

  it('Test D (busca): case-insensitive por substring; q vazia/espaços não filtra', () => {
    const itens = base()
    // 'mercado' casa 'Mercado Extra' e 'supermercado ...' (substring, case-insensitive)
    const mercado = filtrarLancamentos(itens, { ...neutro, q: 'mercado' })
    expect(mercado.map((i) => i.id)).toEqual(['3', '4'])
    // Maiúsculas também casam
    const maiusc = filtrarLancamentos(itens, { ...neutro, q: 'LUZ' })
    expect(maiusc.map((i) => i.id)).toEqual(['2'])
    // q vazia → tudo
    expect(filtrarLancamentos(itens, { ...neutro, q: '' }).map((i) => i.id)).toEqual([
      '1',
      '2',
      '3',
      '4',
    ])
    // q só espaços → tudo
    expect(filtrarLancamentos(itens, { ...neutro, q: '   ' }).map((i) => i.id)).toEqual([
      '1',
      '2',
      '3',
      '4',
    ])
  })

  it('Test E (combinação E lógico): os quatro critérios ao mesmo tempo', () => {
    const itens = base()
    // tipo SAIDA + categoria moradia + status PAGO + q 'luz' → só o id '2'
    const r = filtrarLancamentos(itens, {
      tipo: 'SAIDA',
      categoriaId: 'moradia',
      status: 'PAGO',
      q: 'luz',
      tagId: 'TODAS',
      dataInicio: '',
      dataFim: '',
    })
    expect(r.map((i) => i.id)).toEqual(['2'])
  })

  it('Test F (nenhum casa): filtro impossível devolve []', () => {
    const itens = base()
    const r = filtrarLancamentos(itens, {
      tipo: 'ENTRADA',
      categoriaId: 'mercado', // nenhuma ENTRADA é de mercado
      status: 'TODOS',
      q: '',
      tagId: 'TODAS',
      dataInicio: '',
      dataFim: '',
    })
    expect(r).toEqual([])
  })

  it('Test G (pureza): não muta o array de entrada', () => {
    const itens = base()
    const antes = itens.slice()
    const r = filtrarLancamentos(itens, { ...neutro, tipo: 'SAIDA' })
    // Entrada intacta: mesmo tamanho e mesmas referências, na mesma ordem
    expect(itens).toHaveLength(antes.length)
    expect(itens).toEqual(antes)
    itens.forEach((item, idx) => expect(item).toBe(antes[idx]))
    // Resultado é um array novo (não a mesma referência)
    expect(r).not.toBe(itens)
  })
})

describe('filtrarLancamentos — filtro por intervalo de datas (de–até); vazio é o neutro', () => {
  // Base: quatro dias consecutivos de janeiro/2026. Datas são @db.Date → UTC
  // (Date.UTC); a comparação do filtro é por dia-calendário UTC (hora ignorada).
  function base() {
    return [
      linha({ id: '1', date: new Date(Date.UTC(2026, 0, 10, 0, 30)) }),
      linha({ id: '2', date: new Date(Date.UTC(2026, 0, 11, 12, 0)) }),
      linha({ id: '3', date: new Date(Date.UTC(2026, 0, 12, 23, 59)) }),
      linha({ id: '4', date: new Date(Date.UTC(2026, 0, 13, 9, 0)) }),
    ]
  }

  const neutro = {
    tipo: 'TODOS' as const,
    categoriaId: 'TODAS',
    status: 'TODOS' as const,
    q: '',
    tagId: 'TODAS',
    dataInicio: '',
    dataFim: '',
  }

  it('Test P0 (neutro): sem datas devolve tudo (não filtra)', () => {
    const itens = base()
    const r = filtrarLancamentos(itens, neutro)
    expect(r.map((i) => i.id)).toEqual(['1', '2', '3', '4'])
  })

  it('Test P1 (só início): mantém só os dias ≥ dataInicio (inclusivo)', () => {
    const itens = base()
    const r = filtrarLancamentos(itens, { ...neutro, dataInicio: '2026-01-11' })
    expect(r.map((i) => i.id)).toEqual(['2', '3', '4'])
  })

  it('Test P2 (só fim): mantém só os dias ≤ dataFim (inclusivo)', () => {
    const itens = base()
    const r = filtrarLancamentos(itens, { ...neutro, dataFim: '2026-01-12' })
    expect(r.map((i) => i.id)).toEqual(['1', '2', '3'])
  })

  it('Test P3 (intervalo fechado): mantém só os dias dentro de [início, fim]', () => {
    const itens = base()
    const r = filtrarLancamentos(itens, {
      ...neutro,
      dataInicio: '2026-01-11',
      dataFim: '2026-01-12',
    })
    expect(r.map((i) => i.id)).toEqual(['2', '3'])
  })

  it('Test P4 (comparação por dia local, hora ignorada): 23:59 do dia ainda casa o próprio dia', () => {
    const itens = base()
    // id '3' é 12/jan 23:59 local — deve casar um intervalo que termina no dia 12.
    const r = filtrarLancamentos(itens, {
      ...neutro,
      dataInicio: '2026-01-12',
      dataFim: '2026-01-12',
    })
    expect(r.map((i) => i.id)).toEqual(['3'])
  })

  it('Test P5 (combinação E lógico): intervalo + outro filtro ao mesmo tempo', () => {
    const itens = [
      linha({ id: '1', date: new Date(2026, 0, 10), type: 'ENTRADA' }),
      linha({ id: '2', date: new Date(2026, 0, 11), type: 'SAIDA' }),
      linha({ id: '3', date: new Date(2026, 0, 12), type: 'SAIDA' }),
      linha({ id: '4', date: new Date(2026, 0, 15), type: 'SAIDA' }),
    ]
    // Intervalo 10–12 + tipo SAIDA → só os ids '2' e '3' (id '1' é ENTRADA; '4' fora).
    const r = filtrarLancamentos(itens, {
      ...neutro,
      dataInicio: '2026-01-10',
      dataFim: '2026-01-12',
      tipo: 'SAIDA',
    })
    expect(r.map((i) => i.id)).toEqual(['2', '3'])
  })

  it('Test P6 (pureza): filtro por intervalo não muta a entrada', () => {
    const itens = base()
    const antes = itens.slice()
    const r = filtrarLancamentos(itens, { ...neutro, dataInicio: '2026-01-11' })
    expect(itens).toEqual(antes)
    itens.forEach((item, idx) => expect(item).toBe(antes[idx]))
    expect(r).not.toBe(itens)
  })
})

describe('filtrarLancamentos — filtro por tag (single-tag, MVP); TODAS é o neutro', () => {
  // Linha com `tags` opcional — espelha a forma mínima que a lib aceita
  // (item?.tags: { id: string }[]). Itens sem `tags` nunca casam um tagId ativo.
  type LinhaComTags = LinhaComDesc & { tags?: { id: string }[] }

  function linhaTag(
    over: Partial<LinhaComTags> & Pick<LinhaLista, 'id' | 'date'>
  ): LinhaComTags {
    return {
      type: 'SAIDA',
      status: 'PAGO',
      amountCents: 0,
      categoryId: 'cat',
      description: 'x',
      ...over,
    }
  }

  // Base: id '1' e '2' têm a tag 'viagem'; '2' tem também 'brinde'; '3' só
  // 'brinde'; '4' sem tags.
  function base() {
    return [
      linhaTag({
        id: '1',
        date: new Date(2026, 0, 1),
        type: 'SAIDA',
        status: 'PAGO',
        description: 'Passagem',
        tags: [{ id: 'viagem' }],
      }),
      linhaTag({
        id: '2',
        date: new Date(2026, 0, 2),
        type: 'SAIDA',
        status: 'EM_ABERTO',
        description: 'Hotel',
        tags: [{ id: 'viagem' }, { id: 'brinde' }],
      }),
      linhaTag({
        id: '3',
        date: new Date(2026, 0, 3),
        type: 'ENTRADA',
        status: 'PAGO',
        description: 'Reembolso',
        tags: [{ id: 'brinde' }],
      }),
      linhaTag({
        id: '4',
        date: new Date(2026, 0, 4),
        type: 'SAIDA',
        status: 'PAGO',
        description: 'Café',
      }),
    ]
  }

  const neutro = {
    tipo: 'TODOS' as const,
    categoriaId: 'TODAS',
    status: 'TODOS' as const,
    q: '',
    tagId: 'TODAS',
    dataInicio: '',
    dataFim: '',
  }

  it('Test T1 (neutro): tagId TODAS devolve tudo (não filtra)', () => {
    const itens = base()
    const r = filtrarLancamentos(itens, { ...neutro, tagId: 'TODAS' })
    expect(r.map((i) => i.id)).toEqual(['1', '2', '3', '4'])
  })

  it('Test T2 (tag ativa): devolve só quem possui a tag', () => {
    const itens = base()
    const viagem = filtrarLancamentos(itens, { ...neutro, tagId: 'viagem' })
    expect(viagem.map((i) => i.id)).toEqual(['1', '2'])
    const brinde = filtrarLancamentos(itens, { ...neutro, tagId: 'brinde' })
    expect(brinde.map((i) => i.id)).toEqual(['2', '3'])
  })

  it('Test T3 (sem tags nunca casa): item sem tags fora de um tagId ativo', () => {
    const itens = base()
    const viagem = filtrarLancamentos(itens, { ...neutro, tagId: 'viagem' })
    // id '4' não tem tags → nunca casa
    expect(viagem.map((i) => i.id)).not.toContain('4')
  })

  it('Test T4 (tag inexistente): nenhum casa → []', () => {
    const itens = base()
    const r = filtrarLancamentos(itens, { ...neutro, tagId: 'inexistente' })
    expect(r).toEqual([])
  })

  it('Test T5 (E lógico): tag + tipo + status ao mesmo tempo', () => {
    const itens = base()
    // tag 'brinde' + ENTRADA + PAGO → só o id '3'
    const r = filtrarLancamentos(itens, {
      ...neutro,
      tagId: 'brinde',
      tipo: 'ENTRADA',
      status: 'PAGO',
    })
    expect(r.map((i) => i.id)).toEqual(['3'])
  })

  it('Test T6 (E lógico com busca): tag + q', () => {
    const itens = base()
    // tag 'viagem' + q 'hotel' → só o id '2'
    const r = filtrarLancamentos(itens, {
      ...neutro,
      tagId: 'viagem',
      q: 'hotel',
    })
    expect(r.map((i) => i.id)).toEqual(['2'])
  })

  it('Test T7 (pureza): filtro por tag não muta a entrada', () => {
    const itens = base()
    const antes = itens.slice()
    const r = filtrarLancamentos(itens, { ...neutro, tagId: 'viagem' })
    expect(itens).toEqual(antes)
    itens.forEach((item, idx) => expect(item).toBe(antes[idx]))
    expect(r).not.toBe(itens)
  })
})

describe('corValorLancamento — cor do valor pela SITUAÇÃO (não pelo tipo)', () => {
  it('EM_ABERTO + SAIDA → vermelho (destructive) em destaque', () => {
    expect(corValorLancamento({ type: 'SAIDA', status: 'EM_ABERTO' })).toBe(
      'text-destructive font-semibold'
    )
  })

  it('EM_ABERTO + ENTRADA → ainda vermelho (destructive); pendente a receber', () => {
    expect(corValorLancamento({ type: 'ENTRADA', status: 'EM_ABERTO' })).toBe(
      'text-destructive font-semibold'
    )
  })

  it('PAGO + SAIDA → cinza neutro (text-secondary)', () => {
    expect(corValorLancamento({ type: 'SAIDA', status: 'PAGO' })).toBe(
      'text-text-secondary'
    )
  })

  it('PAGO + ENTRADA → verde (positive)', () => {
    expect(corValorLancamento({ type: 'ENTRADA', status: 'PAGO' })).toBe(
      'text-positive'
    )
  })

  it('só usa classes de token estáticas — nunca hex nem text-red-600', () => {
    const casos = [
      { type: 'SAIDA', status: 'EM_ABERTO' },
      { type: 'ENTRADA', status: 'EM_ABERTO' },
      { type: 'SAIDA', status: 'PAGO' },
      { type: 'ENTRADA', status: 'PAGO' },
    ] as const
    for (const c of casos) {
      const classe = corValorLancamento(c)
      expect(classe).not.toMatch(/#/) // sem hex
      expect(classe).not.toContain('text-red-600')
    }
  })
})

describe('separarAPagarDoResto — EM_ABERTO ordenado por vencimento no topo; PAGO agrupado por dia', () => {
  // Linha estendida com dueDate (LinhaLista não tem dueDate — os testes passam
  // date E dueDate explicitamente). Datas @db.Date → meia-noite UTC.
  type LinhaComVenc = LinhaComDesc & { dueDate?: Date | null }

  function linhaV(
    over: Partial<LinhaComVenc> & Pick<LinhaLista, 'id' | 'date'>
  ): LinhaComVenc {
    return {
      type: 'SAIDA',
      status: 'PAGO',
      amountCents: 0,
      categoryId: 'cat',
      description: 'x',
      ...over,
    }
  }

  it('EM_ABERTO vão para aPagar ordenados por vencimento (null por último); PAGO vão para grupos', () => {
    const itens = [
      linhaV({
        id: 'pago-1',
        date: new Date(Date.UTC(2026, 0, 10)),
        status: 'PAGO',
      }),
      linhaV({
        id: 'aberto-sem-venc',
        date: new Date(Date.UTC(2026, 0, 5)),
        status: 'EM_ABERTO',
        dueDate: null,
      }),
      linhaV({
        id: 'aberto-tarde',
        date: new Date(Date.UTC(2026, 0, 6)),
        status: 'EM_ABERTO',
        dueDate: new Date(Date.UTC(2026, 0, 25)),
      }),
      linhaV({
        id: 'aberto-cedo',
        date: new Date(Date.UTC(2026, 0, 7)),
        status: 'EM_ABERTO',
        dueDate: new Date(Date.UTC(2026, 0, 12)),
      }),
      linhaV({
        id: 'pago-2',
        date: new Date(Date.UTC(2026, 0, 11)),
        status: 'PAGO',
      }),
    ]
    const { aPagar, grupos } = separarAPagarDoResto(itens)
    // aPagar: só EM_ABERTO, ordem venc asc, null por último
    expect(aPagar.map((i) => i.id)).toEqual([
      'aberto-cedo',
      'aberto-tarde',
      'aberto-sem-venc',
    ])
    // grupos: só os PAGO, agrupados por dia (mais recente primeiro)
    const idsNosGrupos = grupos.flatMap((g) => g.items.map((i) => i.id))
    expect(idsNosGrupos.sort()).toEqual(['pago-1', 'pago-2'])
    expect(grupos.map((g) => g.dateKey)).toEqual(['2026-01-11', '2026-01-10'])
  })

  it('sem EM_ABERTO → aPagar vazio; todos os PAGO nos grupos', () => {
    const itens = [
      linhaV({ id: 'a', date: new Date(Date.UTC(2026, 0, 10)), status: 'PAGO' }),
      linhaV({ id: 'b', date: new Date(Date.UTC(2026, 0, 10)), status: 'PAGO' }),
    ]
    const { aPagar, grupos } = separarAPagarDoResto(itens)
    expect(aPagar).toEqual([])
    expect(grupos[0].items.map((i) => i.id)).toEqual(['a', 'b'])
  })

  it('só EM_ABERTO → grupos vazio; todos em aPagar ordenados', () => {
    const itens = [
      linhaV({
        id: 'tarde',
        date: new Date(Date.UTC(2026, 0, 7)),
        status: 'EM_ABERTO',
        dueDate: new Date(Date.UTC(2026, 0, 20)),
      }),
      linhaV({
        id: 'cedo',
        date: new Date(Date.UTC(2026, 0, 6)),
        status: 'EM_ABERTO',
        dueDate: new Date(Date.UTC(2026, 0, 8)),
      }),
    ]
    const { aPagar, grupos } = separarAPagarDoResto(itens)
    expect(grupos).toEqual([])
    expect(aPagar.map((i) => i.id)).toEqual(['cedo', 'tarde'])
  })

  it('não muta o array de entrada', () => {
    const itens = [
      linhaV({
        id: '1',
        date: new Date(Date.UTC(2026, 0, 7)),
        status: 'EM_ABERTO',
        dueDate: new Date(Date.UTC(2026, 0, 9)),
      }),
      linhaV({ id: '2', date: new Date(Date.UTC(2026, 0, 8)), status: 'PAGO' }),
    ]
    const antes = itens.slice()
    separarAPagarDoResto(itens)
    expect(itens).toHaveLength(antes.length)
    itens.forEach((item, idx) => expect(item).toBe(antes[idx]))
  })

  it('lista vazia → aPagar vazio e grupos vazio', () => {
    const { aPagar, grupos } = separarAPagarDoResto([])
    expect(aPagar).toEqual([])
    expect(grupos).toEqual([])
  })
})
