'use client'
// src/app/(authed)/lancamentos/_components/TransactionDrawer.tsx
// Drawer de detalhes (Fase 19, Fatia 3 / USO-05): Sheet side="right" com o
// lançamento em LEITURA + (quando a linha vem de uma fixa PARCELADA) o navegador
// de parcelas. O rodapé REUSA os fluxos já existentes — nada de lógica de negócio
// nova aqui: marcarPagoAction / MarcarPagoDialog (a definir) / TransactionSheet
// (Editar) / DeleteDialog (Excluir). App Casa-only; pt-BR; ≥44px.
import { useState, useTransition } from 'react'
import { format } from 'date-fns'
import { Check, Pencil, Trash2 } from 'lucide-react'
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
import type { Category } from '@prisma/client'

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
  empresaIdContexto?: string | null
}

export function TransactionDrawer({
  open,
  onClose,
  transaction,
  categories,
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

  // Mês da linha 'YYYY-MM' via date-fns (nunca UTC/toISOString — evita drift de
  // timezone no dia 1º). O navegador só aparece quando a fixa é PARCELADA e o mês
  // cai dentro da faixa [1..total].
  const mesDaLinha = format(transaction.date, 'yyyy-MM')
  const parcela = derivarParcela(transaction.fixedAccount, mesDaLinha)

  // Marcar pago: mesmo gate da Row — "a definir" abre o dialog (pede valor real),
  // o comum chama a action direto. Fecha o drawer ao quitar o comum.
  function handleMarcarPago() {
    if (ehADefinir) {
      setMarcarOpen(true)
    } else {
      startTransition(async () => {
        await marcarPagoAction(transaction.id)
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
          <SheetHeader className="mb-4">
            <SheetTitle>Detalhes do lançamento</SheetTitle>
          </SheetHeader>

          <div className="flex flex-1 flex-col gap-5">
            {/* Tipo (selo) */}
            <div>
              <span
                className={cn(
                  'inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium',
                  isEntrada
                    ? 'bg-positive/10 text-positive'
                    : 'bg-red-50 text-red-600'
                )}
              >
                {isEntrada ? 'ENTRADA' : 'SAÍDA'}
              </span>
            </div>

            {/* Descrição */}
            <p className="text-lg font-medium text-text-primary">
              {transaction.description}
            </p>

            {/* Valor grande (mono, cor por tipo) */}
            <p
              className={cn(
                'font-mono text-3xl font-semibold',
                isEntrada ? 'text-positive' : 'text-red-600'
              )}
            >
              {formatBRL(transaction.amountCents)}
            </p>

            {/* Status + vencimento */}
            <div className="flex flex-wrap items-center gap-2">
              {emAberto ? (
                <span className="inline-flex items-center rounded-full bg-[var(--color-empresa-ambar-light)] px-2 py-0.5 text-xs font-semibold text-warning">
                  {seloEmAberto(transaction.type)}
                </span>
              ) : (
                <span className="inline-flex items-center rounded-full bg-positive/10 px-2 py-0.5 text-xs font-semibold text-positive">
                  Pago
                </span>
              )}
              {emAberto && transaction.dueDate && (
                <span className="font-sans text-xs text-text-secondary">
                  Vence {formatDate(transaction.dueDate)}
                </span>
              )}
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

            {/* Grade de detalhes em leitura */}
            <dl className="flex flex-col gap-4 border-t border-border pt-4">
              <div className="flex items-center justify-between gap-3">
                <dt className="text-sm text-text-secondary">Categoria</dt>
                <dd className="inline-flex items-center gap-2 text-sm text-text-primary">
                  <CategoriaIcone
                    categoryId={transaction.categoryId}
                    nome={transaction.category.name}
                  />
                  {transaction.category.name}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-sm text-text-secondary">Data</dt>
                <dd className="font-sans text-sm text-text-primary">
                  {formatDate(transaction.date)}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-sm text-text-secondary">Conta</dt>
                <dd>
                  <span className="inline-flex items-center rounded-full bg-casa-light px-2 py-0.5 text-xs text-casa">
                    Casa
                  </span>
                </dd>
              </div>
            </dl>
          </div>

          {/* Rodapé de ações — reusa os fluxos existentes. ≥44px, pt-BR. */}
          <SheetFooter className="mt-6 flex-col gap-2 sm:flex-col sm:space-x-0">
            {emAberto && (
              <button
                type="button"
                onClick={handleMarcarPago}
                disabled={pending}
                aria-busy={pending}
                className="inline-flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-lg bg-positive/10 px-3 text-sm font-semibold text-positive transition-colors hover:bg-positive/20 disabled:opacity-60"
              >
                <Check size={16} aria-hidden="true" />
                Marcar pago
              </button>
            )}
            <button
              type="button"
              onClick={() => setEditOpen(true)}
              className="inline-flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-lg border border-border px-3 text-sm font-medium text-text-primary transition-colors hover:bg-bg"
            >
              <Pencil size={16} aria-hidden="true" />
              Editar
            </button>
            <button
              type="button"
              onClick={() => setDeleteOpen(true)}
              className="inline-flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-lg px-3 text-sm font-medium text-red-600 transition-colors hover:bg-red-50"
            >
              <Trash2 size={16} aria-hidden="true" />
              Excluir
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
