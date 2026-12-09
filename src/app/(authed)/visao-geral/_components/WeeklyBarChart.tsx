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
  totalCents: number
}

interface WeeklyBarChartProps {
  data: WeekData[]
}

export function WeeklyBarChart({ data }: WeeklyBarChartProps) {
  const hasData = data.length > 0 && data.some((d) => d.totalCents > 0)

  return (
    <div className="rounded-card border border-border p-6 bg-card">
      <h2 className="text-xl font-semibold text-text-primary mb-4">Gastos por semana</h2>

      {!hasData ? (
        <Skeleton className="h-[200px] w-full animate-pulse" />
      ) : (
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={data}>
            <XAxis dataKey="week" tick={{ fontFamily: 'var(--font-sans)', fontSize: 12, fill: 'var(--color-text-secondary)' }} />
            <YAxis
              tickFormatter={(v: number) => formatBRL(v)}
              tick={{ fontFamily: 'var(--font-sans)', fontSize: 11, fill: 'var(--color-text-secondary)' }}
              width={90}
            />
            <Tooltip
              formatter={(v) => [formatBRL(Number(v ?? 0)), 'Gasto']}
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
