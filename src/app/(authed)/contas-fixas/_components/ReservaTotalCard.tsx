// src/app/(authed)/contas-fixas/_components/ReservaTotalCard.tsx
// Card "Reserva total" no topo de /metas (Fase 36 — META-01). Componente de
// apresentação puro (Server Component): só exibe os agregados calculados por
// computeReservaTotal (36-01). Σ guardado em destaque azul (token color-casa),
// Σ metas, nº de metas e barra geral de progresso + %. pt-BR, R$ 1.234,56.
import { formatBRL } from '@/lib/format'
import { computeReservaTotal, type ReservaGoalInput } from '../_lib/service'

interface ReservaTotalCardProps {
  goals: ReservaGoalInput[]
}

export function ReservaTotalCard({ goals }: ReservaTotalCardProps) {
  const { guardadoCents, metaCents, pct } = computeReservaTotal(goals)
  const hasMeta = metaCents > 0

  return (
    <section className="rounded-card border border-border bg-card p-6">
      <div className="mb-4">
        <h2 className="text-xl font-semibold text-text-primary">Reserva total</h2>
        <p className="mt-1 text-sm text-text-secondary">
          {goals.length} {goals.length === 1 ? 'meta' : 'metas'}
        </p>
      </div>

      <div className="flex items-end justify-between gap-2">
        <div className="flex flex-col gap-0.5">
          <span className="text-xs text-text-secondary">Guardado</span>
          <span className="font-mono text-2xl font-semibold text-casa">
            {formatBRL(guardadoCents)}
          </span>
        </div>
        <div className="flex flex-col items-end gap-0.5">
          <span className="text-xs text-text-secondary">meta total</span>
          <span className="font-mono text-text-primary">
            {hasMeta ? formatBRL(metaCents) : 'R$ [—]'}
          </span>
        </div>
      </div>

      {/* Barra geral — mesmo idioma visual da progressbar do GoalCard */}
      <div
        role="progressbar"
        aria-valuenow={pct}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label="Progresso da reserva total"
        className={`mt-4 h-2 w-full rounded-full bg-border ${hasMeta ? '' : 'border border-dashed border-border bg-transparent'}`}
      >
        {hasMeta && (
          <div
            className="h-full rounded-full bg-casa"
            style={{ width: `${pct}%` }}
          />
        )}
      </div>
      {hasMeta && (
        <p className="mt-2 text-sm text-text-secondary">
          {pct}% da meta total
        </p>
      )}
    </section>
  )
}
