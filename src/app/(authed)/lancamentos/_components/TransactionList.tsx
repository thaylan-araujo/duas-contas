'use client'
// src/app/(authed)/lancamentos/_components/TransactionList.tsx
// 'use client' needed because it contains TransactionRow which requires client-side interactions
import { useEffect, useState } from 'react'
import { useRouter, useSearchParams, usePathname } from 'next/navigation'
import { ArrowLeftRight, Plus } from 'lucide-react'
import { format, parseISO } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { Button } from '@/components/ui/button'
import { formatBRL, formatDate } from '@/lib/format'
import { TransactionRow } from './TransactionRow'
import { TransactionSheet } from './TransactionSheet'
import { FilterBar, FILTROS_NEUTROS } from './FilterBar'
import {
  agruparPorData,
  calcularTotais,
  ehHoje,
  filtrarLancamentos,
  type FiltrosLista,
} from '../_lib/lista-visual'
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
  fixedAccount: { isVariableAmount: boolean } | null
}

interface TransactionListProps {
  transactions: TransactionWithCategory[]
  categories: Category[]
  currentMonth: string // "YYYY-MM"
  onNewTransaction?: () => void
  // empresaId do contexto ativo (null = Casa) — propaga aos sheets de criação/edição.
  empresaIdContexto?: string | null
}

export function TransactionList({
  transactions,
  categories,
  currentMonth,
  onNewTransaction,
  empresaIdContexto = null,
}: TransactionListProps) {
  const [createSheetOpen, setCreateSheetOpen] = useState(false)

  // Estado dos filtros da barra (Fase 17, Fatia 2) — vive aqui (levantado) e é
  // consumido pela FilterBar. A filtragem é no cliente, sobre os lançamentos do
  // mês já carregados, via a função pura filtrarLancamentos (Fatia 1).
  const [filtros, setFiltros] = useState<FiltrosLista>(FILTROS_NEUTROS)

  // Destaque da linha recém-criada: lê ?novo=<id> uma única vez, guarda o id em
  // estado efêmero e limpa o param da URL para não repetir no refresh. Não toca
  // nos deep-links ?aba/?month/?empresaId.
  const router = useRouter()
  const searchParams = useSearchParams()
  const pathname = usePathname()
  const [novoId, setNovoId] = useState<string | null>(null)

  useEffect(() => {
    const novo = searchParams.get('novo')
    if (!novo) return
    setNovoId(novo)
    const params = new URLSearchParams(searchParams.toString())
    params.delete('novo')
    const qs = params.toString()
    router.replace(qs ? `${pathname}?${qs}` : pathname)
  }, [searchParams, pathname, router])

  const monthLabel = format(parseISO(currentMonth + '-01'), 'MMM/yyyy', {
    locale: ptBR,
  })

  // Visual-only: aplica os filtros (no cliente) e depois agrupa/totaliza SÓ sobre
  // o conjunto FILTRADO — funções puras testadas, sem query/serviço/cálculo novo.
  // Sem filtro ativo, `filtradas === transactions` (comportamento idêntico à Fase 16).
  const filtradas = filtrarLancamentos(transactions, filtros)
  const grupos = agruparPorData(filtradas)
  const { saldoCents, previstoCents } = calcularTotais(filtradas)
  const hoje = new Date()

  function handleNewTransaction() {
    if (onNewTransaction) {
      onNewTransaction()
    } else {
      setCreateSheetOpen(true)
    }
  }

  if (transactions.length === 0) {
    return (
      <>
        <div className="flex flex-col items-center justify-center gap-4 py-16 text-center">
          <ArrowLeftRight
            size={48}
            className="text-text-secondary"
            aria-hidden="true"
          />
          <div className="space-y-1">
            <h2 className="text-xl font-semibold text-text-primary">
              Nenhum lançamento em {monthLabel}
            </h2>
            <p className="text-base text-text-secondary">
              Registre o primeiro lançamento do mês usando o botão acima.
            </p>
          </div>
          <Button
            onClick={handleNewTransaction}
            className="min-h-[44px]"
          >
            <Plus size={16} className="mr-2" aria-hidden="true" />
            Novo lançamento
          </Button>
        </div>

        <TransactionSheet
          open={createSheetOpen}
          onClose={() => setCreateSheetOpen(false)}
          categories={categories}
          empresaIdContexto={empresaIdContexto}
        />
      </>
    )
  }

  // Rodapé de totais do cartão (Σ pago × Σ tudo). Fase 17 só acrescenta filtros
  // ACIMA da lista — esta seção fica isolada e pronta pra isso.
  const rodapeTotais = (
    <div className="flex flex-col items-end gap-1 border-t border-border bg-bg px-4 py-3 sm:flex-row sm:items-center sm:justify-end sm:gap-8">
      <div className="flex items-baseline gap-2">
        <span className="text-sm text-text-secondary">Saldo</span>
        <span className="font-mono text-base font-semibold text-text-primary">
          {formatBRL(saldoCents)}
        </span>
      </div>
      <div className="flex items-baseline gap-2">
        <span className="text-sm text-text-secondary">Previsto</span>
        <span className="font-mono text-base font-semibold text-text-primary">
          {formatBRL(previstoCents)}
        </span>
      </div>
    </div>
  )

  // Nenhum resultado para os filtros atuais (há lançamentos no mês, mas nada casa).
  const semResultadoFiltro = filtradas.length === 0

  // Barra de filtros reutilizada em ambos os ramos (mobile e desktop).
  const barraFiltros = (
    <FilterBar filtros={filtros} onChange={setFiltros} categorias={categories} />
  )

  // Estado vazio curto quando o filtro não casa nada (a barra continua visível).
  const estadoVazioFiltrado = (
    <div className="px-4 py-12 text-center">
      <p className="text-base text-text-secondary">
        Nenhum lançamento com esses filtros
      </p>
    </div>
  )

  // Subcabeçalho fino de um grupo de dia; "Hoje" destacado.
  function SubcabecalhoDia({ dateKey }: { dateKey: string }) {
    const data = parseISO(dateKey)
    const hojeMarcado = ehHoje(data, hoje)
    return (
      <div className="border-b border-border bg-bg px-4 py-2">
        {hojeMarcado ? (
          <span className="text-sm font-semibold text-text-primary">Hoje</span>
        ) : (
          <span className="text-sm text-text-secondary font-sans">
            {formatDate(data)}
          </span>
        )}
      </div>
    )
  }

  return (
    <>
      {/* Mobile: barra de filtros + cartão (cabeçalho + grupos/vazio + rodapé) */}
      <div className="lg:hidden space-y-3">
        {barraFiltros}
        <div className="bg-card rounded-card border border-border overflow-hidden">
          <div className="border-b border-border px-4 py-3">
            <h2 className="text-sm font-semibold text-text-primary">
              Lançamentos de {monthLabel}
            </h2>
          </div>
          {semResultadoFiltro
            ? estadoVazioFiltrado
            : grupos.map((grupo) => (
                <div key={grupo.dateKey}>
                  <SubcabecalhoDia dateKey={grupo.dateKey} />
                  {grupo.items.map((t) => (
                    <TransactionRow
                      key={t.id}
                      transaction={t}
                      categories={categories}
                      empresaIdContexto={empresaIdContexto}
                      destacar={t.id === novoId}
                    />
                  ))}
                </div>
              ))}
          {rodapeTotais}
        </div>
      </div>

      {/* Desktop: barra de filtros + cartão com tabela agrupada + rodapé */}
      <div className="hidden lg:block space-y-3">
        {barraFiltros}
        <div className="bg-card rounded-card border border-border overflow-hidden overflow-x-auto">
          <div className="border-b border-border px-4 py-3">
            <h2 className="text-sm font-semibold text-text-primary">
              Lançamentos de {monthLabel}
            </h2>
          </div>
          {semResultadoFiltro ? (
            estadoVazioFiltrado
          ) : (
            <table className="w-full">
              <thead>
            <tr className="border-b border-border bg-bg">
              <th scope="col" className="px-4 py-3 text-left text-sm font-medium text-text-secondary">
                Tipo
              </th>
              <th scope="col" className="px-4 py-3 text-left text-sm font-medium text-text-secondary">
                Data
              </th>
              <th scope="col" className="px-4 py-3 text-left text-sm font-medium text-text-secondary">
                Descrição
              </th>
              <th scope="col" className="px-4 py-3 text-left text-sm font-medium text-text-secondary">
                Categoria
              </th>
              <th scope="col" className="px-4 py-3 text-left text-sm font-medium text-text-secondary">
                Conta
              </th>
              <th scope="col" className="px-4 py-3 text-left text-sm font-medium text-text-secondary">
                Valor
              </th>
              <th scope="col" className="px-4 py-3 text-right text-sm font-medium text-text-secondary">
                Ações
              </th>
            </tr>
          </thead>
          {grupos.map((grupo) => {
            const data = parseISO(grupo.dateKey)
            const hojeMarcado = ehHoje(data, hoje)
            return (
              <tbody key={grupo.dateKey}>
                <tr className="border-b border-border bg-bg">
                  <td colSpan={7} className="px-4 py-2">
                    {hojeMarcado ? (
                      <span className="text-sm font-semibold text-text-primary">
                        Hoje
                      </span>
                    ) : (
                      <span className="text-sm text-text-secondary font-sans">
                        {formatDate(data)}
                      </span>
                    )}
                  </td>
                </tr>
                {grupo.items.map((t) => (
                  <TransactionRow
                    key={t.id}
                    transaction={t}
                    categories={categories}
                    empresaIdContexto={empresaIdContexto}
                    destacar={t.id === novoId}
                  />
                ))}
              </tbody>
            )
          })}
            </table>
          )}
          {rodapeTotais}
        </div>
      </div>

      <TransactionSheet
        open={createSheetOpen}
        onClose={() => setCreateSheetOpen(false)}
        categories={categories}
        empresaIdContexto={empresaIdContexto}
      />
    </>
  )
}
