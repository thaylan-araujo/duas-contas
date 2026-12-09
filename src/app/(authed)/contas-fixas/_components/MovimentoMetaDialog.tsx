'use client'
// src/app/(authed)/contas-fixas/_components/MovimentoMetaDialog.tsx
// Dialog reutilizável de aporte/retirada de uma meta (Fase 36 — META-01).
// Parametrizado por `tipo`: APORTE chama aportarMetaAction, RETIRADA chama
// retirarMetaAction. userId NUNCA vai no payload (T-36-05) — a action resolve da
// sessão. Erro de saldo ('Valor maior que o saldo da meta.') aparece inline e o
// dialog NÃO fecha (T-36-06). Em sucesso: toast verde Organiza+ (sonner).
import { useEffect, useState, useTransition } from 'react'
import { toast } from 'sonner'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { formatBRL } from '@/lib/format'
import { parseBRLInput } from '../_lib/money'
import { aportarMetaAction, retirarMetaAction } from '../_lib/actions'
import { HistoricoMeta } from './HistoricoMeta'

export type MovimentoTipo = 'APORTE' | 'RETIRADA'

interface MovimentoMetaDialogProps {
  open: boolean
  onClose: () => void
  goalId: string
  goalName: string
  savedCents: number
  tipo: MovimentoTipo
}

/** 'yyyy-MM-dd' de hoje (data local, sem drift de fuso). */
function todayISO(): string {
  const now = new Date()
  const y = now.getFullYear()
  const m = String(now.getMonth() + 1).padStart(2, '0')
  const d = String(now.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export function MovimentoMetaDialog({
  open,
  onClose,
  goalId,
  goalName,
  savedCents,
  tipo,
}: MovimentoMetaDialogProps) {
  const [isPending, startTransition] = useTransition()
  const [amountCents, setAmountCents] = useState(0)
  const [amountRaw, setAmountRaw] = useState('')
  const [date, setDate] = useState(todayISO())
  const [note, setNote] = useState('')
  const [errorMsg, setErrorMsg] = useState('')

  // Reseta o formulário ao (re)abrir.
  useEffect(() => {
    if (open) {
      setAmountCents(0)
      setAmountRaw('')
      setDate(todayISO())
      setNote('')
      setErrorMsg('')
    }
  }, [open])

  const isAporte = tipo === 'APORTE'
  const title = isAporte ? 'Aportar' : 'Retirar'
  const confirmLabel = isAporte ? 'Guardar' : 'Retirar'
  const preview = amountCents > 0 ? formatBRL(amountCents) : null

  function handleConfirm() {
    setErrorMsg('')
    const payload = { goalId, amountCents, date, note: note.trim() || undefined }
    startTransition(async () => {
      const result = isAporte
        ? await aportarMetaAction(null, payload)
        : await retirarMetaAction(null, payload)
      if (result.success) {
        toast.success(isAporte ? 'Aporte registrado' : 'Retirada registrada')
        onClose()
      } else {
        // Erro amigável inline (ex.: 'Valor maior que o saldo da meta.') — não fecha.
        setErrorMsg(result.error ?? 'Não foi possível registrar o movimento.')
      }
    })
  }

  return (
    <Dialog open={open} onOpenChange={(isOpen) => { if (!isOpen && !isPending) onClose() }}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription asChild>
            <p className="mt-1 text-sm text-text-secondary">
              {goalName} — saldo atual{' '}
              <span className="font-mono text-text-primary">{formatBRL(savedCents)}</span>
            </p>
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-2">
          <div className="space-y-1.5">
            <Label htmlFor="movimento-valor" className="text-sm font-medium text-text-primary">
              Valor
            </Label>
            <Input
              id="movimento-valor"
              type="text"
              inputMode="decimal"
              placeholder="0,00"
              className="min-h-[44px] font-mono"
              value={amountRaw}
              onChange={(e) => {
                setAmountRaw(e.target.value)
                setAmountCents(parseBRLInput(e.target.value))
              }}
            />
            {preview && (
              <p className="font-mono text-sm text-text-secondary">{preview}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="movimento-data" className="text-sm font-medium text-text-primary">
              Data
            </Label>
            <Input
              id="movimento-data"
              type="date"
              className="min-h-[44px] font-mono"
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="movimento-nota" className="text-sm font-medium text-text-primary">
              Nota (opcional)
            </Label>
            <Input
              id="movimento-nota"
              type="text"
              className="min-h-[44px]"
              value={note}
              onChange={(e) => setNote(e.target.value)}
            />
          </div>

          {errorMsg && (
            <p className="text-sm text-destructive" role="alert">{errorMsg}</p>
          )}
        </div>

        <section className="space-y-2 border-t border-border pt-4">
          <h3 className="text-sm font-medium text-text-primary">Histórico</h3>
          <HistoricoMeta goalId={goalId} />
        </section>

        <DialogFooter className="gap-2 sm:gap-0">
          <Button
            variant="outline"
            onClick={onClose}
            disabled={isPending}
            className="min-h-[44px]"
          >
            Cancelar
          </Button>
          <Button
            onClick={handleConfirm}
            disabled={isPending || amountCents <= 0}
            aria-busy={isPending}
            className="min-h-[44px]"
          >
            {isPending ? 'Salvando…' : confirmLabel}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
