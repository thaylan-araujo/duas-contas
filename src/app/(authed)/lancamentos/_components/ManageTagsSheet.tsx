'use client'
// src/app/(authed)/lancamentos/_components/ManageTagsSheet.tsx
// Sheet "Gerenciar tags" (Fase 34, Fatia 3) — espelha ManageCategoriesSheet, mas
// mais simples: lista de tags da Casa com RENOMEAR (inline) e EXCLUIR. Sem
// "Padrão"/toggle de tipo/split Casa×Empresa — tags são conceito só da Casa.
// Excluir remove a tag e os vínculos, mas NUNCA apaga lançamentos (service 34-01).
// pt-BR; >=44px; erro inline por id (nome duplicado → mensagem amigável da action).
import { useState, useTransition } from 'react'
import { Pencil, Trash2, Check, X } from 'lucide-react'
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from '@/components/ui/sheet'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { renameTagAction, deleteTagAction } from '../_lib/actions'
import type { Tag } from '@prisma/client'

interface ManageTagsSheetProps {
  tags: Tag[]
  open: boolean
  onClose: () => void
}

export function ManageTagsSheet({ tags, open, onClose }: ManageTagsSheetProps) {
  // Edição inline: qual tag está sendo renomeada + o nome em edição.
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editName, setEditName] = useState('')
  // Mensagens de erro inline por id da tag.
  const [errors, setErrors] = useState<Record<string, string>>({})

  const [isPending, startTransition] = useTransition()
  const [deletingId, setDeletingId] = useState<string | null>(null)

  function startEdit(tag: Tag) {
    setEditingId(tag.id)
    setEditName(tag.name)
    setErrors((prev) => ({ ...prev, [tag.id]: '' }))
  }

  function cancelEdit() {
    setEditingId(null)
    setEditName('')
  }

  function confirmEdit(id: string) {
    if (!editName.trim()) {
      setErrors((prev) => ({ ...prev, [id]: 'Nome não pode ser vazio.' }))
      return
    }

    startTransition(async () => {
      const result = await renameTagAction(null, { id, name: editName.trim() })
      if (result.success) {
        setEditingId(null)
        setEditName('')
        setErrors((prev) => ({ ...prev, [id]: '' }))
      } else {
        setErrors((prev) => ({ ...prev, [id]: result.error ?? 'Erro ao renomear.' }))
      }
    })
  }

  function handleDelete(id: string) {
    setDeletingId(id)
    setErrors((prev) => ({ ...prev, [id]: '' }))

    startTransition(async () => {
      const result = await deleteTagAction(id)
      setDeletingId(null)
      if (!result.success) {
        setErrors((prev) => ({ ...prev, [id]: result.error ?? 'Erro ao excluir.' }))
      }
    })
  }

  function renderTagRow(tag: Tag) {
    const isEditingThis = editingId === tag.id
    const isDeletingThis = deletingId === tag.id
    const error = errors[tag.id]

    return (
      <div key={tag.id} className="space-y-1">
        <div className="flex items-center gap-2 py-2">
          {isEditingThis ? (
            <>
              <Input
                type="text"
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') { e.preventDefault(); confirmEdit(tag.id) }
                  if (e.key === 'Escape') cancelEdit()
                }}
                className="flex-1 min-h-[44px] text-sm"
                maxLength={50}
                autoFocus
              />
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="min-h-[44px] min-w-[44px] text-positive"
                onClick={() => confirmEdit(tag.id)}
                disabled={isPending}
                aria-label="Confirmar edição"
              >
                <Check size={16} />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="min-h-[44px] min-w-[44px] text-text-secondary"
                onClick={cancelEdit}
                aria-label="Cancelar edição"
              >
                <X size={16} />
              </Button>
            </>
          ) : (
            <>
              <span className="flex-1 text-sm text-text-primary">{tag.name}</span>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="min-h-[44px] min-w-[44px] text-text-secondary hover:text-text-primary"
                onClick={() => startEdit(tag)}
                disabled={isPending || isDeletingThis}
                aria-label={`Renomear ${tag.name}`}
              >
                <Pencil size={16} />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="min-h-[44px] min-w-[44px] text-destructive hover:text-destructive"
                onClick={() => handleDelete(tag.id)}
                disabled={isPending || isDeletingThis}
                aria-label={`Excluir ${tag.name}`}
                aria-busy={isDeletingThis}
              >
                <Trash2 size={16} className={isDeletingThis ? 'opacity-50' : ''} />
              </Button>
            </>
          )}
        </div>

        {/* Erro inline abaixo da linha (ex.: nome duplicado) */}
        {error && (
          <p className="text-xs text-destructive" role="alert">
            {error}
          </p>
        )}
      </div>
    )
  }

  const content = (
    <div className="space-y-4 pb-6">
      {tags.length === 0 ? (
        <p className="text-sm text-text-secondary py-2">
          Você ainda não tem tags. Crie uma ao editar um lançamento.
        </p>
      ) : (
        <div className="divide-y divide-border">
          {tags.map((tag) => renderTagRow(tag))}
        </div>
      )}
    </div>
  )

  // Aviso pt-BR: excluir remove a tag dos lançamentos, mas não apaga os lançamentos.
  const aviso =
    'Excluir uma tag remove-a de todos os lançamentos, mas nenhum lançamento é apagado.'

  return (
    <Sheet open={open} onOpenChange={(isOpen) => { if (!isOpen) onClose() }}>
      {/* Mobile: bottom sheet */}
      <SheetContent
        side="bottom"
        className="lg:hidden max-h-[90vh] overflow-y-auto rounded-t-2xl"
      >
        <SheetHeader className="mb-6">
          <SheetTitle>Gerenciar tags</SheetTitle>
          <SheetDescription>{aviso}</SheetDescription>
        </SheetHeader>
        {content}
      </SheetContent>

      {/* Desktop: right sheet */}
      <SheetContent
        side="right"
        className="hidden lg:flex flex-col w-[420px] overflow-y-auto"
      >
        <SheetHeader className="mb-6">
          <SheetTitle>Gerenciar tags</SheetTitle>
          <SheetDescription>{aviso}</SheetDescription>
        </SheetHeader>
        {content}
      </SheetContent>
    </Sheet>
  )
}
