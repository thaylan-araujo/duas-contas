'use client'
// src/app/(authed)/contas-fixas/_components/GoalCard.tsx
import { useState } from 'react'
import { Pencil, Trash2 } from 'lucide-react'
import { format, parse } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { Button } from '@/components/ui/button'
import { formatBRL } from '@/lib/format'
import { computeGoalMonthly } from '../_lib/service'
import {
  computeFaltaEEstado,
  computeRitmoPrazo,
  computeProjecaoRitmo,
  type RitmoStatus,
} from '../_lib/metas-insights'
import { GoalSheet, type ExistingGoal } from './GoalSheet'
import { DeleteEntityDialog } from './DeleteEntityDialog'
import { MovimentoMetaDialog, type MovimentoTipo } from './MovimentoMetaDialog'

interface GoalCardProps {
  goal: ExistingGoal
}

/** "2027-11" → "novembro de 2027" (pt-BR). Só chamado quando há deadline. */
function formatMesAno(yyyyMM: string): string {
  const d = parse(yyyyMM, 'yyyy-MM', new Date())
  return format(d, "MMMM 'de' yyyy", { locale: ptBR })
}

/** dd/MM a partir dos componentes UTC (regra de fuso — @db.Date é meia-noite UTC). */
function formatDiaMesUTC(date: Date): string {
  const d = new Date(date)
  const dd = String(d.getUTCDate()).padStart(2, '0')
  const mm = String(d.getUTCMonth() + 1).padStart(2, '0')
  return `${dd}/${mm}`
}

/** Classes de token por status de ritmo (cor NUNCA é único canal — sempre texto). */
const RITMO_META: Record<
  Exclude<RitmoStatus, 'na'>,
  { label: string; classes: string }
> = {
  no_ritmo: { label: 'No ritmo', classes: 'bg-positive/10 text-positive' },
  adiantada: { label: 'Adiantada', classes: 'bg-casa/10 text-casa' },
  atrasada: { label: 'Atrasada', classes: 'bg-warning/10 text-warning' },
}

export function GoalCard({ goal }: GoalCardProps) {
  const [editing, setEditing] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [movimento, setMovimento] = useState<MovimentoTipo | null>(null)

  const now = new Date()
  const hasTarget = goal.targetCents > 0

  // (1) Faltam + % + estado.
  const { faltamCents, pct, estado } = computeFaltaEEstado(
    {
      targetCents: goal.targetCents,
      savedCents: goal.savedCents,
      deadline: goal.deadline,
    },
    now
  )
  const completed = estado === 'concluida'

  // "Guardar por mês" só faz sentido em andamento com prazo futuro.
  const monthly = computeGoalMonthly(
    {
      targetCents: goal.targetCents,
      savedCents: goal.savedCents,
      deadline: goal.deadline,
    },
    now
  )

  // (2) Ritmo vs prazo.
  const ritmo = computeRitmoPrazo(
    {
      targetCents: goal.targetCents,
      savedCents: goal.savedCents,
      deadline: goal.deadline,
      createdAt: goal.createdAt,
    },
    now
  )

  // (3) Último movimento inline (histórico completo segue nos diálogos).
  const ultimo = goal.movements.length > 0 ? goal.movements[0] : null

  // (4) Projeção pelo ritmo real de aportes.
  const projecao = computeProjecaoRitmo(
    goal.movements,
    { savedCents: goal.savedCents, targetCents: goal.targetCents },
    now
  )

  const faltamTexto = `Faltam ${formatBRL(faltamCents)} (${pct}%)`

  return (
    <>
      <div className="group relative flex min-h-[160px] flex-col gap-4 rounded-card border border-border bg-card p-6">
        {/* Header: name + badge de ritmo + actions */}
        <div className="flex items-start justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            {goal.icon && (
              <span className="text-xl leading-none" aria-hidden="true">
                {goal.icon}
              </span>
            )}
            <h3 className="text-xl font-semibold text-text-primary">{goal.name}</h3>
            {completed && (
              <span className="rounded-full bg-positive/10 px-2 py-0.5 text-xs text-positive">
                Concluída
              </span>
            )}
            {ritmo.status !== 'na' && (
              <span
                className={`rounded-full px-2 py-0.5 text-xs font-medium ${RITMO_META[ritmo.status].classes}`}
              >
                {RITMO_META[ritmo.status].label}
              </span>
            )}
          </div>
          <div className="flex items-center gap-1 opacity-0 transition-opacity group-hover:opacity-100 focus-within:opacity-100">
            <button
              type="button"
              aria-label={`Editar ${goal.name}`}
              onClick={() => setEditing(true)}
              className="flex h-11 w-11 items-center justify-center rounded-lg text-text-secondary hover:bg-bg"
            >
              <Pencil size={16} aria-hidden="true" />
            </button>
            <button
              type="button"
              aria-label={`Excluir ${goal.name}`}
              onClick={() => setDeleting(true)}
              className="flex h-11 w-11 items-center justify-center rounded-lg text-red-600 hover:bg-bg"
            >
              <Trash2 size={16} aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Guardado / meta — rótulo cinza em cima, valor mono embaixo (hierarquia) */}
        <div className="flex items-end justify-between gap-2">
          <div className="flex flex-col gap-0.5">
            <span className="text-xs text-text-secondary">Guardado</span>
            <span className="font-mono text-text-primary">
              {formatBRL(goal.savedCents)}
            </span>
          </div>
          <div className="flex flex-col items-end gap-0.5">
            <span className="text-xs text-text-secondary">meta</span>
            <span className="font-mono text-text-primary">
              {hasTarget ? formatBRL(goal.targetCents) : '—'}
            </span>
          </div>
        </div>

        {/* Progress bar (manual idiom from CategorySpendingBars) */}
        <div
          role="progressbar"
          aria-valuenow={pct}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={`Progresso da meta ${goal.name}`}
          className={`h-2 w-full rounded-full bg-border ${hasTarget ? '' : 'border border-dashed border-border bg-transparent'}`}
        >
          {hasTarget && (
            <div
              className={`h-full rounded-full ${completed ? 'bg-positive' : 'bg-casa'}`}
              style={{ width: `${pct}%` }}
            />
          )}
        </div>

        {/* Mensagem derivada do estado — nunca placeholders crus de valor/prazo */}
        <div className="mt-auto flex flex-col gap-1 text-sm">
          {estado === 'sem_valor' && (
            <p className="text-text-secondary">
              Defina um valor para acompanhar o progresso
            </p>
          )}

          {estado === 'concluida' && (
            <p className="font-medium text-positive">Meta concluída</p>
          )}

          {estado === 'sem_prazo' && (
            <>
              <p className="text-text-primary">{faltamTexto}</p>
              <p className="text-text-secondary">
                Defina um prazo para ver quanto guardar por mês
              </p>
            </>
          )}

          {estado === 'prazo_vencido' && (
            <>
              <p className="font-medium text-warning">Prazo vencido</p>
              <p className="text-text-primary">{faltamTexto}</p>
            </>
          )}

          {estado === 'em_andamento' && (
            <>
              <p className="text-text-primary">{faltamTexto}</p>
              {monthly !== null && goal.deadline && (
                <p className="text-text-secondary">
                  Guardar{' '}
                  <span className="font-mono text-text-primary">
                    {formatBRL(monthly)}
                  </span>{' '}
                  por mês para chegar em {formatMesAno(goal.deadline)}
                </p>
              )}
            </>
          )}

          {/* (4) Projeção pelo ritmo real */}
          {projecao !== null && (
            <p className="text-text-secondary">
              No seu ritmo, você chega em {formatMesAno(projecao)}
            </p>
          )}

          {/* (3) Último movimento inline */}
          {ultimo && (
            <p className="text-text-secondary">
              Último:{' '}
              <span
                className={`font-mono ${ultimo.tipo === 'APORTE' ? 'text-positive' : 'text-destructive'}`}
              >
                {ultimo.tipo === 'APORTE' ? '+' : '−'}
                {formatBRL(ultimo.amountCents)}
              </span>{' '}
              · {formatDiaMesUTC(ultimo.date)}
            </p>
          )}
        </div>

        {/* Ações: Aportar / Retirar (≥44px) */}
        <div className="flex gap-2">
          <Button
            variant="default"
            onClick={() => setMovimento('APORTE')}
            className="min-h-[44px] flex-1"
          >
            Aportar
          </Button>
          <Button
            variant="outline"
            onClick={() => setMovimento('RETIRADA')}
            disabled={goal.savedCents === 0}
            className="min-h-[44px] flex-1"
          >
            Retirar
          </Button>
        </div>
      </div>

      <GoalSheet open={editing} onClose={() => setEditing(false)} goal={goal} />
      <DeleteEntityDialog
        open={deleting}
        onClose={() => setDeleting(false)}
        kind="goal"
        id={goal.id}
        name={goal.name}
      />
      {movimento !== null && (
        <MovimentoMetaDialog
          open={movimento !== null}
          onClose={() => setMovimento(null)}
          goalId={goal.id}
          goalName={goal.name}
          savedCents={goal.savedCents}
          tipo={movimento}
        />
      )}
    </>
  )
}
