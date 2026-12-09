import {
  getTotalEntradas,
  getTotalSpent,
  getCategorySpending,
  getWeeklySpending,
  getRendaPorOrigem,
  getEmAbertoCasa,
  getContasFixasLancamentosMes,
  getVariavelCategorySpending,
  getContaCategorySpending,
} from './service'
import { getFixedAccounts } from '@/app/(authed)/contas-fixas/_lib/service'
import {
  computeRestanteMes,
  computeCategoriaStatus,
} from '@/app/(authed)/planejamento/_lib/acompanhamento'
import { getCategoryBudgets } from '@/app/(authed)/planejamento/_lib/service'
import type { CategoriaAcompanhamento } from '@/app/(authed)/planejamento/_lib/loader'
import {
  computeComprometido,
  computePossoGastar,
  type EmAbertoLinha,
} from '@/app/(authed)/planejamento/_lib/comprometido'
import {
  montarLinhasContasFixas,
  partition3Blocos,
  type LinhaContaFixa,
} from './contas-fixas-bloco'
import { getEmpresas } from '@/app/(authed)/empresas/_lib/loader'
import {
  agruparRendaPorOrigem,
  type EmpresaInfo,
  type LinhaRendaPorOrigem,
} from './renda-familiar'
// Projeção de fechamento (Casa-only, Quick 261209-ju7): reaproveita a função de
// "falta pagar" da tela "A pagar" (sem query de gasto nova) e a função pura.
import { getFaltaPagarCasa } from '@/app/(authed)/a-pagar/_lib/service'
import { somaFaltaPagar, type LinhaAPagar } from '@/app/(authed)/a-pagar/_lib/a-pagar'
import {
  projetarFechamento,
  type ResultadoProjecao,
} from './projecao-fechamento'

/**
 * Orchestrates all dashboard data fetches in parallel.
 * Called by the visao-geral Server Component page.
 *
 * Modelo de acompanhamento (03b-03/D-06): o dashboard não depende mais do plano
 * manual (modelos PlanItem/WeeklySpend removidos em 03b-01/02) nem de
 * MonthlyBudget.ceilingCents como "dinheiro do mês".
 *
 * `dinheiroMesCents` = soma automática das ENTRADAS da Casa no mês (não
 * editável). `restanteCents` = dinheiro do mês − despesas (SAIDA) no mês,
 * reusando a função pura `computeRestanteMes` (fonte única — ver
 * planejamento/_lib/acompanhamento.ts, D-02). O restante é significativo no
 * contexto Casa (empresaId null); no contexto de empresa o card "Dinheiro do
 * mês"/"Restante" fica oculto na UI (ver DashboardCards).
 */
export async function loadDashboardData(
  userId: string,
  month: string,
  empresaId: string | null = null
) {
  const isCasa = empresaId === null

  const [dinheiroMesCents, totalSpentCents, categorySpending, weeklySpending] =
    await Promise.all([
      getTotalEntradas(userId, month, empresaId),
      getTotalSpent(userId, month, empresaId),
      getCategorySpending(userId, month, empresaId),
      getWeeklySpending(userId, month, empresaId),
    ])

  const restanteCents = computeRestanteMes(dinheiroMesCents, totalSpentCents)

  // Hero "posso gastar ainda" (10-01, R-1/R-2): só no contexto Casa. EM_ABERTO é
  // Casa-SAIDA-only — no contexto empresa não lemos em aberto e os campos ficam 0.
  // No mesmo ramo Casa carregamos os lançamentos da categoria "Contas fixas" do
  // mês para o bloco (UAT Fase 10: inclui fixas geradas E avulsos digitados à mão)
  // e a matemática correta dos chips (WARNING 4). As fixas cadastradas são lidas só
  // para decidir se mostramos o botão "gerar contas do mês".
  // Ramo Casa: além do em-aberto e das fixas (bloco Contas), lemos as DUAS origens
  // dedicadas da partição 3 blocos (12-01): Σ PAGO tipo=CONTA (contasPagoCents) e o
  // leitor VARIAVEL (getVariavelCategorySpending) — FONTE ÚNICA do número Variável;
  // a leitura de acompanhamento da Fase 11 (todas as categorias) NÃO é usada aqui.
  // Também os tetos do mês, p/ dar status às categorias VARIAVEL no DISPLAY do bloco
  // (Task 3), no MESMO molde de loadAcompanhamentoData (mas só VARIAVEL — a Fase 11
  // continua listando todas as categorias, intacta).
  const [
    emAbertoLinhas,
    fixedAccounts,
    contasFixasTx,
    contasPagoCents,
    variavelSpending,
    budgets,
    faltaPagarLinhas,
  ] = isCasa
    ? await Promise.all([
        getEmAbertoCasa(userId, month),
        getFixedAccounts(userId),
        getContasFixasLancamentosMes(userId, month),
        getContaCategorySpending(userId, month),
        getVariavelCategorySpending(userId, month),
        getCategoryBudgets(userId, month),
        // "Falta pagar" (saídas EM_ABERTO da Casa) — função já escopada por userId
        // da tela "A pagar"; NÃO cria query de gasto nova.
        getFaltaPagarCasa(userId, month),
      ])
    : [
        [] as EmAbertoLinha[],
        [],
        [],
        0,
        [] as Array<{ categoryId: string; name: string; totalCents: number }>,
        new Map<string, number>(),
        [] as LinhaAPagar[],
      ]

  // comprometido = gasto real PAGO (totalSpent) + em aberto (valor certo ou
  // estimativa). posso gastar = dinheiro do mês − comprometido (pode negativar).
  // INALTERADO em relação à Fase 10: computeComprometido/computePossoGastar seguem
  // sendo a fonte do total — só os CHIPS mudam de molde (partition3Blocos).
  const comprometidoCents = computeComprometido(totalSpentCents, emAbertoLinhas)
  const possoGastarCents = isCasa
    ? computePossoGastar(dinheiroMesCents, comprometidoCents)
    : 0

  // Chips do hero (Fase 12, ROADMAP-P12-C3): split EXATO por category.tipo via a
  // função pura partition3Blocos — contasPagoCents (Σ PAGO tipo=CONTA) + em-aberto
  // no bloco Contas; variavelPagoCents (Σ getVariavelCategorySpending) no bloco
  // Variável. fixedAccountId NÃO entra na matemática. Por construção/teste (12-01),
  // contasCents + variavelCents === comprometido → o total "posso gastar" é
  // idêntico à Fase 10. jaPagoCents (chip "Já pago"/total PAGO) = contas + variável
  // pagos. No contexto empresa não há fixas → chips caem no gasto PAGO (10-01).
  const variavelPagoCents = variavelSpending.reduce(
    (acc, c) => acc + c.totalCents,
    0
  )
  const chips = isCasa
    ? (() => {
        const { contasCents, variavelCents } = partition3Blocos(
          contasPagoCents,
          variavelPagoCents,
          emAbertoLinhas
        )
        return {
          contasFixasCents: contasCents,
          variavelCents,
          jaPagoCents: contasPagoCents + variavelPagoCents,
        }
      })()
    : {
        contasFixasCents: comprometidoCents - totalSpentCents,
        jaPagoCents: totalSpentCents,
        variavelCents: totalSpentCents,
      }

  // Linhas do bloco "Contas fixas" (UAT Fase 10): uma por lançamento da categoria
  // "Contas fixas" do mês — fixa gerada OU avulso. Só faz sentido no contexto Casa.
  const contasFixasLinhas: LinhaContaFixa[] = isCasa
    ? montarLinhasContasFixas(contasFixasTx)
    : []

  // DISPLAY do bloco Variável (Task 3): só categorias tipo=VARIAVEL, com status vs.
  // teto — MESMO molde de loadAcompanhamentoData, porém alimentado pelo leitor
  // dedicado VARIAVEL (não pela leitura de acompanhamento da Fase 11, que continua
  // listando todas as categorias, intacta).
  const variavelCategorias: CategoriaAcompanhamento[] = variavelSpending.map(
    (c) => {
      const limitCents = budgets.has(c.categoryId)
        ? budgets.get(c.categoryId)!
        : null
      return {
        categoryId: c.categoryId,
        name: c.name,
        gastoCents: c.totalCents,
        limitCents,
        status: computeCategoriaStatus({ gastoCents: c.totalCents, limitCents }),
      }
    }
  )

  // O botão "gerar contas do mês" só é útil quando o usuário tem fixas cadastradas.
  const temFixasCadastradas = isCasa && fixedAccounts.length > 0

  // Projeção de fechamento (Casa-only, Quick 261209-ju7). "hoje"/diasDecorridos/
  // mesEhAtual usam o relógio LOCAL (new Date()) — NÃO as datas @db.Date (que
  // vêm em UTC e "pulariam um dia" no Brasil). diasNoMes vem do month selecionado.
  const [anoSel, mesSel] = month.split('-').map(Number)
  const hoje = new Date()
  const diasNoMes = new Date(anoSel, mesSel, 0).getDate()
  const mesEhAtual =
    hoje.getFullYear() === anoSel && hoje.getMonth() + 1 === mesSel
  const diasDecorridos = mesEhAtual ? hoje.getDate() : diasNoMes
  const projecao: ResultadoProjecao | null = isCasa
    ? projetarFechamento({
        dinheiroMesCents,
        jaPagoCents: totalSpentCents,
        variavelPagoCents,
        faltaPagarCents: somaFaltaPagar(faltaPagarLinhas),
        diasDecorridos,
        diasNoMes,
        mesEhAtual,
      })
    : null

  return {
    dinheiroMesCents,
    totalSpentCents,
    restanteCents,
    categorySpending,
    weeklySpending,
    // Hero (Casa). No contexto empresa comprometido = totalSpent e possoGastar = 0.
    comprometidoCents,
    possoGastarCents,
    contasFixasCents: chips.contasFixasCents,
    jaPagoCents: chips.jaPagoCents,
    variavelCents: chips.variavelCents,
    // Bloco "Contas fixas" (10-02 / UAT Fase 10).
    contasFixasLinhas,
    temFixasCadastradas,
    // Bloco "Variável" (Fase 12): só categorias VARIAVEL com status vs. teto.
    variavelCategorias,
    // Projeção de fechamento (Casa-only). No contexto empresa projecao = null.
    projecao,
    mesEhAtual,
    diasDecorridos,
  }
}

/**
 * Carrega a "Renda familiar por origem" da Casa do mês (PL-05/D-04).
 *
 * Em paralelo: agrega as ENTRADAS da Casa por `origemEmpresaId` (service) e
 * busca as empresas do usuário (para nome + cor das linhas). Combina os dois
 * com a função pura `agruparRendaPorOrigem` (fonte única da ordenação e dos
 * rótulos — "Outras entradas"/"Empresa removida").
 *
 * Separado de `loadDashboardData` (que serve Casa e empresa): a renda familiar
 * é um conceito da Casa, então este loader só é chamado no ramo Casa da página.
 * A soma das linhas resultantes é igual ao "Dinheiro do mês" (getTotalEntradas).
 */
export async function loadRendaFamiliar(
  userId: string,
  month: string
): Promise<LinhaRendaPorOrigem[]> {
  const [rendaPorOrigem, empresas] = await Promise.all([
    getRendaPorOrigem(userId, month),
    getEmpresas(userId),
  ])

  const empresasMap = new Map<string, EmpresaInfo>(
    empresas.map((e) => [e.id, { nome: e.nome, cor: e.cor }])
  )

  return agruparRendaPorOrigem(rendaPorOrigem, empresasMap)
}
