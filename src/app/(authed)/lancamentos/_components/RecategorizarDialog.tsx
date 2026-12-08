'use client'
// src/app/(authed)/lancamentos/_components/RecategorizarDialog.tsx
// Dialog da recategorização em LOTE (Fase 19, Fatia 2 / USO-04). Mostra um Select
// com as categorias da Casa (empresaId === null) e aplica a escolha a todos os
// selecionados via o callback `onConfirm(categoryId)`. Casa-only; pt-BR; ≥44px.
// A action de lote (recategorizarLoteAction) é chamada pela TransactionList — este
// dialog só coleta a categoria e confirma.
import { useEffect, useState } from 'react'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Button } from '@/components/ui/button'
import type { Category } from '@prisma/client'

interface RecategorizarDialogProps {
  open: boolean
  onClose: () => void
  // Nº de lançamentos selecionados (só para o rótulo do botão).
  count: number
  categories: Category[]
  // Em andamento (useTransition da action, na TransactionList).
  pending?: boolean
  onConfirm: (categoryId: string) => void
}

export function RecategorizarDialog({
  open,
  onClose,
  count,
  categories,
  pending = false,
  onConfirm,
}: RecategorizarDialogProps) {
  // Só categorias da Casa compõem as opções (empresaId === null).
  const categoriasCasa = categories.filter((c) => c.empresaId === null)
  const [categoryId, setCategoryId] = useState<string>('')

  // Zera a escolha a cada abertura, para não "lembrar" a categoria anterior.
  useEffect(() => {
    if (open) setCategoryId('')
  }, [open])

  function handleConfirm() {
    if (!categoryId) return
    onConfirm(categoryId)
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(isOpen) => {
        if (!isOpen && !pending) onClose()
      }}
    >
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Recategorizar em lote</DialogTitle>
          <DialogDescription asChild>
            <p className="mt-1 text-sm text-text-secondary">
              Escolha a nova categoria para os lançamentos selecionados.
            </p>
          </DialogDescription>
        </DialogHeader>

        <div className="py-2">
          <Select value={categoryId} onValueChange={setCategoryId}>
            <SelectTrigger
              aria-label="Nova categoria"
              className="min-h-[44px] w-full"
            >
              <SelectValue placeholder="Selecione a categoria" />
            </SelectTrigger>
            <SelectContent>
              {categoriasCasa.map((c) => (
                <SelectItem key={c.id} value={c.id}>
                  {c.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <DialogFooter className="gap-2 sm:gap-0">
          <Button
            variant="outline"
            onClick={onClose}
            disabled={pending}
            className="min-h-[44px]"
          >
            Cancelar
          </Button>
          <Button
            onClick={handleConfirm}
            disabled={pending || !categoryId}
            aria-busy={pending}
            className="min-h-[44px]"
          >
            {pending ? 'Aplicando…' : `Aplicar a ${count} lançamento${count === 1 ? '' : 's'}`}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
