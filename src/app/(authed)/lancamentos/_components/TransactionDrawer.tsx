'use client'
// src/app/(authed)/lancamentos/_components/TransactionDrawer.tsx
// Drawer de detalhes (Fase 19, Fatia 3 / USO-05): Sheet side="right" com o
// lançamento em LEITURA + (quando a linha vem de uma fixa PARCELADA) o navegador
// de parcelas. O rodapé REUSA os fluxos já existentes — nada de lógica de negócio
// nova aqui: marcarPagoAction / MarcarPagoDialog (a definir) / TransactionSheet
// (Editar) / DeleteDialog (Excluir). App Casa-only; pt-BR; ≥44px.
import { useState, useTransition } from 'react'
import { Check, Pencil, Trash2, ChevronRight } from 'lucide-react'
import { toast } from 'sonner'
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetFooter,
} from '@/components/ui/sheet'
import { formatBRL, formatDate } from '@/lib/format'
import { cn } from '@/lib/utils'
import { TransactionSheet } from './TransactionSheet'
import { DeleteDialog } from './DeleteDialog'
import { CategoriaIcone } from './CategoriaIcone'
import { seloEmAberto } from '../_lib/selo'
import { derivarParcela } from '../_lib/parcela-navegador'
import { marcarPagoAction } from '@/app/(authed)/visao-geral/_lib/actions'
import { MarcarPagoDialog } from '@/app/(authed)/visao-geral/_components/MarcarPagoDialog'
import { corDaTag } from '../_lib/tag-visual'
import type { Category, Tag } from '@prisma/client'

// Mesmo shape da linha (TransactionRow/List), incluindo os campos de parcela da
// fixa trazidos pelo loader estendido (Task 1).
export interface DrawerTransaction {
  id: string
  date: Date
  description: string
  amountCents: number
  type: 'ENTRADA' | 'SAIDA'
  empresaId: string | null // null = Casa
  categoryId: string
  notes?: string | null
  pairId: string | null
  category: Category
  // Tags atribuídas (Fase 34, Fatia 2) — vêm do include `tags: true` (34-01).
  tags: Tag[]
  status: 'PAGO' | 'EM_ABERTO'
  dueDate: Date | null
  estimatedCents: number | null
  fixedAccount: {
    isVariableAmount: boolean
    recorrencia: string
    totalParcelas: number | null
    parcelaInicioMonth: string | null
  } | null
}

interface TransactionDrawerProps {
  open: boolean
  onClose: () => void
  transaction: DrawerTransaction
  categories: Category[]
  // Tags disponíveis da Casa — repassadas à edição inline (TransactionSheet).
  tags: Tag[]
  empresaIdContexto?: string | null
}

export function TransactionDrawer({
  open,
  onClose,
  transaction,
  categories,
  tags,
  empresaIdContexto = null,
}: TransactionDrawerProps) {
  const [editOpen, setEditOpen] = useState(false)
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [marcarOpen, setMarcarOpen] = useState(false)
  const [pending, startTransition] = useTransition()

  const isEntrada = transaction.type === 'ENTRADA'
  const emAberto = transaction.status === 'EM_ABERTO'
  const ehADefinir =
    emAberto && (transaction.fixedAccount?.isVariableAmount ?? false)

  // Mês da linha 'YYYY-MM' lido em UTC — a data é @db.Date (meia-noite UTC);
  // ler em local puxava o dia 1º para o mês anterior no Brasil (UTC-3). O
  // navegador só aparece quando a fixa é PARCELADA e o mês cai na faixa [1..total].
  const mesDaLinha = `${transaction.date.getUTCFullYear()}-${String(
    transaction.date.getUTCMonth() + 1
  ).padStart(2, '0')}`
  const parcela = derivarParcela(transaction.fixedAccount, mesDaLinha)

  // Marcar pago: mesmo gate da Row — "a definir" abre o dialog (pede valor real),
  // o comum chama a action direto. Fecha o drawer ao quitar o comum.
  function handleMarcarPago() {
    if (ehADefinir) {
      setMarcarOpen(true)
    } else {
      startTransition(async () => {
        const result = await marcarPagoAction(transaction.id)
        // Toast de sucesso no client (Fase 35, Fatia 1) — só no success.
        if (result?.success) {
          toast.success('Marcado como pago')
        }
        onClose()
      })
    }
  }

  return (
    <>
      <Sheet
        open={open}
        onOpenChange={(isOpen) => {
          if (!isOpen && !pending) onClose()
        }}
      >
        <SheetContent
          side="right"
          className="flex w-full flex-col overflow-y-auto sm:max-w-md lg:w-[420px]"
        >
          <SheetHeader className="sr-only">
            <SheetTitle>Detalhes do lançamento</SheetTitle>
          </SheetHeader>

          <div className="flex flex-1 flex-col gap-5">
            {/* Rótulo pequeno do tipo (fiel ao "Despesa" do print 24) */}
            <p className="text-xs font-semibold uppercase tracking-wide text-text-secondary">
              {isEntrada ? 'Receita' : 'Despesa'}
            </p>

            {/* Descrição + valor grande + selo de vencimento */}
            <div className="flex flex-col gap-2">
              <p className="text-lg font-medium text-text-primary">
                {transaction.description}
              </p>
              <div className="flex flex-wrap items-center gap-3">
                <p
                  className={cn(
                    'font-mono text-3xl font-semibold',
                    isEntrada ? 'text-positive' : 'text-red-600'
                  )}
                >
                  {formatBRL(transaction.amountCents)}
                </p>
                {emAberto ? (
                  <span className="inline-flex items-center rounded-full bg-[var(--color-empresa-ambar-light)] px-2 py-0.5 text-xs font-semibold text-warning">
                    {transaction.dueDate
                      ? `Vence em ${formatDate(transaction.dueDate)}`
                      : seloEmAberto(transaction.type)}
                  </span>
                ) : (
                  <span className="inline-flex items-center rounded-full bg-positive/10 px-2 py-0.5 text-xs font-semibold text-positive">
                    Pago
                  </span>
                )}
              </div>
            </div>

            {/* Navegador de parcelas — só para fixa PARCELADA dentro da faixa */}
            {parcela && (
              <div className="rounded-card border border-border bg-bg p-4">
                <p className="text-sm font-semibold text-text-primary">
                  Parcela {parcela.numero} de {parcela.total}
                </p>
                <p className="mt-1 text-sm text-text-secondary">
                  {parcela.faltam === 0
                    ? 'última parcela'
                    : `faltam ${parcela.faltam}`}{' '}
                  · termina em {parcela.mesFinalLabel}
                </p>
              </div>
            )}

            {/* Linhas de detalhe em lista com divisórias (fiel ao print 24) */}
            <dl className="overflow-hidden rounded-card border border-border bg-bg">
              <div className="flex items-center justify-between gap-3 border-b border-border px-4 py-3 last:border-b-0">
                <dt className="text-sm text-text-secondary">Categoria</dt>
                <dd className="inline-flex items-center gap-2 text-sm text-text-primary">
                  <CategoriaIcone
                    categoryId={transaction.categoryId}
                    nome={transaction.category.name}
                  />
                  {transaction.category.name}
                  <ChevronRight
                    size={16}
                    aria-hidden="true"
                    className="text-text-secondary"
                  />
                </dd>
              </div>
              <div className="flex items-center justify-between gap-3 border-b border-border px-4 py-3 last:border-b-0">
                <dt className="text-sm text-text-secondary">Conta</dt>
                <dd className="inline-flex items-center gap-2">
                  <span className="inline-flex items-center rounded-full bg-casa-light px-2 py-0.5 text-xs text-casa">
                    Casa
                  </span>
                  <ChevronRight
                    size={16}
                    aria-hidden="true"
                    className="text-text-secondary"
                  />
                </dd>
              </div>
              <div className="flex items-center justify-between gap-3 border-b border-border px-4 py-3 last:border-b-0">
                <dt className="text-sm text-text-secondary">Data</dt>
                <dd className="inline-flex items-center gap-2 font-sans text-sm text-text-primary">
                  {formatDate(transaction.date)}
                  <ChevronRight
                    size={16}
                    aria-hidden="true"
                    className="text-text-secondary"
                  />
                </dd>
              </div>
              {/* Tags (Fase 34, Fatia 2): chips das tags do lançamento, ou "—"
                  quando nenhuma. Cor só apresentação (corDaTag). */}
              <div className="flex items-start justify-between gap-3 border-b border-border px-4 py-3 last:border-b-0">
                <dt className="text-sm text-text-secondary">Tags</dt>
                <dd className="flex max-w-[65%] flex-wrap items-center justify-end gap-1.5">
                  {transaction.tags.length === 0 ? (
                    <span className="text-sm text-text-secondary">—</span>
                  ) : (
                    transaction.tags.map((tag) => {
                      const cor = corDaTag(tag.color)
                      return (
                        <span
                          key={tag.id}
                          className={cn(
                            'inline-flex items-center rounded-full px-2 py-0.5 text-xs',
                            cor.bgLight,
                            cor.text
                          )}
                        >
                          {tag.name}
                        </span>
                      )
                    })
                  )}
                </dd>
              </div>
              {transaction.notes && (
                <div className="flex items-start justify-between gap-3 border-b border-border px-4 py-3 last:border-b-0">
                  <dt className="text-sm text-text-secondary">Observação</dt>
                  <dd className="max-w-[60%] text-right text-sm text-text-primary">
                    {transaction.notes}
                  </dd>
                </div>
              )}
            </dl>
          </div>

          {/* Rodapé de ações — reusa os fluxos existentes. ≥44px, pt-BR.
              Fiel ao print 24: "Marcar como paga" primário + Editar/Excluir em ícone. */}
          <SheetFooter className="mt-6 flex-row items-center gap-2 sm:flex-row sm:space-x-0">
            {emAberto && (
              <button
                type="button"
                onClick={handleMarcarPago}
                disabled={pending}
                aria-busy={pending}
                className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-lg bg-positive/10 px-3 text-sm font-semibold text-positive transition-colors hover:bg-positive/20 disabled:opacity-60"
              >
                <Check size={18} aria-hidden="true" />
                Marcar como paga
              </button>
            )}
            <button
              type="button"
              onClick={() => setEditOpen(true)}
              aria-label="Editar lançamento"
              className={cn(
                'flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-border text-text-primary transition-colors hover:bg-bg',
                !emAberto && 'flex-1 gap-1.5 px-3 text-sm font-medium'
              )}
            >
              <Pencil size={18} aria-hidden="true" />
              {!emAberto && 'Editar'}
            </button>
            <button
              type="button"
              onClick={() => setDeleteOpen(true)}
              aria-label="Excluir lançamento"
              className={cn(
                'flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg text-red-600 transition-colors hover:bg-red-50',
                !emAberto && 'flex-1 gap-1.5 px-3 text-sm font-medium'
              )}
            >
              <Trash2 size={18} aria-hidden="true" />
              {!emAberto && 'Excluir'}
            </button>
          </SheetFooter>
        </SheetContent>
      </Sheet>

      {/* Editar: abre o form completo (mesmo contexto de categorias da Row). */}
      <TransactionSheet
        open={editOpen}
        onClose={() => setEditOpen(false)}
        transaction={transaction}
        categories={categories}
        tags={tags}
        empresaIdContexto={transaction.empresaId ?? empresaIdContexto}
      />

      {/* Excluir: dialog existente (trata o par pró-labore via pairId). */}
      <DeleteDialog
        open={deleteOpen}
        onClose={() => {
          setDeleteOpen(false)
          onClose()
        }}
        transaction={{
          id: transaction.id,
          description: transaction.description,
          amountCents: transaction.amountCents,
          pairId: transaction.pairId,
        }}
      />

      {/* Marcar pago "a definir": dialog que pede o valor real. */}
      {marcarOpen && (
        <MarcarPagoDialog
          open={marcarOpen}
          onClose={() => {
            setMarcarOpen(false)
            onClose()
          }}
          transacao={{
            id: transaction.id,
            descricao: transaction.description,
            isVariableAmount: transaction.fixedAccount?.isVariableAmount ?? false,
            estimatedCents: transaction.estimatedCents,
          }}
        />
      )}
    </>
  )
}
