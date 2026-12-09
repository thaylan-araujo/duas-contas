'use client'
// src/app/(authed)/contas-fixas/_components/HistoricoMeta.tsx
// Histórico de movimentos de uma meta (Fase 36 — META-01, UI-SPEC §4).
// Lista aportes/retiradas do mais recente ao mais antigo (a ordem já vem do
// service). Busca via listarMovimentosMetaAction (escopado por userId na action,
// IDOR T-36-08). Carrega ao montar / quando goalId muda — reflete novos
// movimentos ao reabrir o dialog (sem realtime, aceitável pelo plano).
import { useEffect, useState, useTransition } from 'react'
import { format, parse } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { formatBRL } from '@/lib/format'
import {
  listarMovimentosMetaAction,
  type MovimentoMetaView,
} from '../_lib/actions'

interface HistoricoMetaProps {
  goalId: string
}

/** Formata a string ISO 'yyyy-MM-dd' como dd/mm/aaaa (sem drift de fuso). */
function formatISODate(iso: string): string {
  return format(parse(iso, 'yyyy-MM-dd', new Date()), 'dd/MM/yyyy', {
    locale: ptBR,
  })
}

export function HistoricoMeta({ goalId }: HistoricoMetaProps) {
  const [isPending, startTransition] = useTransition()
  const [movimentos, setMovimentos] = useState<MovimentoMetaView[]>([])
  const [erro, setErro] = useState('')

  useEffect(() => {
    setErro('')
    startTransition(async () => {
      const result = await listarMovimentosMetaAction(goalId)
      if (result.success) {
        setMovimentos(result.movimentos)
      } else {
        setMovimentos([])
        setErro(result.error)
      }
    })
  }, [goalId])

  if (isPending) {
    return <p className="text-sm text-text-secondary">Carregando…</p>
  }

  if (erro) {
    return (
      <p className="text-sm text-destructive" role="alert">
        {erro}
      </p>
    )
  }

  if (movimentos.length === 0) {
    return (
      <p className="text-sm text-text-secondary">Nenhum movimento ainda.</p>
    )
  }

  return (
    <ul className="space-y-2">
      {movimentos.map((m) => {
        const isAporte = m.tipo === 'APORTE'
        return (
          <li
            key={m.id}
            className="flex items-start justify-between gap-3 border-b border-border pb-2 last:border-0 last:pb-0"
          >
            <div className="min-w-0">
              <span
                className={`text-sm font-medium ${
                  isAporte ? 'text-positive' : 'text-destructive'
                }`}
              >
                {isAporte ? 'Aporte' : 'Retirada'}
              </span>
              <span className="ml-2 text-xs text-text-secondary">
                {formatISODate(m.date)}
              </span>
              {m.note && (
                <p className="mt-0.5 truncate text-xs text-text-secondary">
                  {m.note}
                </p>
              )}
            </div>
            <span
              className={`shrink-0 font-mono text-sm ${
                isAporte ? 'text-positive' : 'text-destructive'
              }`}
            >
              {isAporte ? '+' : '−'}
              {formatBRL(m.amountCents)}
            </span>
          </li>
        )
      })}
    </ul>
  )
}
