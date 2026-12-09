'use client'

// src/app/(authed)/visao-geral/_components/VariavelCategoryChart.tsx
// Bloco 🛒 Variável — "Por categoria" como GRÁFICO DE BARRAS HORIZONTAIS
// (Fase 12-04, UI-SPEC §3). Substitui a lista de texto (CategoriaTetoList) na
// Visão Geral. Uma barra por categoria VARIAVEL, ordenada por gasto desc (já vem
// ordenada do loader). Cor por ritmo: verde / âmbar / vermelho (estourou). Quando
// a categoria tem limite, mostra o limite como linha de referência e o rótulo
// "gasto / limite"; sem limite mostra só o gasto. É SÓ LEITURA e SÓ PRESENTACIONAL
// (não altera "posso gastar"). Recharts em client component — padrão do projeto.
import {
  BarChart,
  Bar,
  Cell,
  XAxis,
  YAxis,
  Tooltip,
  ReferenceLine,
  LabelList,
  ResponsiveContainer,
} from 'recharts'
import { formatBRL } from '@/lib/format'
import {
  faixaLimite,
  type FaixaLimite,
} from '@/app/(authed)/planejamento/_lib/acompanhamento'
import type { CategoriaAcompanhamento } from '@/app/(authed)/planejamento/_lib/loader'

/** Cores por faixa de alerta, mapeadas nos tokens do projeto (globals.css). */
// Via tokens do tema (adaptam claro/escuro automaticamente). Mesma faixa da
// lista de Limites (faixaLimite) — fonte única da cor.
const FAIXA_FILL: Record<FaixaLimite, string> = {
  ok: 'var(--color-casa)', // tranquilo / sem teto → azul neutro
  alerta: 'var(--color-warning)', // >=80% → amarelo de atenção
  estourou: 'var(--color-destructive)', // >=100% → vermelho
}

interface VariavelCategoryChartProps {
  categorias: CategoriaAcompanhamento[]
}

interface Row {
  categoryId: string
  name: string
  gastoCents: number
  limitCents: number | null
  faixa: FaixaLimite
}

export function VariavelCategoryChart({
  categorias,
}: VariavelCategoryChartProps) {
  const rows: Row[] = categorias.map((cat) => ({
    categoryId: cat.categoryId,
    name: cat.name,
    gastoCents: cat.gastoCents,
    limitCents: cat.limitCents,
    faixa: faixaLimite(cat.status),
  }))

  // Barra se estende até o maior dos dois (gasto ou limite) para a linha de
  // referência do limite caber mesmo quando ainda não estourou.
  const maiorLimite = rows.reduce(
    (max, r) => (r.limitCents !== null && r.limitCents > max ? r.limitCents : max),
    0
  )

  // Altura proporcional ao nº de categorias — mobile-friendly, mínimo confortável.
  const chartHeight = Math.max(rows.length * 56, 120)

  return (
    <section className="rounded-card border border-border bg-card p-6">
      <h2 className="mb-1 text-base font-semibold text-text-primary">
        Por categoria
      </h2>
      <p className="mb-4 text-xs font-sans text-text-secondary">
        Limite mensal é referência — nunca bloqueia um lançamento.
      </p>

      {rows.length === 0 ? (
        <p className="py-4 text-sm font-sans text-text-secondary">
          Nenhuma despesa da Casa neste mês ainda.
        </p>
      ) : (
        <>
          <ResponsiveContainer width="100%" height={chartHeight}>
            <BarChart
              layout="vertical"
              data={rows}
              margin={{ top: 4, right: 72, bottom: 4, left: 8 }}
            >
              <XAxis type="number" hide domain={[0, Math.max(maiorLimite, 1)]} />
              <YAxis
                type="category"
                dataKey="name"
                width={96}
                tick={{ fontFamily: 'var(--font-sans)', fontSize: 12, fill: 'var(--color-text-secondary)' }}
                tickLine={false}
                axisLine={false}
              />
              <Tooltip
                cursor={{ fill: 'var(--color-casa-light)' }}
                formatter={(v) => [formatBRL(Number(v ?? 0)), 'Gasto']}
                labelFormatter={(label, payload) => {
                  const row = payload?.[0]?.payload as Row | undefined
                  if (row?.limitCents != null) {
                    return `${row.name} — limite ${formatBRL(row.limitCents)}`
                  }
                  return `${label} — sem limite`
                }}
                contentStyle={{
                  fontFamily: 'var(--font-mono)',
                  background: 'var(--color-card)',
                  border: '1px solid var(--color-border)',
                  color: 'var(--color-text-primary)',
                }}
              />
              {/* Linha de referência por limite via barras individuais não é
                  nativa no Recharts; usamos ReferenceLine por categoria através
                  do rótulo "gasto / limite" abaixo + cor por ritmo. A linha
                  global de maior limite dá a escala; o rótulo textual carrega o
                  limite exato de cada categoria (mais legível no mobile). */}
              {maiorLimite > 0 && (
                <ReferenceLine
                  x={maiorLimite}
                  stroke="var(--color-text-secondary)"
                  strokeDasharray="4 3"
                  ifOverflow="extendDomain"
                />
              )}
              <Bar dataKey="gastoCents" radius={[0, 4, 4, 0]} barSize={20}>
                {rows.map((row) => (
                  <Cell key={row.categoryId} fill={FAIXA_FILL[row.faixa]} />
                ))}
                <LabelList
                  dataKey="gastoCents"
                  position="right"
                  formatter={(v) => formatBRL(Number(v ?? 0))}
                  style={{
                    fontFamily: 'var(--font-mono)',
                    fontSize: 11,
                    fill: '#0F1B2D',
                  }}
                />
              </Bar>
            </BarChart>
          </ResponsiveContainer>

          {/* Legenda textual "gasto / limite" por categoria — mobile-first e
              acessível (cor nunca é o único canal de informação). */}
          <ul className="mt-4 flex flex-col gap-1.5">
            {rows.map((row) => (
              <li
                key={row.categoryId}
                className="flex items-center justify-between gap-2 text-xs"
              >
                <span className="flex items-center gap-1.5 text-text-secondary">
                  <span
                    aria-hidden
                    className="inline-block h-2 w-2 shrink-0 rounded-full"
                    style={{ backgroundColor: FAIXA_FILL[row.faixa] }}
                  />
                  {row.name}
                </span>
                <span className="font-mono text-text-primary">
                  {row.limitCents != null
                    ? `${formatBRL(row.gastoCents)} / ${formatBRL(row.limitCents)}`
                    : `${formatBRL(row.gastoCents)} · sem limite`}
                </span>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  )
}
