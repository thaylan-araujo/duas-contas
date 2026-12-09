import Link from 'next/link'
import { format } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { createSupabaseServerClient } from '@/lib/supabase/server'
import { loadDashboardData, loadRendaFamiliar } from './_lib/loader'
import { DashboardCards } from './_components/DashboardCards'
import { HeroPossoGastar } from './_components/HeroPossoGastar'
import { ContasFixasBloco } from './_components/ContasFixasBloco'
import { MetasBloco } from './_components/MetasBloco'
import { RendaFamiliarPorOrigem } from './_components/RendaFamiliarPorOrigem'
import type { LinhaRendaPorOrigem } from './_lib/renda-familiar'
// 🛒 Variável — GRÁFICO de barras por categoria VARIAVEL (VariavelCategoryChart)
// + GRÁFICO semanal (WeeklyBarChart, 4 semanas). Fase 12-04: os dois blocos de
// texto (CategoriaTetoList / GastoSemanalAuto) viraram gráficos aqui.
import { loadAcompanhamentoData } from '@/app/(authed)/planejamento/_lib/loader'
import { VariavelCategoryChart } from './_components/VariavelCategoryChart'
import { AvisoLimites } from './_components/AvisoLimites'
import { WeeklyBarChart } from './_components/WeeklyBarChart'
import type { AcompanhamentoData } from '@/app/(authed)/planejamento/_lib/loader'
// 🎯 Metas — goals carregadas pelo mesmo loader de /metas.
import { loadContasFixasData } from '@/app/(authed)/contas-fixas/_lib/loader'
// Seletor de mês (reaproveitado de Lançamentos) — preserva empresaId na URL.
import { MonthSelector } from '@/app/(authed)/lancamentos/_components/MonthSelector'
// 📂 Categorias p/ o "+ Novo lançamento" da barra de resumo (reuso de Lançamentos).
import { getCategories } from '@/app/(authed)/lancamentos/_lib/loader'
// 🔵 Fase 29 — fundações da Visão Geral fiel (prints 92/93): barra de resumo no
// topo (ResumoMesBar + olho + + Novo), cards colapsáveis (CardColapsavel), rosca
// "Maiores gastos" (MaioresGastosCard) e o provider do "ocultar valores".
import { ResumoMesBar } from './_components/ResumoMesBar'
import { CardColapsavel } from './_components/CardColapsavel'
import { MaioresGastosCard } from './_components/MaioresGastosCard'
import { OcultarValoresProvider } from './_components/OcultarValoresContext'
// 📈 Projeção do mês (Casa-only, Quick 261209-ju7) — card abaixo do "Posso gastar".
import { ProjecaoFechamentoCard } from './_components/ProjecaoFechamentoCard'

interface PageProps {
  searchParams: Promise<{ month?: string; empresaId?: string }>
}

/** Mês abreviado pt-BR a partir de 'YYYY-MM' (ex.: '2026-12' → 'dez'). */
function formatMesAbreviado(month: string): string {
  const [year, m] = month.split('-').map(Number)
  return format(new Date(year, m - 1, 1), 'MMM', { locale: ptBR }).replace(/\.$/, '')
}

export default async function VisaoGeralPage({ searchParams }: PageProps) {
  const { month, empresaId } = await searchParams

  const supabase = await createSupabaseServerClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  const userId = user!.id
  const currentMonth = month ?? new Date().toISOString().slice(0, 7)

  // Contexto ativo do ContaSelector global: Casa (null) ou empresa (id). EMPF-06.
  const empresaIdContexto: string | null = empresaId ?? null

  const isCasa = empresaIdContexto === null

  // Preserva o contexto de mês/empresa nos atalhos (links de navegação —
  // permitidos na Visão Geral, UI-SPEC). Contas fixas e Limites agora são páginas
  // próprias (quick 261209-dg9): deep-link direto, sem ?aba=, só preservando o mês.
  const contextParams = new URLSearchParams()
  if (month) contextParams.set('month', month)
  if (empresaId) contextParams.set('empresaId', empresaId)
  const contextSuffix = contextParams.toString()
    ? `?${contextParams.toString()}`
    : ''
  const editarContasFixasHref = `/contas-fixas${contextSuffix}`
  const definirLimitesHref = `/limites${contextSuffix}`
  const verMetasHref = `/metas${contextSuffix}`

  // A renda familiar por origem é um conceito da Casa (D-04): só carrega e só
  // renderiza no contexto Casa; no contexto de empresa a Visão Geral mostra o
  // acompanhamento da empresa (isEmpresa nos DashboardCards), não a renda.
  const [
    {
      dinheiroMesCents,
      totalSpentCents,
      restanteCents,
      categorySpending,
      comprometidoCents,
      possoGastarCents,
      contasFixasCents,
      variavelCents,
      jaPagoCents,
      contasFixasLinhas,
      temFixasCadastradas,
      variavelCategorias,
      projecao,
      mesEhAtual,
      diasDecorridos,
    },
    rendaFamiliar,
    acompanhamento,
    { goals },
    categories,
  ] = await Promise.all([
    loadDashboardData(userId, currentMonth, empresaIdContexto),
    isCasa
      ? loadRendaFamiliar(userId, currentMonth)
      : Promise.resolve<LinhaRendaPorOrigem[]>([]),
    // Quebra semanal com teto (GastoSemanalAuto) do bloco Variável — só na Casa.
    isCasa
      ? loadAcompanhamentoData(userId, currentMonth)
      : Promise.resolve<AcompanhamentoData | null>(null),
    // 🎯 Metas (mesmo loader de /metas) — só na Casa.
    isCasa
      ? loadContasFixasData(userId)
      : Promise.resolve<{
          goals: Awaited<ReturnType<typeof loadContasFixasData>>['goals']
        }>({ goals: [] }),
    // 📂 Categorias p/ o "+ Novo lançamento" da barra (reuso; sem cálculo novo).
    getCategories(userId),
  ])

  // ─── Contexto EMPRESA ────────────────────────────────────────────────────
  // A fidelidade ao Organizze é da Casa (Casa-only). No contexto de empresa
  // mantemos o comportamento simples atual (sem barra fiel, sem 2 colunas): só o
  // dashboard de acompanhamento da Casa (DashboardCards isEmpresa). Não quebra.
  if (!isCasa) {
    return (
      <div className="flex flex-col gap-6">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <h1 className="text-xl font-semibold text-text-primary">Visão Geral</h1>
          <MonthSelector currentMonth={currentMonth} />
        </div>

        <DashboardCards
          dinheiroMesCents={dinheiroMesCents}
          totalSpentCents={totalSpentCents}
          restanteCents={restanteCents}
          isEmpresa
        />
      </div>
    )
  }

  // ─── Contexto CASA — layout Organizze (prints 92/93) ───────────────────────
  // Topo: barra de resumo (Receita/Despesa + olho + + Novo). Abaixo: 2 colunas
  // (masonry via CSS columns) de cards no desktop, 1 coluna no mobile. Tudo
  // envolto no OcultarValoresProvider para o olho atuar na barra e nos cards.
  //
  // Dupla-moldura (interface_context): os blocos ContasFixasBloco /
  // VariavelCategoryChart / WeeklyBarChart / MetasBloco / RendaFamiliarPorOrigem
  // JÁ renderizam seu próprio <section rounded-card> com título. Para evitar
  // "card dentro de card", eles são posicionados DIRETAMENTE na coluna (cada um
  // aparece UMA vez, UM card, UM título, sem sombra) — SEM re-embrulhar no
  // CardColapsavel. O "Posso gastar" (HeroPossoGastar, hero azul sem título de
  // card branco) vira o 1º card da esquerda via CardColapsavel titulo="Posso
  // gastar" (decisão travada 08/12). "Maiores gastos" (MaioresGastosCard) já usa
  // o CardColapsavel internamente — não embrulhar de novo. Nenhuma lógica/dado
  // dos filhos é alterada.
  // Mês por extenso (ex.: "dezembro") para a frase da Projeção do mês — date-fns
  // + ptBR já importados no topo. O card é Casa-only (projecao != null).
  const [anoMes, mesMes] = currentMonth.split('-').map(Number)
  const mesPorExtenso = format(new Date(anoMes, mesMes - 1, 1), 'MMMM', {
    locale: ptBR,
  })

  return (
    <OcultarValoresProvider>
      <div className="flex flex-col gap-6">
        <div className="flex items-center justify-end">
          <MonthSelector currentMonth={currentMonth} />
        </div>

        {/* Topo — barra de resumo fiel ao print 92 (ResumoMesBar). */}
        <ResumoMesBar
          dinheiroMesCents={dinheiroMesCents}
          totalSpentCents={totalSpentCents}
          categories={categories}
          empresaIdContexto={empresaIdContexto}
        />

        {/* 2 colunas (masonry) no desktop · 1 coluna no mobile. `columns-*`
            quebra os cards entre colunas equilibrando a altura; `gap-6` e o
            `mb-6` de cada item dão muito respiro (UI-SPEC §3). A ordem lógica
            (DOM) preserva a leitura no mobile: Posso gastar primeiro. */}
        <div className="columns-1 gap-6 lg:columns-2">
          {/* ── Coluna esquerda ─────────────────────────────────────────── */}

          {/* Atenção aos limites — some sozinho quando não há alerta (null). */}
          <div className="mb-6 break-inside-avoid">
            <AvisoLimites categorias={variavelCategorias} />
          </div>

          {/* Posso gastar — 1º card (hero azul dentro do CardColapsavel). */}
          <div className="mb-6 break-inside-avoid">
            <CardColapsavel titulo="Posso gastar">
              <HeroPossoGastar
                possoGastarCents={possoGastarCents}
                comprometidoCents={comprometidoCents}
                dinheiroMesCents={dinheiroMesCents}
                contasFixasCents={contasFixasCents}
                variavelCents={variavelCents}
                jaPagoCents={jaPagoCents}
              />
            </CardColapsavel>
          </div>

          {/* Projeção do mês — logo abaixo do "Posso gastar" (Casa-only). */}
          {projecao && (
            <div className="mb-6 break-inside-avoid">
              <ProjecaoFechamentoCard
                projecaoFechamentoCents={projecao.projecaoFechamentoCents}
                mesEhAtual={mesEhAtual}
                diasDecorridos={diasDecorridos}
                mesPorExtenso={mesPorExtenso}
              />
            </div>
          )}

          {/* Maiores gastos — rosca + lista (já é um CardColapsavel). */}
          <div className="mb-6 break-inside-avoid">
            <MaioresGastosCard categorias={categorySpending} />
          </div>

          {/* Despesas a pagar — ContasFixasBloco (readOnly) já é um card próprio.
              "Gerir contas →" discreto logo abaixo (como hoje). */}
          <div className="mb-6 break-inside-avoid">
            <div className="flex flex-col gap-2">
              <ContasFixasBloco
                month={currentMonth}
                linhas={contasFixasLinhas}
                temFixasCadastradas={temFixasCadastradas}
                readOnly
              />
              <Link
                href={editarContasFixasHref}
                className="inline-flex min-h-[44px] items-center self-start text-sm font-medium text-casa underline-offset-2 hover:underline"
              >
                Gerir contas →
              </Link>
            </div>
          </div>

          {/* Variável e limites + semanal — cada gráfico já é um card próprio.
              "Definir limites →" discreto (como hoje). */}
          <div className="mb-6 break-inside-avoid">
            <div className="flex flex-col gap-2">
              <VariavelCategoryChart categorias={variavelCategorias} />
              <Link
                href={definirLimitesHref}
                className="inline-flex min-h-[44px] items-center self-start text-sm font-medium text-casa underline-offset-2 hover:underline"
              >
                Definir limites →
              </Link>
              {acompanhamento && (
                <WeeklyBarChart
                  mesAbreviado={formatMesAbreviado(currentMonth)}
                  data={acompanhamento.semanas.map((semana, i) => ({
                    week: `Sem ${i + 1}`,
                    startDay: semana.dayRange.startDay,
                    endDay: semana.dayRange.endDay,
                    totalCents: semana.categorias.reduce(
                      (sum, c) => sum + c.totalCents,
                      0
                    ),
                  }))}
                />
              )}
            </div>
          </div>

          {/* Metas — MetasBloco já é um card próprio (título + "Ver metas →"). */}
          <div className="mb-6 break-inside-avoid">
            <MetasBloco metas={goals} verMetasHref={verMetasHref} />
          </div>

          {/* Renda familiar por origem — card próprio. */}
          <div className="mb-6 break-inside-avoid">
            <RendaFamiliarPorOrigem linhas={rendaFamiliar} />
          </div>
        </div>
      </div>
    </OcultarValoresProvider>
  )
}
