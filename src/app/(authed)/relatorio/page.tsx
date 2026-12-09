// src/app/(authed)/relatorio/page.tsx
// Relatório mensal (Fatia 33-03 / VISFID-05) — Server Component Casa-only.
//
// Lê `user` (sessão authed — userId nunca vem do cliente, T-33-05) + `month` da
// query (default = mês atual) e carrega TUDO em paralelo (Promise.all), reusando
// as funções já validadas de visao-geral (getTotalEntradas/getTotalSpent/
// getCategorySpending — todas Casa, empresaId null por default) + a consulta nova
// getEvolucaoMensal (33-01). Renderiza os 4 blocos do padrão Organiza+:
//   1. Resumo — Receita (verde) / Despesa (vermelho) / Saldo (verde "sobrou" se
//      ≥ 0, vermelho "faltou" se < 0). Inline, sem recharts.
//   2. Entradas × Saídas — EntradasSaidasChart (33-02, client).
//   3. Gastos por categoria — MaioresGastosCard (reuso) com mostrarLink={false}.
//   4. Evolução dos meses — EvolucaoMensalChart (33-02, client).
// Casa-only (não passa empresaId) e escopado por userId (garantido pelas funções).
import { createSupabaseServerClient } from '@/lib/supabase/server'
import { formatBRL } from '@/lib/format'
// Seletor de mês (reuso de Lançamentos) — navega preservando a URL.
import { MonthSelector } from '@/app/(authed)/lancamentos/_components/MonthSelector'
// Funções de dados reusadas da Visão Geral (NÃO alteradas) — todas Casa.
import {
  getTotalEntradas,
  getTotalSpent,
  getCategorySpending,
} from '@/app/(authed)/visao-geral/_lib/service'
// Card "Maiores gastos" reusado (prop mostrarLink de 33-03 / Task 1).
import { MaioresGastosCard } from '@/app/(authed)/visao-geral/_components/MaioresGastosCard'
// Consulta nova (33-01) + gráficos (33-02).
import { getEvolucaoMensal } from './_lib/service'
import { EntradasSaidasChart } from './_components/EntradasSaidasChart'
import { EvolucaoMensalChart } from './_components/EvolucaoMensalChart'

// Cores semânticas por hex (tokens do globals.css) — usadas no style inline do
// Resumo (texto), onde classes dinâmicas não são práticas. Cor nunca é o único
// canal: as palavras "sobrou"/"faltou" acompanham o saldo.
const VERDE = 'var(--color-positive)' // receita / saldo positivo (adapta claro/escuro)
const VERMELHO = 'var(--color-destructive)' // despesa / saldo negativo

interface PageProps {
  searchParams: Promise<{ month?: string }>
}

export default async function RelatorioPage({ searchParams }: PageProps) {
  const { month } = await searchParams

  const supabase = await createSupabaseServerClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  const userId = user!.id
  const currentMonth = month ?? new Date().toISOString().slice(0, 7)

  // Carrega os dados em paralelo — Casa-only (empresaId default null), por userId.
  const [entradasCents, despesasCents, categorySpending, evolucao] =
    await Promise.all([
      getTotalEntradas(userId, currentMonth),
      getTotalSpent(userId, currentMonth),
      getCategorySpending(userId, currentMonth),
      getEvolucaoMensal(userId, 6, currentMonth),
    ])

  const saldoCents = entradasCents - despesasCents
  const positivo = saldoCents >= 0

  return (
    <div className="flex flex-col gap-6">
      {/* Topo — título + MonthSelector (reuso, ≥44px, preserva a URL). */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <h1 className="text-xl font-semibold text-text-primary">
          Relatório mensal
        </h1>
        <MonthSelector currentMonth={currentMonth} />
      </div>

      {/* 1 coluna no mobile · 2 colunas no desktop (grid). Respiro com gap-6. */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Bloco 1 — Resumo do mês (inline, sem recharts). */}
        <section className="rounded-card border border-border bg-card p-6">
          <h2 className="mb-4 text-base font-semibold text-text-primary">
            Resumo do mês
          </h2>
          <dl className="flex flex-col gap-4">
            <div className="flex items-baseline justify-between gap-2">
              <dt className="text-sm text-text-secondary">Receita</dt>
              <dd
                className="font-mono text-xl font-semibold"
                style={{ color: VERDE }}
              >
                {formatBRL(entradasCents)}
              </dd>
            </div>

            <div className="flex items-baseline justify-between gap-2">
              <dt className="text-sm text-text-secondary">Despesa</dt>
              <dd
                className="font-mono text-xl font-semibold"
                style={{ color: VERMELHO }}
              >
                {formatBRL(despesasCents)}
              </dd>
            </div>

            {/* Saldo — cor por sinal + microcópia "sobrou"/"faltou" (cor nunca
                é o único canal). */}
            <div className="flex items-baseline justify-between gap-2 border-t border-border pt-4">
              <dt className="text-sm text-text-secondary">Saldo</dt>
              <dd className="flex items-baseline gap-2">
                <span
                  className="font-mono text-2xl font-semibold"
                  style={{ color: positivo ? VERDE : VERMELHO }}
                >
                  {formatBRL(saldoCents)}
                </span>
                <span
                  className="text-sm"
                  style={{ color: positivo ? VERDE : VERMELHO }}
                >
                  {positivo ? 'sobrou' : 'faltou'}
                </span>
              </dd>
            </div>
          </dl>
        </section>

        {/* Bloco 2 — Entradas × Saídas (gráfico de barras, client). */}
        <EntradasSaidasChart
          entradasCents={entradasCents}
          despesasCents={despesasCents}
        />

        {/* Bloco 3 — Gastos por categoria (rosca + lista), link interno oculto. */}
        <MaioresGastosCard categorias={categorySpending} mostrarLink={false} />

        {/* Bloco 4 — Evolução dos últimos ~6 meses (receita vs despesa). */}
        <EvolucaoMensalChart pontos={evolucao} />
      </div>
    </div>
  )
}
