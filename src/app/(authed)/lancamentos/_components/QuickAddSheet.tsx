'use client'
// src/app/(authed)/lancamentos/_components/QuickAddSheet.tsx
// Sheet ENXUTO de lançamento rápido (Fase 18, Fatia 2 — USO-03). Casa-only.
// Reusa createTransactionAction + transactionSchema + parseBRLInput (18-01) e a
// memória por estabelecimento (categoria-provavel, 18-01). NÃO incha o
// TransactionSheet — é um componente separado, dedicado a lançar rápido.
//
// Regras: só valor + categoria obrigatórios; data default hoje; tipo default
// SAÍDA (alternância rápida p/ ENTRADA); o lançamento nasce sempre na Casa
// (empresaId null) e PAGO. "Salvar e criar outra" mantém o sheet aberto, limpa
// valor+descrição+categoria (categoria NUNCA herdada), mantém a data e devolve o
// foco ao Valor.
import { useEffect, useMemo, useRef, useState, useTransition } from 'react'
import { useRouter, useSearchParams, usePathname } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { formatBRL } from '@/lib/format'
import { parseBRLInput } from '../_lib/valor'
import {
  construirHistoricoCategoria,
  categoriaProvavel,
  type LancamentoHistorico,
} from '../_lib/categoria-provavel'
import {
  valoresIniciaisRapido,
  valoresReinicioRapido,
} from '../_lib/quick-add-reset'
import {
  transactionSchema,
  type TransactionFormData,
  type TransactionFormInput,
} from '../_lib/schema'
import { createTransactionAction } from '../_lib/actions'
import type { Category } from '@prisma/client'

interface QuickAddSheetProps {
  open: boolean
  onClose: () => void
  categories: Category[]
  // Histórico leve da Casa (getHistoricoCategoriasCasa). O pai carrega e passa;
  // o Sheet monta o mapa uma vez via construirHistoricoCategoria (useMemo).
  historico: LancamentoHistorico[]
}

function hojeISO(): string {
  return new Date().toISOString().slice(0, 10)
}

export function QuickAddSheet({
  open,
  onClose,
  categories,
  historico,
}: QuickAddSheetProps) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const pathname = usePathname()

  const [isPending, startTransition] = useTransition()

  // true depois que o usuário escolhe uma categoria à mão — a sugestão por
  // histórico não sobrescreve escolha manual (mas é zerada no reinício).
  const [categoriaEscolhidaManualmente, setCategoriaEscolhidaManualmente] =
    useState(false)

  // Ref do input de Valor: foco ao abrir + limpeza do DOM no "criar outra"
  // (o input é não-controlado, defaultValue="").
  const valorRef = useRef<HTMLInputElement>(null)

  // Mapa (descrição normalizada → categoria mais usada) montado uma vez.
  const historicoMap = useMemo(
    () => construirHistoricoCategoria(historico),
    [historico]
  )

  // Só categorias da Casa (empresaId null) entram no Select.
  const categoriasCasa = useMemo(
    () => categories.filter((c) => c.empresaId === null),
    [categories]
  )
  const idsCasa = useMemo(
    () => new Set(categoriasCasa.map((c) => c.id)),
    [categoriasCasa]
  )

  const {
    register,
    handleSubmit,
    reset,
    watch,
    getValues,
    setValue,
    formState: { errors },
    setError,
    clearErrors,
  } = useForm<TransactionFormInput, unknown, TransactionFormData>({
    resolver: zodResolver(transactionSchema),
    defaultValues: valoresIniciaisRapido(hojeISO()),
  })

  // Ao abrir: reinicia tudo (data=hoje, SAÍDA, Casa, PAGO) e foca o Valor.
  useEffect(() => {
    if (open) {
      reset(valoresIniciaisRapido(hojeISO()))
      setCategoriaEscolhidaManualmente(false)
      // Limpa o DOM do input não-controlado e devolve o foco ao Valor.
      requestAnimationFrame(() => {
        if (valorRef.current) {
          valorRef.current.value = ''
          valorRef.current.focus()
        }
      })
    }
  }, [open, reset])

  const watchedType = watch('type')
  const watchedAmountCents = watch('amountCents')
  const watchedCategoryId = watch('categoryId')
  const amountPreview =
    watchedAmountCents > 0 ? formatBRL(watchedAmountCents) : null

  // --- Valor: máscara R$ → centavos no form ---
  function handleValorChange(raw: string) {
    const cents = parseBRLInput(raw)
    setValue('amountCents', cents, { shouldValidate: true })
  }

  // --- Descrição: dispara a sugestão de categoria (sem sobrescrever a manual) ---
  function handleDescricaoChange(texto: string) {
    if (categoriaEscolhidaManualmente) return
    const sugerida = categoriaProvavel(texto, historicoMap)
    if (sugerida && idsCasa.has(sugerida)) {
      setValue('categoryId', sugerida, { shouldValidate: true })
      clearErrors('categoryId')
    }
  }

  // --- Categoria: escolha manual trava a sugestão ---
  function handleCategoriaChange(id: string) {
    setValue('categoryId', id, { shouldValidate: true })
    setCategoriaEscolhidaManualmente(true)
    clearErrors('categoryId')
  }

  // --- Tipo: alternância rápida SAÍDA/ENTRADA ---
  function handleTipoChange(tipo: 'ENTRADA' | 'SAIDA') {
    setValue('type', tipo, { shouldValidate: false })
  }

  function marcarNovoEFechar(novoId?: string) {
    onClose()
    reset(valoresIniciaisRapido(hojeISO()))
    setCategoriaEscolhidaManualmente(false)
    if (novoId) {
      const params = new URLSearchParams(searchParams.toString())
      params.set('novo', novoId)
      router.push(`${pathname}?${params.toString()}`)
    }
  }

  // "Salvar" — salva e fecha (com destaque ?novo=<id>).
  function onSalvar(data: TransactionFormData) {
    startTransition(async () => {
      const criada = await createTransactionAction(null, data)
      if (criada.success) {
        marcarNovoEFechar(criada.id)
      } else {
        setError('root', { message: criada.error ?? 'Erro desconhecido.' })
      }
    })
  }

  // "Salvar e criar outra" — salva, MANTÉM o sheet aberto, reinício PARCIAL:
  // limpa valor+descrição+categoria, MANTÉM data e tipo. A categoria é SEMPRE
  // zerada (invariante anti-Organizze garantida por valoresReinicioRapido).
  function onSalvarECriarOutra(data: TransactionFormData) {
    startTransition(async () => {
      const criada = await createTransactionAction(null, data)
      if (!criada.success) {
        setError('root', { message: criada.error ?? 'Erro desconhecido.' })
        return
      }
      // Reinício PARCIAL: mantém a data e o tipo atuais; zera o resto.
      const atual = getValues()
      reset(valoresReinicioRapido({ date: atual.date, type: atual.type }))
      // A categoria volta a poder ser sugerida pela próxima descrição.
      setCategoriaEscolhidaManualmente(false)
      // Limpa o input de Valor (não-controlado) e devolve o foco a ele.
      if (valorRef.current) {
        valorRef.current.value = ''
        valorRef.current.focus()
      }
    })
  }

  // Atalhos DENTRO do form (desktop):
  //   Enter       → "Salvar" (salva e fecha)
  //   Shift+Enter → "Salvar e criar outra" (salva e mantém aberto)
  // Enter dentro de <textarea> continua inserindo quebra de linha (ignorado aqui;
  // o rápido não tem textarea, mas a guarda deixa o comportamento explícito).
  // O <Select> de categoria usa Enter para confirmar a opção — não submetemos
  // quando o foco está nele (role="combobox"/listbox aberto).
  function handleFormKeyDown(e: React.KeyboardEvent<HTMLFormElement>) {
    if (e.key !== 'Enter') return
    const alvo = e.target as HTMLElement | null
    const tag = alvo?.tagName
    if (tag === 'TEXTAREA') return
    // Não roubar o Enter do Select (Radix combobox) nem de botões.
    const role = alvo?.getAttribute?.('role')
    if (role === 'combobox' || tag === 'BUTTON') return
    if (isPending) {
      e.preventDefault()
      return
    }
    e.preventDefault()
    if (e.shiftKey) {
      handleSubmit(onSalvarECriarOutra)()
    } else {
      handleSubmit(onSalvar)()
    }
  }

  const conteudo = (
    <form className="space-y-4 pb-6" noValidate onKeyDown={handleFormKeyDown}>
      {/* Valor — foco inicial, grande, inputmode decimal, máscara R$ */}
      <div className="space-y-1.5">
        <Label
          htmlFor="quick-amount"
          className="text-sm font-medium text-text-primary"
        >
          Valor
        </Label>
        <Input
          id="quick-amount"
          ref={valorRef}
          type="text"
          inputMode="decimal"
          placeholder="0,00"
          autoComplete="off"
          className="min-h-[44px] font-mono text-2xl"
          onChange={(e) => handleValorChange(e.target.value)}
          defaultValue=""
        />
        {amountPreview && (
          <p className="text-sm font-mono text-text-secondary">
            {amountPreview}
          </p>
        )}
        {errors.amountCents && (
          <p className="text-sm text-destructive" role="alert">
            {errors.amountCents.message}
          </p>
        )}
      </div>

      {/* Descrição — ao digitar, sugere a categoria pela memória */}
      <div className="space-y-1.5">
        <Label
          htmlFor="quick-description"
          className="text-sm font-medium text-text-primary"
        >
          Descrição
        </Label>
        <Input
          id="quick-description"
          type="text"
          placeholder="Ex.: Mercado"
          maxLength={120}
          className="min-h-[44px]"
          {...register('description', {
            onChange: (e) => handleDescricaoChange(e.target.value),
          })}
        />
        {errors.description && (
          <p className="text-sm text-destructive" role="alert">
            {errors.description.message}
          </p>
        )}
      </div>

      {/* Categoria — obrigatória, pré-selecionada pela sugestão (editável) */}
      <div className="space-y-1.5">
        <Label
          htmlFor="quick-category"
          className="text-sm font-medium text-text-primary"
        >
          Categoria
        </Label>
        <Select
          value={watchedCategoryId || undefined}
          onValueChange={handleCategoriaChange}
        >
          <SelectTrigger id="quick-category" className="min-h-[44px]">
            <SelectValue placeholder="Selecione uma categoria" />
          </SelectTrigger>
          <SelectContent>
            {categoriasCasa.length === 0 ? (
              <SelectItem value="_empty" disabled>
                Nenhuma categoria na Casa
              </SelectItem>
            ) : (
              categoriasCasa.map((cat) => (
                <SelectItem key={cat.id} value={cat.id}>
                  {cat.name}
                </SelectItem>
              ))
            )}
          </SelectContent>
        </Select>
        {errors.categoryId && (
          <p className="text-sm text-destructive" role="alert">
            {errors.categoryId.message}
          </p>
        )}
      </div>

      {/* Tipo — segmented SAÍDA | ENTRADA, alvos ≥44px */}
      <div className="space-y-1.5">
        <Label className="text-sm font-medium text-text-primary">Tipo</Label>
        <div
          role="group"
          aria-label="Tipo do lançamento"
          className="grid grid-cols-2 gap-2"
        >
          <Button
            type="button"
            variant={watchedType === 'SAIDA' ? 'default' : 'outline'}
            aria-pressed={watchedType === 'SAIDA'}
            className="min-h-[44px]"
            onClick={() => handleTipoChange('SAIDA')}
          >
            Saída
          </Button>
          <Button
            type="button"
            variant={watchedType === 'ENTRADA' ? 'default' : 'outline'}
            aria-pressed={watchedType === 'ENTRADA'}
            className="min-h-[44px]"
            onClick={() => handleTipoChange('ENTRADA')}
          >
            Entrada
          </Button>
        </div>
      </div>

      {/* Data — default hoje, editável (dd/mm/aaaa via date input nativo) */}
      <div className="space-y-1.5">
        <Label
          htmlFor="quick-date"
          className="text-sm font-medium text-text-primary"
        >
          Data
        </Label>
        <Input
          id="quick-date"
          type="date"
          className="min-h-[44px]"
          {...register('date')}
        />
        {errors.date && (
          <p className="text-sm text-destructive" role="alert">
            {errors.date.message}
          </p>
        )}
      </div>

      {/* Erro do servidor */}
      {errors.root && (
        <p role="alert" aria-live="polite" className="text-sm text-destructive">
          {errors.root.message}
        </p>
      )}

      {/* Rodapé: dois botões ≥44px */}
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        <Button
          type="button"
          disabled={isPending}
          aria-busy={isPending}
          className="min-h-[44px]"
          onClick={handleSubmit(onSalvar)}
        >
          {isPending ? 'Salvando…' : 'Salvar'}
        </Button>
        <Button
          type="button"
          variant="outline"
          disabled={isPending}
          aria-busy={isPending}
          className="min-h-[44px]"
          onClick={handleSubmit(onSalvarECriarOutra)}
        >
          Salvar e criar outra
        </Button>
      </div>
    </form>
  )

  return (
    <Sheet
      open={open}
      onOpenChange={(isOpen) => {
        if (!isOpen && !isPending) onClose()
      }}
    >
      {/* Mobile: bottom sheet com a forma nova (rounded-t) */}
      <SheetContent
        side="bottom"
        className="lg:hidden max-h-[90vh] overflow-y-auto rounded-t-2xl"
      >
        <SheetHeader className="mb-6">
          <SheetTitle>Lançamento rápido</SheetTitle>
        </SheetHeader>
        {conteudo}
      </SheetContent>

      {/* Desktop: side right */}
      <SheetContent
        side="right"
        className="hidden lg:flex flex-col w-[420px] overflow-y-auto"
      >
        <SheetHeader className="mb-6">
          <SheetTitle>Lançamento rápido</SheetTitle>
        </SheetHeader>
        {conteudo}
      </SheetContent>
    </Sheet>
  )
}
