'use client'

// src/app/(authed)/relatorio/_components/EvolucaoMensalChart.tsx
// Bloco 4 do Relatório mensal (UI-SPEC §4 / VISFID-05). Mostra, num card
// Organiza+, a evolução Receita vs Despesa por mês dos últimos N meses
// (output de getEvolucaoMensal, 33-01). Barras agrupadas (discrição do builder,
// UI-SPEC "Fora do contrato"): verde = Receita, vermelho = Despesa. Eixo X com
// rótulo "Mês/AA" pt-BR via rotuloMesAno (helper puro de 33-01 — NÃO
// reimplementar). É SÓ APRESENTAÇÃO: os pontos chegam prontos por prop (loader
// da página, 33-03), em ordem cronológica (NÃO reordenar). Recharts em client
// component — padrão do projeto (WeeklyBarChart/VariavelCategoryChart).
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts'
import { formatBRL } from '@/lib/format'
import { rotuloMesAno, type PontoEvolucao } from '../_lib/evolucao'

// Cores semânticas por hex (recharts não lê classes Tailwind) — tokens do
// globals.css, nenhum token de cor novo.
const VERDE = 'var(--color-positive)' // receita (adapta claro/escuro)
const VERMELHO = 'var(--color-destructive)' // despesa

interface EvolucaoMensalChartProps {
  pontos: PontoEvolucao[]
}

export function EvolucaoMensalChart({ pontos }: EvolucaoMensalChartProps) {
  // Rótulo "Mês/AA" pt-BR por ponto (ordem cronológica já vem do loader).
  const dados = pontos.map((p) => ({ ...p, label: rotuloMesAno(p.month) }))
  const temDados = pontos.some(
    (p) => p.entradasCents > 0 || p.despesasCents > 0
  )

  return (
    <section className="rounded-card border border-border bg-card p-6">
      <h2 className="mb-4 text-base font-semibold text-text-primary">
        Evolução dos meses
      </h2>

      {!temDados ? (
        <p className="py-4 text-sm font-sans text-text-secondary">
          Ainda não há histórico suficiente para mostrar a evolução.
        </p>
      ) : (
        <ResponsiveContainer width="100%" height={240}>
          <BarChart data={dados} margin={{ top: 4, right: 8, bottom: 4, left: 8 }}>
            <XAxis
              dataKey="label"
              tick={{ fontFamily: 'var(--font-sans)', fontSize: 12, fill: 'var(--color-text-secondary)' }}
              tickLine={false}
              axisLine={false}
            />
            <YAxis
              tickFormatter={(v: number) => formatBRL(v)}
              tick={{ fontFamily: 'var(--font-sans)', fontSize: 11, fill: 'var(--color-text-secondary)' }}
              width={90}
            />
            <Tooltip
              formatter={(v, nome) => [formatBRL(Number(v ?? 0)), String(nome)]}
              contentStyle={{
                fontFamily: 'var(--font-mono)',
                background: 'var(--color-card)',
                border: '1px solid var(--color-border)',
                color: 'var(--color-text-primary)',
              }}
            />
            <Legend
              wrapperStyle={{ fontFamily: 'var(--font-sans)', fontSize: 12 }}
            />
            <Bar
              dataKey="entradasCents"
              name="Receita"
              fill={VERDE}
              radius={[4, 4, 0, 0]}
            />
            <Bar
              dataKey="despesasCents"
              name="Despesa"
              fill={VERMELHO}
              radius={[4, 4, 0, 0]}
            />
          </BarChart>
        </ResponsiveContainer>
      )}
    </section>
  )
}
