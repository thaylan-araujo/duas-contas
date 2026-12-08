import Link from 'next/link'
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
import { WeeklyBarChart } from './_components/WeeklyBarChart'
import type { AcompanhamentoData } from '@/app/(authed)/planejamento/_lib/loader'
// 🎯 Metas — goals carregadas pelo mesmo loader de /metas.
import { loadContasFixasData } from '@/app/(authed)/contas-fixas/_lib/loader'
// Seletor de mês (reaproveitado de Lançamentos) — preserva empresaId na URL.
import { MonthSelector } from '@/app/(authed)/lancamentos/_components/MonthSelector'

interface PageProps {
  searchParams: Promise<{ month?: string; empresaId?: string }>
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

  // Preserva o contexto de mês/empresa nos atalhos para a aba de edição em
  // Lançamentos (links de navegação — permitidos na Visão Geral, UI-SPEC).
  const contextParams = new URLSearchParams()
  if (month) contextParams.set('month', month)
  if (empresaId) contextParams.set('empresaId', empresaId)
  const contextSuffix = contextParams.toString()
    ? `&${contextParams.toString()}`
    : ''
  const editarContasFixasHref = `/lancamentos?aba=contas-fixas${contextSuffix}`
  // Contrato de deep-link renomeado (UI-SPEC §3): a aba passa a se chamar
  // "limites" em 12-03; ambos os planos usam a mesma string ?aba=limites.
  const definirLimitesHref = `/lancamentos?aba=limites${contextSuffix}`
  const verMetasHref = `/metas${contextSuffix ? `?${contextSuffix.slice(1)}` : ''}`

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
    },
    rendaFamiliar,
    acompanhamento,
    { goals },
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
  ])

  // categorySpending já é computado por getCategorySpending e devolvido pelo
  // loader; a partir daqui passa a ser destructurado (deixa de ser dado morto).
  // Consumido em 29-03 (rosca "Maiores gastos") / recomposição em 29-04 — ainda
  // não renderizado nesta fatia (fundação), por isso a referência inócua abaixo.
  void categorySpending

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <h1 className="text-xl font-semibold text-text-primary">Visão Geral</h1>
        <MonthSelector currentMonth={currentMonth} />
      </div>

      {isCasa && (
        <HeroPossoGastar
          possoGastarCents={possoGastarCents}
          comprometidoCents={comprometidoCents}
          dinheiroMesCents={dinheiroMesCents}
          contasFixasCents={contasFixasCents}
          variavelCents={variavelCents}
          jaPagoCents={jaPagoCents}
        />
      )}

      {/* 📄 Contas (UI-SPEC §2) — status + vencimento, SEM barra de limite.
          Modo leitura (readOnly): sem botões de ação; a edição fica em Lançamentos. */}
      {isCasa && (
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
      )}

      {/* 🛒 Variável (UI-SPEC §3) — GRÁFICO de barras por categoria VARIAVEL
          (VariavelCategoryChart): gasto/limite com cor por ritmo (verde/âmbar/
          vermelho), vindo do leitor dedicado getVariavelCategorySpending
          (variavelCategorias do loader). Abaixo, o GRÁFICO semanal
          (WeeklyBarChart, 4 semanas) — ÚNICA representação semanal da Visão Geral
          (substitui a lista GastoSemanalAuto). Tudo só-leitura (Fase 11). */}
      {isCasa && (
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
              data={acompanhamento.semanas.map((semana) => ({
                week: semana.label,
                totalCents: semana.categorias.reduce(
                  (sum, c) => sum + c.totalCents,
                  0
                ),
              }))}
            />
          )}
        </div>
      )}

      {/* 🎯 Metas (UI-SPEC §4) — só acompanhamento, NÃO subtraído do posso gastar. */}
      {isCasa && <MetasBloco metas={goals} verMetasHref={verMetasHref} />}

      <DashboardCards
        dinheiroMesCents={dinheiroMesCents}
        totalSpentCents={totalSpentCents}
        restanteCents={restanteCents}
        isEmpresa={empresaIdContexto !== null}
      />

      {isCasa && <RendaFamiliarPorOrigem linhas={rendaFamiliar} />}

      {/* UI-SPEC §5: no máximo UM gráfico por categoria. O bloco 🛒 Variável já é
          esse gráfico (VariavelCategoryChart), então o CategorySpendingBars do
          rodapé (que duplicava a visão por categoria) foi REMOVIDO (12-04).
          A única representação semanal é o WeeklyBarChart dentro do bloco
          Variável — sem semanal duplicado. */}
    </div>
  )
}
