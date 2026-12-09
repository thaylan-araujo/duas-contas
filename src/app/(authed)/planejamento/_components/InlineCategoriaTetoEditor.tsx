'use client'
// src/app/(authed)/planejamento/_components/InlineCategoriaTetoEditor.tsx
// Editor inline do limite de UMA categoria (D-03). Espelha o InlineCeilingEditor:
// botão que vira input, parse de R$ → cents, useTransition. Valor > 0 salva
// (saveCategoriaTetoAction); vazio/zero remove (clearCategoriaTetoAction).
// Fase 12: vocabulário "limite" (não "teto") — "Definir limite de <categoria>"
// quando sem limite; "Limite R$ X" quando definido.
import { useState, useTransition } from 'react'
import { X } from 'lucide-react'
import { Skeleton } from '@/components/ui/skeleton'
import { formatBRL } from '@/lib/format'
import { cn } from '@/lib/utils'
import {
  saveCategoriaTetoAction,
  clearCategoriaTetoAction,
} from '../_lib/actions'

interface InlineCategoriaTetoEditorProps {
  month: string // "YYYY-MM"
  categoryId: string
  /** Nome da categoria — compõe a microcopy "Definir limite de <categoria>". */
  categoryName: string
  /** Limite atual em cents, ou null quando a categoria não tem limite. */
  limitCents: number | null
}

export function InlineCategoriaTetoEditor({
  month,
  categoryId,
  categoryName,
  limitCents,
}: InlineCategoriaTetoEditorProps) {
  const [editing, setEditing] = useState(false)
  const [rawValue, setRawValue] = useState('')
  const [isPending, startTransition] = useTransition()

  function handleBlur() {
    setEditing(false)
    // Parse: mantém só dígitos, vírgula e ponto; vírgula → ponto; converte a cents.
    const cleaned = rawValue.replace(/[^0-9.,]/g, '').replace(',', '.')
    const parsed = parseFloat(cleaned)

    // Vazio ou zero → remover o limite (volta a "sem limite").
    if (rawValue.trim() === '' || isNaN(parsed) || parsed <= 0) {
      // Só chama a limpeza se já havia um limite (evita no-op desnecessário).
      if (limitCents !== null) {
        startTransition(async () => {
          await clearCategoriaTetoAction(month, categoryId)
        })
      }
      return
    }

    const newLimitCents = Math.round(parsed * 100)
    startTransition(async () => {
      await saveCategoriaTetoAction({ month, categoryId, limitCents: newLimitCents })
    })
  }

  if (isPending) {
    return <Skeleton className="h-11 w-28 animate-pulse" />
  }

  if (!editing) {
    // Classe base de pill (coesa com o app): alvo ≥44px, só tokens, dark-safe.
    const pillBase =
      'min-h-[44px] inline-flex items-center rounded-full border border-border bg-card px-4 text-sm font-medium transition-colors'

    // SEM limite: pill discreto que entra em edição.
    if (limitCents === null) {
      return (
        <button
          type="button"
          onClick={() => {
            setEditing(true)
            setRawValue('')
          }}
          className={cn(pillBase, 'text-text-secondary hover:border-casa hover:text-casa')}
        >
          {`Definir limite de ${categoryName}`}
        </button>
      )
    }

    // COM limite: pill de edição inline + botão de remover ao lado.
    return (
      <div className="inline-flex items-center gap-1">
        <button
          type="button"
          onClick={() => {
            setEditing(true)
            setRawValue('')
          }}
          className={cn(pillBase, 'font-mono text-casa hover:border-casa')}
        >
          {`Limite ${formatBRL(limitCents)}`}
        </button>
        <button
          type="button"
          aria-label={`Remover limite de ${categoryName}`}
          onClick={() => {
            startTransition(async () => {
              await clearCategoriaTetoAction(month, categoryId)
            })
          }}
          className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full text-text-secondary transition-colors hover:bg-destructive/10 hover:text-destructive"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    )
  }

  return (
    <input
      type="text"
      inputMode="decimal"
      className="min-h-[44px] w-28 border-b-2 border-casa bg-transparent font-mono text-sm font-medium focus:outline-none"
      value={rawValue}
      onChange={(e) => setRawValue(e.target.value)}
      onKeyDown={(e) => {
        if (e.key === 'Enter') {
          e.currentTarget.blur()
        }
      }}
      onBlur={handleBlur}
      autoFocus
      placeholder="0,00 (vazio remove)"
    />
  )
}
