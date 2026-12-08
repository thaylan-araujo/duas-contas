'use client'
// src/app/(authed)/lancamentos/_components/BatchActionBar.tsx
// Barra de ações em LOTE (Fase 19, Fatia 2 / USO-04): pílula escura flutuante
// (fundo = --color-text-primary, texto branco — padrão do guia visual) que aparece
// quando há ao menos 1 lançamento selecionado. Mostra o contador em selo, a soma
// R$ dos selecionados (fonte mono) e 4 botões ≥44px: Marcar pago, Recategorizar,
// Excluir (com confirmação) e ✕ (Cancelar). Casa-only; pt-BR.
// As actions de lote são disparadas pela TransactionList via os callbacks abaixo —
// esta barra só é a UI (incluindo a confirmação de exclusão, no padrão DeleteDialog).
import { useState } from 'react'
import { Check, Tag, Trash2, X } from 'lucide-react'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { formatBRL } from '@/lib/format'

interface BatchActionBarProps {
  count: number
  somaCents: number
  // Em andamento (useTransition de alguma action de lote, na TransactionList).
  pending?: boolean
  onMarcarPago: () => void
  onRecategorizar: () => void
  onExcluir: () => void
  onCancelar: () => void
}

export function BatchActionBar({
  count,
  somaCents,
  pending = false,
  onMarcarPago,
  onRecategorizar,
  onExcluir,
  onCancelar,
}: BatchActionBarProps) {
  const [confirmarExcluir, setConfirmarExcluir] = useState(false)

  // Só aparece quando há seleção.
  if (count <= 0) return null

  const plural = count === 1 ? '' : 's'

  return (
    <>
      {/* Pílula escura flutuante: fixa, centralizada, acima do BottomNav no mobile. */}
      <div className="pointer-events-none fixed inset-x-0 bottom-20 z-40 flex justify-center px-4 lg:bottom-6">
        <div className="pointer-events-auto flex w-full max-w-2xl flex-col gap-3 rounded-2xl bg-[var(--color-text-primary)] px-4 py-3 text-white shadow-lg sm:flex-row sm:items-center sm:justify-between">
          {/* Contador em selo + soma R$ (mono) */}
          <div className="flex items-center justify-between gap-3 sm:justify-start">
            <span className="inline-flex items-center rounded-full bg-white/20 px-3 py-1 text-sm font-semibold">
              {count} selecionado{plural}
            </span>
            <span className="font-mono text-base font-semibold tabular-nums">
              {formatBRL(somaCents)}
            </span>
          </div>

          {/* Ações ≥44px */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onMarcarPago}
              disabled={pending}
              aria-busy={pending}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg bg-white/15 px-3 text-sm font-semibold text-white transition-colors hover:bg-white/25 disabled:opacity-60"
            >
              <Check size={16} aria-hidden="true" />
              Marcar pago
            </button>
            <button
              type="button"
              onClick={onRecategorizar}
              disabled={pending}
              aria-busy={pending}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg bg-white/15 px-3 text-sm font-semibold text-white transition-colors hover:bg-white/25 disabled:opacity-60"
            >
              <Tag size={16} aria-hidden="true" />
              Recategorizar
            </button>
            <button
              type="button"
              onClick={() => setConfirmarExcluir(true)}
              disabled={pending}
              aria-busy={pending}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg bg-red-500/90 px-3 text-sm font-semibold text-white transition-colors hover:bg-red-500 disabled:opacity-60"
            >
              <Trash2 size={16} aria-hidden="true" />
              Excluir
            </button>
            <button
              type="button"
              onClick={onCancelar}
              disabled={pending}
              aria-label="Cancelar seleção"
              className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg text-white/80 transition-colors hover:bg-white/15 hover:text-white disabled:opacity-60"
            >
              <X size={18} aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      {/* Confirmação de exclusão em lote (padrão DeleteDialog). */}
      <Dialog
        open={confirmarExcluir}
        onOpenChange={(isOpen) => {
          if (!isOpen && !pending) setConfirmarExcluir(false)
        }}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Excluir {count} lançamento{plural}?</DialogTitle>
            <DialogDescription asChild>
              <p className="mt-1 text-sm text-text-secondary">
                Esta ação não pode ser desfeita. Os lançamentos selecionados serão
                removidos permanentemente.
              </p>
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2 sm:gap-0">
            <Button
              variant="outline"
              onClick={() => setConfirmarExcluir(false)}
              disabled={pending}
              className="min-h-[44px]"
            >
              Manter lançamentos
            </Button>
            <Button
              variant="destructive"
              onClick={() => {
                setConfirmarExcluir(false)
                onExcluir()
              }}
              disabled={pending}
              aria-busy={pending}
              className="min-h-[44px]"
            >
              {pending ? 'Excluindo…' : `Excluir ${count} lançamento${plural}`}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
