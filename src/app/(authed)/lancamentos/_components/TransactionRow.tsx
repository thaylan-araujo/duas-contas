'use client'
// src/app/(authed)/lancamentos/_components/TransactionRow.tsx
// Note: 'use client' is needed because this component handles click events (edit/delete triggers)
import type { KeyboardEvent } from 'react'
import { useEffect, useState, useTransition } from 'react'
import { Check, Pencil, Trash2 } from 'lucide-react'
import { formatBRL, formatDate } from '@/lib/format'
import { cn } from '@/lib/utils'
import { Checkbox } from '@/components/ui/checkbox'
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
  TooltipProvider,
} from '@/components/ui/tooltip'
import { TransactionSheet } from './TransactionSheet'
import { TransactionDrawer } from './TransactionDrawer'
import { DeleteDialog } from './DeleteDialog'
import { CategoriaIcone } from './CategoriaIcone'
import { seloEmAberto } from '../_lib/selo'
import { marcarPagoAction } from '@/app/(authed)/visao-geral/_lib/actions'
import { MarcarPagoDialog } from '@/app/(authed)/visao-geral/_components/MarcarPagoDialog'
import type { Category } from '@prisma/client'

interface TransactionWithCategory {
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

interface TransactionRowProps {
  transaction: TransactionWithCategory
  categories: Category[]
  // empresaId do contexto ativo (null = Casa) — contexto da tela de lançamentos.
  empresaIdContexto?: string | null
  // true quando esta é a linha recém-criada (?novo=<id>) — pisca ~1,5s na
  // cor-clara do contexto e volta ao normal. Sem cor nova.
  destacar?: boolean
  // Modo seleção em massa (Fase 19, Fatia 2). Quando ligado, a linha mostra um
  // checkbox e o clique MARCA/DESMARCA (não abre o sheet). Estado levantado na
  // TransactionList; a linha só reflete `selecionado` e reporta via `onToggleSelecao`.
  modoSelecao?: boolean
  selecionado?: boolean
  onToggleSelecao?: (id: string) => void
}

export function TransactionRow({
  transaction,
  categories,
  empresaIdContexto = null,
  destacar = false,
  modoSelecao = false,
  selecionado = false,
  onToggleSelecao,
}: TransactionRowProps) {
  const [sheetOpen, setSheetOpen] = useState(false)
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [marcarOpen, setMarcarOpen] = useState(false)
  const [pending, startTransition] = useTransition()

  // Destaque transitório: liga quando `destacar` chega true e desliga após ~1,5s.
  const [piscando, setPiscando] = useState(false)
  useEffect(() => {
    if (!destacar) return
    setPiscando(true)
    const t = setTimeout(() => setPiscando(false), 1500)
    return () => clearTimeout(t)
  }, [destacar])

  // Tinta-clara pelo contexto da linha (sem cor nova): Casa = azul-claro,
  // Empresa = laranja-claro. Só cor de fundo + transição suave (não move layout).
  const destaqueClasse = piscando
    ? transaction.empresaId === null
      ? 'bg-casa-light'
      : 'bg-empresa-light'
    : ''

  const isEntrada = transaction.type === 'ENTRADA'
  const emAberto = transaction.status === 'EM_ABERTO'
  const ehADefinir = emAberto && (transaction.fixedAccount?.isVariableAmount ?? false)

  // Um toque: "a definir" abre o dialog que pede o valor real; o comum quita direto.
  function handleMarcarPago() {
    if (ehADefinir) {
      setMarcarOpen(true)
    } else {
      startTransition(async () => {
        await marcarPagoAction(transaction.id)
      })
    }
  }

  // Gate do clique na linha: no modo seleção, clicar MARCA o checkbox (não abre
  // nada — preservado da Fatia 2). FORA do modo, o clique agora abre o DRAWER de
  // detalhes (não o form); a edição passa a ser disparada pelo "Editar" do drawer.
  function handleRowClick() {
    if (modoSelecao) {
      onToggleSelecao?.(transaction.id)
    } else {
      setDrawerOpen(true)
    }
  }

  function handleRowKeyDown(e: KeyboardEvent) {
    if (e.key !== 'Enter' && e.key !== ' ') return
    e.preventDefault()
    handleRowClick()
  }

  // Pílula âmbar do selo por TIPO (mesmo visual do EM_ABERTO do StatusPill).
  const selo = emAberto ? (
    <span className="inline-flex items-center rounded-full bg-[var(--color-empresa-ambar-light)] px-2 py-0.5 text-xs font-semibold text-warning shrink-0">
      {seloEmAberto(transaction.type)}
    </span>
  ) : null

  const vencimento =
    emAberto && transaction.dueDate ? (
      <span className="text-xs text-text-secondary font-sans">
        Vence {formatDate(transaction.dueDate)}
      </span>
    ) : null

  return (
    <>
      {/* Mobile layout: stacked card row */}
      <div
        className={cn(
          'lg:hidden flex items-start justify-between p-4 border-b border-border last:border-0 hover:bg-bg/60 cursor-pointer transition-colors duration-500',
          selecionado && 'bg-casa-light/60',
          destaqueClasse
        )}
        onClick={handleRowClick}
        role="button"
        tabIndex={0}
        onKeyDown={handleRowKeyDown}
        aria-label={
          modoSelecao
            ? `Selecionar lançamento: ${transaction.description}`
            : `Ver detalhes: ${transaction.description}`
        }
      >
        {modoSelecao && (
          <span
            className="flex min-h-[44px] min-w-[44px] items-center justify-center shrink-0 -ml-1"
            onClick={(e) => {
              e.stopPropagation()
              onToggleSelecao?.(transaction.id)
            }}
          >
            <Checkbox
              checked={selecionado}
              aria-label={`Selecionar ${transaction.description}`}
              className="h-5 w-5 pointer-events-none"
            />
          </span>
        )}
        <CategoriaIcone
          categoryId={transaction.categoryId}
          nome={transaction.category.name}
        />
        <div className="flex flex-col gap-1 flex-1 min-w-0 ml-3">
          <div className="flex items-center gap-2">
            <span
              className={cn(
                'text-xs font-medium rounded-full px-2 py-0.5 shrink-0',
                isEntrada
                  ? 'bg-positive/10 text-positive'
                  : 'bg-red-50 text-red-600'
              )}
            >
              {isEntrada ? 'ENTRADA' : 'SAÍDA'}
            </span>
            <span className="text-base text-text-primary font-medium truncate">
              {transaction.description}
            </span>
          </div>
          <div className="flex items-center gap-2 flex-wrap text-sm text-text-secondary">
            <span>{transaction.category.name}</span>
            <span>·</span>
            <span className="font-sans">{formatDate(transaction.date)}</span>
            <span>·</span>
            <span
              className={cn(
                'text-xs rounded-full px-2 py-0.5',
                transaction.empresaId === null
                  ? 'bg-casa-light text-casa'
                  : 'bg-empresa-light text-empresa'
              )}
            >
              {transaction.empresaId === null ? 'Casa' : 'Empresa'}
            </span>
          </div>
          {emAberto && (
            <div className="flex items-center gap-2 flex-wrap">
              {selo}
              {vencimento}
            </div>
          )}
        </div>
        <div className="flex flex-col items-end gap-2 shrink-0 ml-3">
          <span
            className={cn(
              'font-mono text-sm font-medium',
              isEntrada ? 'text-positive' : 'text-red-600'
            )}
          >
            {formatBRL(transaction.amountCents)}
          </span>
          {emAberto && !modoSelecao && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation()
                handleMarcarPago()
              }}
              disabled={pending}
              aria-busy={pending}
              aria-label={`Marcar pago: ${transaction.description}`}
              className="inline-flex items-center gap-1.5 min-h-[44px] rounded-lg bg-positive/10 px-3 text-sm font-semibold text-positive hover:bg-positive/20 transition-colors disabled:opacity-60"
            >
              <Check size={16} aria-hidden="true" />
              Marcar pago
            </button>
          )}
        </div>
      </div>

      {/* Desktop layout: table row */}
      <tr
        className={cn(
          'hidden lg:table-row hover:bg-bg/60 border-b border-border last:border-0 cursor-pointer transition-colors duration-500',
          selecionado && 'bg-casa-light/60',
          destaqueClasse
        )}
        onClick={handleRowClick}
        role="button"
        tabIndex={0}
        onKeyDown={handleRowKeyDown}
        aria-label={
          modoSelecao
            ? `Selecionar lançamento: ${transaction.description}`
            : `Ver detalhes: ${transaction.description}`
        }
      >
        <td className="px-4 py-3">
          <span className="inline-flex items-center gap-2">
            {modoSelecao && (
              <span
                className="flex min-h-[44px] min-w-[44px] items-center justify-center shrink-0 -my-2"
                onClick={(e) => {
                  e.stopPropagation()
                  onToggleSelecao?.(transaction.id)
                }}
              >
                <Checkbox
                  checked={selecionado}
                  aria-label={`Selecionar ${transaction.description}`}
                  className="h-5 w-5 pointer-events-none"
                />
              </span>
            )}
            <span
              className={cn(
                'text-xs font-medium rounded-full px-2 py-0.5',
                isEntrada
                  ? 'bg-positive/10 text-positive'
                  : 'bg-red-50 text-red-600'
              )}
            >
              {isEntrada ? 'ENTRADA' : 'SAÍDA'}
            </span>
          </span>
        </td>
        <td className="px-4 py-3 text-sm text-text-secondary font-sans whitespace-nowrap">
          {formatDate(transaction.date)}
        </td>
        <td className="px-4 py-3 text-base text-text-primary max-w-[240px]">
          <span className="block truncate">{transaction.description}</span>
          {emAberto && (
            <span className="mt-1 flex items-center gap-2 flex-wrap">
              {selo}
              {vencimento}
            </span>
          )}
        </td>
        <td className="px-4 py-3 text-sm text-text-secondary">
          <span className="inline-flex items-center gap-2">
            <CategoriaIcone
              categoryId={transaction.categoryId}
              nome={transaction.category.name}
            />
            {transaction.category.name}
          </span>
        </td>
        <td className="px-4 py-3">
          <span
            className={cn(
              'text-xs rounded-full px-2 py-0.5',
              transaction.empresaId === null
                ? 'bg-casa-light text-casa'
                : 'bg-empresa-light text-empresa'
            )}
          >
            {transaction.empresaId === null ? 'Casa' : 'Empresa'}
          </span>
        </td>
        <td className="px-4 py-3">
          <span
            className={cn(
              'font-mono text-sm',
              isEntrada ? 'text-positive' : 'text-red-600'
            )}
          >
            {formatBRL(transaction.amountCents)}
          </span>
        </td>
        <td className="px-4 py-3">
          {modoSelecao ? (
            <span className="block text-right text-sm text-text-secondary">—</span>
          ) : (
          <TooltipProvider delayDuration={200}>
            <div className="flex items-center gap-1 justify-end">
              {emAberto && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation()
                    handleMarcarPago()
                  }}
                  disabled={pending}
                  aria-busy={pending}
                  aria-label={`Marcar pago: ${transaction.description}`}
                  className="inline-flex items-center gap-1.5 min-h-[44px] rounded-lg bg-positive/10 px-3 text-sm font-semibold text-positive hover:bg-positive/20 transition-colors disabled:opacity-60"
                >
                  <Check size={16} aria-hidden="true" />
                  Marcar pago
                </button>
              )}
              <Tooltip>
                <TooltipTrigger asChild>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation()
                      setSheetOpen(true)
                    }}
                    aria-label={`Editar ${transaction.description}`}
                    className="p-2 min-h-[44px] min-w-[44px] flex items-center justify-center rounded-lg hover:bg-bg text-text-secondary hover:text-text-primary transition-colors"
                  >
                    <Pencil size={16} aria-hidden="true" />
                  </button>
                </TooltipTrigger>
                <TooltipContent>Editar</TooltipContent>
              </Tooltip>
              <Tooltip>
                <TooltipTrigger asChild>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation()
                      setDeleteOpen(true)
                    }}
                    aria-label={`Excluir ${transaction.description}`}
                    className="p-2 min-h-[44px] min-w-[44px] flex items-center justify-center rounded-lg hover:bg-red-50 text-red-600 transition-colors"
                  >
                    <Trash2 size={16} aria-hidden="true" />
                  </button>
                </TooltipTrigger>
                <TooltipContent>Excluir</TooltipContent>
              </Tooltip>
            </div>
          </TooltipProvider>
          )}
        </td>
      </tr>

      {/* Drawer de detalhes (Fatia 3): clique na linha (fora do modo seleção)
          abre este painel de leitura; o "Editar" dele abre o TransactionSheet. */}
      <TransactionDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        transaction={transaction}
        categories={categories}
        empresaIdContexto={empresaIdContexto}
      />

      {/* Sheet for editing — ao editar, o contexto de categorias é o da própria
          transação (empresaId dela); empresaIdContexto cobre o caso-base.
          Aberto pelo lápis (desktop) e pelo "Editar" do drawer. */}
      <TransactionSheet
        open={sheetOpen}
        onClose={() => setSheetOpen(false)}
        transaction={transaction}
        categories={categories}
        empresaIdContexto={transaction.empresaId ?? empresaIdContexto}
      />

      {/* Delete confirmation dialog */}
      <DeleteDialog
        open={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        transaction={{
          id: transaction.id,
          description: transaction.description,
          amountCents: transaction.amountCents,
          pairId: transaction.pairId,
        }}
      />

      {/* "Marcar pago" para linhas "a definir" (fixa isVariableAmount): reusa o
          dialog da Fase 10, que pede o valor real e chama marcarPagoAction. */}
      {marcarOpen && (
        <MarcarPagoDialog
          open={marcarOpen}
          onClose={() => setMarcarOpen(false)}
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
