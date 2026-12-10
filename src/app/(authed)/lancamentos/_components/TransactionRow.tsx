'use client'
// src/app/(authed)/lancamentos/_components/TransactionRow.tsx
// Linha LEVE (Fase 28, Fatia 3 — fiel aos prints 04/21): ícone redondo de
// categoria + descrição (+ selo/vencimento) + valor à direita + status discreto
// (ícone polegar/✓: verde = pago, cinza = em aberto; 1 clique marca pago,
// "a definir" abre o MarcarPagoDialog). SEM a pílula Casa (app Casa-only) e SEM
// lápis/lixeira inline — Editar/Excluir vivem no TransactionDrawer, que abre no
// clique da linha (Fase 19). 'use client' por causa dos eventos de clique.
import type { KeyboardEvent } from 'react'
import { useEffect, useState, useTransition } from 'react'
import { Check, ThumbsUp } from 'lucide-react'
import { toast } from 'sonner'
import { formatBRL, formatDate } from '@/lib/format'
import { cn } from '@/lib/utils'
import { Checkbox } from '@/components/ui/checkbox'
import { TransactionDrawer } from './TransactionDrawer'
import { CategoriaIcone } from './CategoriaIcone'
import { seloEmAberto } from '../_lib/selo'
import { corValorLancamento } from '../_lib/lista-visual'
import { marcarPagoAction } from '@/app/(authed)/visao-geral/_lib/actions'
import { MarcarPagoDialog } from '@/app/(authed)/visao-geral/_components/MarcarPagoDialog'
import { corDaTag } from '../_lib/tag-visual'
import type { Category, Tag } from '@prisma/client'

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

interface TransactionRowProps {
  transaction: TransactionWithCategory
  categories: Category[]
  // Tags disponíveis da Casa — repassadas ao drawer (para a edição inline).
  tags: Tag[]
  // empresaId do contexto ativo (null = Casa) — contexto da tela de lançamentos.
  empresaIdContexto?: string | null
  // true quando esta é a linha recém-criada (?novo=<id>) — pisca ~1,5s na
  // cor-clara do contexto e volta ao normal. Sem cor nova.
  destacar?: boolean
  // Modo seleção em massa (Fase 19, Fatia 2). Quando ligado, a linha mostra um
  // checkbox e o clique MARCA/DESMARCA (não abre o drawer). Estado levantado na
  // TransactionList; a linha só reflete `selecionado` e reporta via `onToggleSelecao`.
  modoSelecao?: boolean
  selecionado?: boolean
  onToggleSelecao?: (id: string) => void
}

export function TransactionRow({
  transaction,
  categories,
  tags,
  empresaIdContexto = null,
  destacar = false,
  modoSelecao = false,
  selecionado = false,
  onToggleSelecao,
}: TransactionRowProps) {
  const [drawerOpen, setDrawerOpen] = useState(false)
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

  const emAberto = transaction.status === 'EM_ABERTO'
  // Cor do valor pela SITUAÇÃO (não pelo tipo): a pagar/receber pendente =
  // vermelho destaque; despesa paga = cinza; receita recebida = verde.
  const classeValor = corValorLancamento({
    type: transaction.type,
    status: transaction.status,
  })
  const ehADefinir = emAberto && (transaction.fixedAccount?.isVariableAmount ?? false)

  // Um toque: "a definir" abre o dialog que pede o valor real; o comum quita direto.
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
      })
    }
  }

  // Gate do clique na linha: no modo seleção, clicar MARCA o checkbox (não abre
  // nada — preservado da Fatia 2). FORA do modo, o clique abre o DRAWER de
  // detalhes, onde vivem Editar/Excluir/Marcar pago (Fase 19).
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

  // Chips discretos das tags (Fase 34, Fatia 2): só quando houver tags; mostra até
  // 2 e trunca o resto em "+N". Sem tags → não renderiza nada (não poluir a linha).
  // Reaproveitado nos dois layouts (mobile e desktop) da Row.
  const MAX_CHIPS = 2
  function TagChips() {
    const lista = transaction.tags
    if (!lista || lista.length === 0) return null
    const visiveis = lista.slice(0, MAX_CHIPS)
    const extras = lista.length - visiveis.length
    return (
      <span className="inline-flex items-center gap-1 flex-wrap">
        {visiveis.map((tag) => {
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
        })}
        {extras > 0 && (
          <span className="inline-flex items-center rounded-full bg-bg px-2 py-0.5 text-xs text-text-secondary">
            +{extras}
          </span>
        )}
      </span>
    )
  }

  // Status DISCRETO (fiel ao print): em aberto → botão-ícone cinza (polegar) que
  // marca pago em 1 clique (gate "a definir" → MarcarPagoDialog, via handleMarcarPago);
  // pago → ✓ verde estático. Nunca no modo seleção (igual à regra antiga do
  // "Marcar pago"). ≥44px; mantém disabled={pending}/aria-busy contra duplo-clique.
  function StatusDiscreto() {
    if (modoSelecao) return null
    if (emAberto) {
      return (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation()
            handleMarcarPago()
          }}
          disabled={pending}
          aria-busy={pending}
          aria-label={`Marcar pago: ${transaction.description}`}
          className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg text-text-secondary transition-colors hover:bg-bg hover:text-text-primary disabled:opacity-60"
        >
          <ThumbsUp size={18} aria-hidden="true" />
        </button>
      )
    }
    return (
      <span
        aria-label={`Pago: ${transaction.description}`}
        className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center text-positive"
      >
        <Check size={18} aria-hidden="true" />
      </span>
    )
  }

  return (
    <>
      {/* Mobile layout: stacked card row — sem pílula Casa; status discreto. */}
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
          <span className="text-base text-text-primary font-medium truncate">
            {transaction.description}
          </span>
          <div className="flex items-center gap-2 flex-wrap text-sm text-text-secondary">
            <span>{transaction.category.name}</span>
            <span>·</span>
            <span className="font-sans">{formatDate(transaction.date)}</span>
          </div>
          {transaction.tags.length > 0 && (
            <div className="flex items-center gap-1 flex-wrap">
              <TagChips />
            </div>
          )}
          {emAberto && (
            <div className="flex items-center gap-2 flex-wrap">
              {selo}
              {vencimento}
            </div>
          )}
        </div>
        <div className="flex flex-col items-end gap-1 shrink-0 ml-3">
          <span
            className={cn('font-mono text-sm font-medium', classeValor)}
          >
            {formatBRL(transaction.amountCents)}
          </span>
          <StatusDiscreto />
        </div>
      </div>

      {/* Desktop layout: table row LEVE — ícone+descrição · valor · status.
          Sem coluna Conta, sem coluna Ações, sem cabeçalho de colunas. */}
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
        {/* Descrição com ícone redondo + selo/vencimento */}
        <td className="px-4 py-4">
          <div className="flex items-center gap-3 min-w-0">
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
            <CategoriaIcone
              categoryId={transaction.categoryId}
              nome={transaction.category.name}
            />
            <div className="flex flex-col gap-1 min-w-0">
              <span className="block truncate text-base text-text-primary">
                {transaction.description}
              </span>
              <div className="flex items-center gap-2 flex-wrap text-sm text-text-secondary">
                <span>{transaction.category.name}</span>
                {transaction.tags.length > 0 && <TagChips />}
                {emAberto && (
                  <>
                    {selo}
                    {vencimento}
                  </>
                )}
              </div>
            </div>
          </div>
        </td>
        {/* Data */}
        <td className="px-4 py-4 text-sm text-text-secondary font-sans whitespace-nowrap">
          {formatDate(transaction.date)}
        </td>
        {/* Valor à direita (cor por tipo, mono) */}
        <td className="px-4 py-4 text-right">
          <span
            className={cn('font-mono text-sm font-medium', classeValor)}
          >
            {formatBRL(transaction.amountCents)}
          </span>
        </td>
        {/* Status discreto à direita */}
        <td className="px-4 py-4">
          <div className="flex items-center justify-end">
            <StatusDiscreto />
          </div>
        </td>
      </tr>

      {/* Drawer de detalhes (Fase 19): clique na linha (fora do modo seleção)
          abre este painel; nele vivem Editar / Excluir / Marcar pago. */}
      <TransactionDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        transaction={transaction}
        categories={categories}
        tags={tags}
        empresaIdContexto={empresaIdContexto}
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
