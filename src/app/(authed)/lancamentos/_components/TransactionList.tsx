'use client'
// src/app/(authed)/lancamentos/_components/TransactionList.tsx
// 'use client' needed because it contains TransactionRow which requires client-side interactions
import { useEffect, useState, useTransition } from 'react'
import { useRouter, useSearchParams, usePathname } from 'next/navigation'
import { ArrowLeftRight, CheckSquare, MoreVertical, Plus, Settings, Tags } from 'lucide-react'
import { format, parseISO } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from '@/components/ui/dropdown-menu'
import { formatBRL, formatDate } from '@/lib/format'
import { TransactionRow } from './TransactionRow'
import { TransactionSheet } from './TransactionSheet'
import { ManageCategoriesSheet } from './ManageCategoriesSheet'
import { ManageTagsSheet } from './ManageTagsSheet'
import { MonthSelector } from './MonthSelector'
import { FilterBar, FILTROS_NEUTROS } from './FilterBar'
import { BatchActionBar } from './BatchActionBar'
import { RecategorizarDialog } from './RecategorizarDialog'
import {
  calcularTotais,
  ehHoje,
  filtrarLancamentos,
  separarAPagarDoResto,
  type FiltrosLista,
} from '../_lib/lista-visual'
import {
  somaSelecionados,
  toggleSelecionado,
  selecionarTodos,
} from '../_lib/selecao'
import {
  marcarPagoLoteAction,
  recategorizarLoteAction,
  excluirLoteAction,
} from '../_lib/actions'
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

interface TransactionListProps {
  transactions: TransactionWithCategory[]
  categories: Category[]
  // Tags disponíveis da Casa (getTags) — repassadas aos sheets de criação/edição.
  tags: Tag[]
  currentMonth: string // "YYYY-MM"
  onNewTransaction?: () => void
  // empresaId do contexto ativo (null = Casa) — propaga aos sheets de criação/edição.
  empresaIdContexto?: string | null
}

export function TransactionList({
  transactions,
  categories,
  tags,
  currentMonth,
  onNewTransaction,
  empresaIdContexto = null,
}: TransactionListProps) {
  const [createSheetOpen, setCreateSheetOpen] = useState(false)

  // Fase 28 (Fatia 1): "Gerenciar categorias" saiu do botão solto e virou um item
  // do menu ⋮ da linha de controles. Abre o ManageCategoriesSheet existente (reuso).
  const [gerenciarOpen, setGerenciarOpen] = useState(false)

  // Fase 34 (Fatia 3): "Gerenciar tags" no mesmo ⋮, ao lado de categorias.
  // Abre o ManageTagsSheet (renomear/excluir). Espelha gerenciarOpen.
  const [gerenciarTagsOpen, setGerenciarTagsOpen] = useState(false)

  // Estado dos filtros da barra (Fase 17, Fatia 2) — vive aqui (levantado) e é
  // consumido pela FilterBar. A filtragem é no cliente, sobre os lançamentos do
  // mês já carregados, via a função pura filtrarLancamentos (Fatia 1).
  const [filtros, setFiltros] = useState<FiltrosLista>(FILTROS_NEUTROS)

  // Estado da seleção em massa (Fase 19, Fatia 2 / USO-04) — vive aqui (levantado),
  // igual ao dos filtros. `modoSelecao` liga os checkboxes nas linhas; `selecionados`
  // guarda os ids marcados (Set imutável, via helpers puros da Fatia 1). A soma e as
  // ações de lote operam sobre este Set.
  const [modoSelecao, setModoSelecao] = useState(false)
  const [selecionados, setSelecionados] = useState<Set<string>>(new Set())
  const [recategorizarOpen, setRecategorizarOpen] = useState(false)
  const [aviso, setAviso] = useState<string | null>(null)
  const [loteP, startLote] = useTransition()

  // Sai do modo seleção e limpa tudo (usado pelo "Cancelar" do header e da barra).
  function sairDaSelecao() {
    setModoSelecao(false)
    setSelecionados(new Set())
    setRecategorizarOpen(false)
    setAviso(null)
  }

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
  // EM_ABERTO sobem para a seção "A pagar" (ordenada por vencimento); os PAGO
  // ficam em `grupos` (agrupados por dia, como antes). Os totais do rodapé
  // continuam sobre a lista FILTRADA inteira (cobrem tudo, não só os PAGO).
  const { aPagar, grupos } = separarAPagarDoResto(filtradas)
  const { saldoCents, previstoCents } = calcularTotais(filtradas)
  const hoje = new Date()

  // Seleção em massa: ids das linhas FILTRADAS visíveis + soma dos selecionados.
  const idsVisiveis = filtradas.map((t) => t.id)
  const somaCents = somaSelecionados(filtradas, selecionados)
  const todosVisiveisMarcados =
    idsVisiveis.length > 0 && idsVisiveis.every((id) => selecionados.has(id))

  function handleToggleSelecao(id: string) {
    setSelecionados((atual) => toggleSelecionado(atual, id))
  }

  function handleSelecionarTodos() {
    setSelecionados((atual) => selecionarTodos(idsVisiveis, atual))
  }

  // Marcar pago em lote: "a definir" (fixa variável, valor 0) é pulado pelo service
  // — se houver puladas, avisa em pt-BR. Limpa a seleção no sucesso; a lista reflete
  // via revalidatePath das actions (Fatia 1).
  function handleMarcarPagoLote() {
    const ids = Array.from(selecionados)
    if (ids.length === 0) return
    setAviso(null)
    startLote(async () => {
      const res = await marcarPagoLoteAction(ids)
      if (res.success) {
        setSelecionados(new Set())
        if ((res.puladas ?? 0) > 0) {
          setAviso(
            `${res.puladas} lançamento(s) "a definir" não foram marcados — informe o valor individualmente.`
          )
        }
      } else {
        setAviso(res.error ?? 'Não foi possível marcar como pago.')
      }
    })
  }

  function handleRecategorizarLote(categoryId: string) {
    const ids = Array.from(selecionados)
    if (ids.length === 0 || !categoryId) return
    setAviso(null)
    startLote(async () => {
      const res = await recategorizarLoteAction(ids, categoryId)
      if (res.success) {
        setRecategorizarOpen(false)
        setSelecionados(new Set())
      } else {
        setAviso(res.error ?? 'Não foi possível recategorizar.')
      }
    })
  }

  // Excluir em lote: o par de pró-labore (pairId) é pulado pelo service — avisa se
  // houver puladas. A confirmação acontece dentro da BatchActionBar.
  function handleExcluirLote() {
    const ids = Array.from(selecionados)
    if (ids.length === 0) return
    setAviso(null)
    startLote(async () => {
      const res = await excluirLoteAction(ids)
      if (res.success) {
        setSelecionados(new Set())
        if ((res.puladas ?? 0) > 0) {
          setAviso(
            `${res.puladas} lançamento(s) de pró-labore não foram excluídos (exclua pelo par).`
          )
        }
      } else {
        setAviso(res.error ?? 'Não foi possível excluir.')
      }
    })
  }

  function handleNewTransaction() {
    if (onNewTransaction) {
      onNewTransaction()
    } else {
      setCreateSheetOpen(true)
    }
  }

  // Fase 28 (Fatia 1): LINHA ÚNICA de controles fiel ao print 04 do Organizze.
  // Esquerda: "+ Novo lançamento" (abre o TransactionSheet via handleNewTransaction,
  // sem instanciar NewTransactionButton pra não duplicar o sheet). Centro: MonthSelector.
  // Direita: "Selecionar" (Fase 19) + ⋮ (dropdown shadcn) com "Gerenciar categorias".
  // É só apresentação — nenhum cálculo/dado/lógica muda. Tudo ≥44px; pt-BR.
  const linhaControles = (
    <div className="flex flex-col gap-3 sm:grid sm:grid-cols-3 sm:items-center">
      <div className="flex sm:justify-start">
        <Button onClick={handleNewTransaction} className="min-h-[44px]">
          <Plus size={16} className="mr-2" aria-hidden="true" />
          Novo lançamento
        </Button>
      </div>

      <div className="flex sm:justify-center">
        <MonthSelector currentMonth={currentMonth} />
      </div>

      <div className="flex items-center gap-2 sm:justify-end">
        <Button
          type="button"
          variant={modoSelecao ? 'secondary' : 'outline'}
          size="sm"
          onClick={() => (modoSelecao ? sairDaSelecao() : setModoSelecao(true))}
          className="min-h-[44px]"
          aria-pressed={modoSelecao}
        >
          {modoSelecao ? (
            'Cancelar'
          ) : (
            <>
              <CheckSquare size={16} className="mr-2" aria-hidden="true" />
              Selecionar
            </>
          )}
        </Button>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="min-h-[44px] min-w-[44px] px-0"
              aria-label="Mais ações"
            >
              <MoreVertical size={20} aria-hidden="true" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem
              className="min-h-[44px]"
              onSelect={() => setGerenciarOpen(true)}
            >
              <Settings size={16} aria-hidden="true" />
              Gerenciar categorias
            </DropdownMenuItem>
            <DropdownMenuItem
              className="min-h-[44px]"
              onSelect={() => setGerenciarTagsOpen(true)}
            >
              <Tags size={16} aria-hidden="true" />
              Gerenciar tags
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  )

  if (transactions.length === 0) {
    return (
      <div className="space-y-6">
        {linhaControles}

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
          tags={tags}
          empresaIdContexto={empresaIdContexto}
        />

        <ManageCategoriesSheet
          categories={categories}
          open={gerenciarOpen}
          onClose={() => setGerenciarOpen(false)}
        />

        <ManageTagsSheet
          tags={tags}
          open={gerenciarTagsOpen}
          onClose={() => setGerenciarTagsOpen(false)}
        />
      </div>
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
    <FilterBar
      filtros={filtros}
      onChange={setFiltros}
      categorias={categories}
      tags={tags}
    />
  )

  // Controle "Selecionar" no cabeçalho do cartão: liga o modo seleção; ligado,
  // vira "Cancelar" (sai e limpa). Reusado no header mobile e desktop.
  const botaoSelecionar = (
    <Button
      type="button"
      variant={modoSelecao ? 'secondary' : 'outline'}
      size="sm"
      onClick={() => (modoSelecao ? sairDaSelecao() : setModoSelecao(true))}
      className="min-h-[44px]"
      aria-pressed={modoSelecao}
    >
      {modoSelecao ? (
        'Cancelar'
      ) : (
        <>
          <CheckSquare size={16} className="mr-2" aria-hidden="true" />
          Selecionar
        </>
      )}
    </Button>
  )

  // Cabeçalho do cartão: título + (no modo seleção) "Selecionar todos (N)" + o
  // botão Selecionar/Cancelar. N = nº de linhas FILTRADAS visíveis.
  const cabecalhoCartao = (
    <div className="flex items-center justify-between gap-3 border-b border-border px-4 py-3">
      <div className="flex items-center gap-3">
        <h2 className="text-sm font-semibold text-text-primary">
          Lançamentos de {monthLabel}
        </h2>
        {modoSelecao && idsVisiveis.length > 0 && (
          <button
            type="button"
            onClick={handleSelecionarTodos}
            className="text-sm font-medium text-casa underline-offset-2 hover:underline"
          >
            {todosVisiveisMarcados
              ? 'Limpar seleção'
              : `Selecionar todos (${idsVisiveis.length})`}
          </button>
        )}
      </div>
      {botaoSelecionar}
    </div>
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
      <div className="border-b border-border bg-bg px-4 py-3">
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
    <div className="space-y-6">
      {/* Fase 28 (Fatia 1): linha única de controles (Novo · Mês · Selecionar · ⋮). */}
      {linhaControles}

      {/* Mobile: barra de filtros + cartão (cabeçalho + grupos/vazio + rodapé) */}
      <div className="lg:hidden space-y-3">
        {barraFiltros}
        <div className="bg-card rounded-card border border-border overflow-hidden">
          {cabecalhoCartao}
          {semResultadoFiltro ? (
            estadoVazioFiltrado
          ) : (
            <>
              {/* Seção "A pagar" no topo: só quando há EM_ABERTO (sem cabeçalho
                  órfão). Itens ordenados por vencimento (null por último). */}
              {aPagar.length > 0 && (
                <div>
                  <div className="border-b border-border bg-bg px-4 py-3">
                    <span className="text-sm font-semibold text-text-primary">
                      A pagar
                    </span>
                  </div>
                  {aPagar.map((t) => (
                    <TransactionRow
                      key={t.id}
                      transaction={t}
                      categories={categories}
                      tags={tags}
                      empresaIdContexto={empresaIdContexto}
                      destacar={t.id === novoId}
                      modoSelecao={modoSelecao}
                      selecionado={selecionados.has(t.id)}
                      onToggleSelecao={handleToggleSelecao}
                    />
                  ))}
                </div>
              )}
              {grupos.map((grupo) => (
                <div key={grupo.dateKey}>
                  <SubcabecalhoDia dateKey={grupo.dateKey} />
                  {grupo.items.map((t) => (
                    <TransactionRow
                      key={t.id}
                      transaction={t}
                      categories={categories}
                      tags={tags}
                      empresaIdContexto={empresaIdContexto}
                      destacar={t.id === novoId}
                      modoSelecao={modoSelecao}
                      selecionado={selecionados.has(t.id)}
                      onToggleSelecao={handleToggleSelecao}
                    />
                  ))}
                </div>
              ))}
            </>
          )}
          {rodapeTotais}
        </div>
      </div>

      {/* Desktop: barra de filtros + cartão com tabela agrupada + rodapé */}
      <div className="hidden lg:block space-y-3">
        {barraFiltros}
        <div className="bg-card rounded-card border border-border overflow-hidden overflow-x-auto">
          {cabecalhoCartao}
          {semResultadoFiltro ? (
            estadoVazioFiltrado
          ) : (
            <table className="w-full">
          {/* Fase 28 (Fatia 3): sem cabeçalho de colunas — lista limpa (prints
              04/21). A linha desktop (TransactionRow) agora tem 4 células
              (Descrição · Data · Valor · Status), então o subcabeçalho de dia
              usa colSpan={4}. Mais respiro vertical entre grupos. */}
          {/* Seção "A pagar" no topo: só quando há EM_ABERTO (sem cabeçalho
              órfão). Itens ordenados por vencimento (null por último). */}
          {aPagar.length > 0 && (
            <tbody>
              <tr className="border-b border-border bg-bg">
                <td colSpan={4} className="px-4 py-3">
                  <span className="text-sm font-semibold text-text-primary">
                    A pagar
                  </span>
                </td>
              </tr>
              {aPagar.map((t) => (
                <TransactionRow
                  key={t.id}
                  transaction={t}
                  categories={categories}
                  tags={tags}
                  empresaIdContexto={empresaIdContexto}
                  destacar={t.id === novoId}
                  modoSelecao={modoSelecao}
                  selecionado={selecionados.has(t.id)}
                  onToggleSelecao={handleToggleSelecao}
                />
              ))}
            </tbody>
          )}
          {grupos.map((grupo) => {
            const data = parseISO(grupo.dateKey)
            const hojeMarcado = ehHoje(data, hoje)
            return (
              <tbody key={grupo.dateKey} className="[&:not(:first-child)>tr:first-child>td]:pt-6">
                <tr className="border-b border-border bg-bg">
                  <td colSpan={4} className="px-4 py-3">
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
                    tags={tags}
                    empresaIdContexto={empresaIdContexto}
                    destacar={t.id === novoId}
                    modoSelecao={modoSelecao}
                    selecionado={selecionados.has(t.id)}
                    onToggleSelecao={handleToggleSelecao}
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

      {/* Aviso discreto pt-BR de edges (a definir / pró-labore pulados ou erro). */}
      {modoSelecao && aviso && (
        <div
          role="status"
          className="fixed inset-x-0 bottom-40 z-40 flex justify-center px-4 lg:bottom-24"
        >
          <p className="max-w-2xl rounded-lg bg-warning/15 px-4 py-2 text-center text-sm text-warning">
            {aviso}
          </p>
        </div>
      )}

      {/* Barra de lote flutuante — só com modo ligado e ao menos 1 selecionado. */}
      {modoSelecao && (
        <BatchActionBar
          count={selecionados.size}
          somaCents={somaCents}
          pending={loteP}
          onMarcarPago={handleMarcarPagoLote}
          onRecategorizar={() => setRecategorizarOpen(true)}
          onExcluir={handleExcluirLote}
          onCancelar={sairDaSelecao}
        />
      )}

      {/* Seletor de categoria da Casa para recategorizar em lote. */}
      <RecategorizarDialog
        open={recategorizarOpen}
        onClose={() => setRecategorizarOpen(false)}
        count={selecionados.size}
        categories={categories}
        pending={loteP}
        onConfirm={handleRecategorizarLote}
      />

      <TransactionSheet
        open={createSheetOpen}
        onClose={() => setCreateSheetOpen(false)}
        categories={categories}
        tags={tags}
        empresaIdContexto={empresaIdContexto}
      />

      <ManageCategoriesSheet
        categories={categories}
        open={gerenciarOpen}
        onClose={() => setGerenciarOpen(false)}
      />

      <ManageTagsSheet
        tags={tags}
        open={gerenciarTagsOpen}
        onClose={() => setGerenciarTagsOpen(false)}
      />
    </div>
  )
}
