// src/app/(authed)/visao-geral/_components/MetasBloco.tsx
// Server Component — bloco "🎯 Metas" da Visão Geral da Casa (Fase 12, UI-SPEC §4).
// É SÓ ACOMPANHAMENTO (Fase 11, só-leitura): por meta mostra nome + barra de
// progresso (verde) + "guardado / alvo", reusando o PADRÃO da barra de GoalCard
// (pct = savedCents/targetCents, bg-casa; completa → bg-positive) — SEM os botões
// editar/excluir. Metas NÃO são subtraídas do "posso gastar". Link "Ver metas →"
// leva para /metas, preservando o contexto de mês/empresa como os demais links.
import Link from 'next/link'
import { formatBRL } from '@/lib/format'

/** Uma meta no shape mínimo p/ o bloco (mesmos campos que GoalCard consome). */
export interface MetaBlocoItem {
  id: string
  name: string
  targetCents: number
  savedCents: number
  deadline: string | null
}

interface MetasBlocoProps {
  metas: MetaBlocoItem[]
  /**
   * Sufixo de query (&month=…&empresaId=…) para preservar o contexto ativo no
   * link "Ver metas →", no mesmo molde dos outros links da Visão Geral.
   */
  verMetasHref: string
}

export function MetasBloco({ metas, verMetasHref }: MetasBlocoProps) {
  return (
    <section className="rounded-card border border-border bg-card p-6 shadow-sm">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-base font-semibold text-text-primary">🎯 Metas</h2>
        <Link
          href={verMetasHref}
          className="inline-flex min-h-[44px] items-center text-sm font-medium text-casa underline-offset-2 hover:underline"
        >
          Ver metas →
        </Link>
      </div>

      {metas.length === 0 ? (
        <p className="py-4 text-sm font-sans text-text-secondary">
          Nenhuma meta cadastrada ainda.
        </p>
      ) : (
        <ul className="flex flex-col gap-4">
          {metas.map((meta) => {
            const hasTarget = meta.targetCents > 0
            const completed = hasTarget && meta.savedCents >= meta.targetCents
            const pct = hasTarget
              ? Math.min(
                  100,
                  Math.round((meta.savedCents / meta.targetCents) * 100)
                )
              : 0

            return (
              <li key={meta.id} className="flex flex-col gap-1.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-sm font-medium text-text-primary">
                    {meta.name}
                  </span>
                  {completed && (
                    <span className="rounded-full bg-positive/10 px-2 py-0.5 text-xs text-positive">
                      Concluída
                    </span>
                  )}
                </div>

                {/* Barra de progresso (mesmo idioma de GoalCard, sem ações). */}
                <div
                  role="progressbar"
                  aria-valuenow={pct}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-label={`Progresso da meta ${meta.name}`}
                  className={`h-3 w-full overflow-hidden rounded-full bg-border ${
                    hasTarget
                      ? ''
                      : 'border border-dashed border-border bg-transparent'
                  }`}
                >
                  {hasTarget && (
                    <div
                      className={`h-full rounded-full ${
                        completed ? 'bg-positive' : 'bg-casa'
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  )}
                </div>

                <p className="font-mono text-sm text-text-primary">
                  {`${meta.savedCents > 0 ? formatBRL(meta.savedCents) : 'R$ 0,00'} / ${
                    hasTarget ? formatBRL(meta.targetCents) : 'sem alvo'
                  }`}
                </p>
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}
