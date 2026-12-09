'use client'

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from 'recharts'
import { Skeleton } from '@/components/ui/skeleton'
import { formatBRL } from '@/lib/format'

interface WeekData {
  week: string
  startDay: number
  endDay: number
  totalCents: number
}

interface WeeklyBarChartProps {
  data: WeekData[]
  /** Mês abreviado pt-BR p/ o tooltip (ex.: 'dez'). */
  mesAbreviado: string
}

export function WeeklyBarChart({ data, mesAbreviado }: WeeklyBarChartProps) {
  const hasData = data.length > 0 && data.some((d) => d.totalCents > 0)

  // Mapa week → intervalo, p/ montar rótulo do eixo e tooltip.
  const rangeByWeek = new Map(data.map((d) => [d.week, d]))

  return (
    <div className="rounded-card border border-border p-6 bg-card">
      <h2 className="text-xl font-semibold text-text-primary mb-4">Gastos por semana</h2>

      {!hasData ? (
        <Skeleton className="h-[200px] w-full animate-pulse" />
      ) : (
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={data}>
            <XAxis
              dataKey="week"
              interval={0}
              tickFormatter={(week: string) => {
                const d = rangeByWeek.get(week)
                return d ? `${week} (${d.startDay}–${d.endDay})` : week
              }}
              tick={{ fontFamily: 'var(--font-sans)', fontSize: 10, fill: 'var(--color-text-secondary)' }}
            />
            <YAxis
              tickFormatter={(v: number) => formatBRL(v)}
              tick={{ fontFamily: 'var(--font-sans)', fontSize: 11, fill: 'var(--color-text-secondary)' }}
              width={90}
            />
            <Tooltip
              formatter={(v) => [formatBRL(Number(v ?? 0)), 'Gasto']}
              labelFormatter={(week) => {
                const key = String(week ?? '')
                const d = rangeByWeek.get(key)
                return d ? `${d.startDay} a ${d.endDay} de ${mesAbreviado}` : key
              }}
              contentStyle={{
                fontFamily: 'var(--font-mono)',
                background: 'var(--color-card)',
                border: '1px solid var(--color-border)',
                color: 'var(--color-text-primary)',
              }}
            />
            <Bar dataKey="totalCents" fill="var(--color-casa)" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      )}
    </div>
  )
}
