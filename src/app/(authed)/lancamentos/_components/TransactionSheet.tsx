'use client'
// src/app/(authed)/lancamentos/_components/TransactionSheet.tsx
import { useEffect, useRef, useState, useTransition } from 'react'
import { useRouter, useSearchParams, usePathname } from 'next/navigation'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Check } from 'lucide-react'
import { toast } from 'sonner'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { SegmentedControl } from './SegmentedControl'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  SelectSeparator,
} from '@/components/ui/select'
import { formatBRL } from '@/lib/format'
import { parseBRLInput } from '../_lib/valor'
import {
  transactionSchema,
  type TransactionFormData,
  type TransactionFormInput,
  type ProLaboreFormData,
} from '../_lib/schema'
import {
  createTransactionAction,
  updateTransactionAction,
  createProLaboreAction,
  deleteProLaboreAction,
  createCategoryAction,
  createTagAction,
} from '../_lib/actions'
import { corDaTag } from '../_lib/tag-visual'
import { valoresReinicioSheet } from '../_lib/sheet-reset'
import { cn } from '@/lib/utils'
import type { Category, Tag } from '@prisma/client'

// Default ESTÁVEL para `tags` não passadas (NewTransactionButton/QuickAddFab não
// carregam tags). Um `[]` literal como default recriaria a referência a cada
// render → o useEffect de sync de `tags` (dep [initialTags]) rodaria infinitamente
// ("Maximum update depth exceeded"), travando o React e a navegação em toda tela
// que monta o TransactionSheet. Uma referência fixa quebra o loop.
const EMPTY_TAGS: Tag[] = []

interface ExistingTransaction {
  id: string
  date: Date
  description: string
  amountCents: number
  type: 'ENTRADA' | 'SAIDA'
  empresaId: string | null // null = Casa
  categoryId: string
  notes?: string | null
  pairId: string | null
  status?: 'PAGO' | 'EM_ABERTO'
  dueDate?: Date | null
  // Tags já atribuídas (Fase 34, Fatia 2) — pré-preenchem os chips ao editar.
  tags?: Tag[]
}

interface TransactionSheetProps {
  open: boolean
  onClose: () => void
  transaction?: ExistingTransaction
  categories: Category[]
  // Tags disponíveis da Casa (getTags) — chips marcáveis + inline-create (Fase 34).
  tags?: Tag[]
  // empresaId do contexto ativo (null = Casa). Nesta fatia (04-02) o default é a
  // Casa; o Plano 04-04 liga o contexto real de empresa selecionada.
  empresaIdContexto?: string | null
  // Tipo inicial ao ABRIR no modo criar (Fase 35, Fatia 3 — atalhos de teclado):
  // D → 'SAIDA', R → 'ENTRADA'. Default 'SAIDA' = comportamento atual. Só governa
  // a abertura inicial; não afeta edição nem o "Salvar e criar outra".
  initialType?: 'ENTRADA' | 'SAIDA'
}

function formatDateInput(date: Date): string {
  const d = new Date(date)
  const yyyy = d.getUTCFullYear()
  const mm = String(d.getUTCMonth() + 1).padStart(2, '0')
  const dd = String(d.getUTCDate()).padStart(2, '0')
  return `${yyyy}-${mm}-${dd}`
}

// Sentinel value used in the Tipo Select to trigger pró-labore mode
const PRO_LABORE_SENTINEL = 'PRO_LABORE'
// Sentinel value for inline category creation
const NEW_CATEGORY_SENTINEL = '__new_category__'

export function TransactionSheet({
  open,
  onClose,
  transaction,
  categories: initialCategories,
  tags: initialTags = EMPTY_TAGS,
  empresaIdContexto = null,
  initialType = 'SAIDA',
}: TransactionSheetProps) {
  const isEditing = !!transaction
  const isPaired = transaction?.pairId !== null && transaction?.pairId !== undefined

  // Preserva os deep-links existentes (?aba/?month/?empresaId) ao marcar o ?novo=<id>
  // que dispara o destaque transitório da linha recém-criada.
  const router = useRouter()
  const searchParams = useSearchParams()
  const pathname = usePathname()

  const [isPending, startTransition] = useTransition()

  // Local categories state — grows when user creates inline categories
  const [categories, setCategories] = useState<Category[]>(initialCategories)

  // Sync categories when prop changes (e.g. page re-renders after revalidatePath)
  useEffect(() => {
    setCategories(initialCategories)
  }, [initialCategories])

  // Local tags state (Fase 34, Fatia 2) — cresce quando o usuário cria uma tag
  // na hora (mesmo espírito do inline de categoria).
  const [tags, setTags] = useState<Tag[]>(initialTags)
  useEffect(() => {
    setTags(initialTags)
  }, [initialTags])

  // Pró-labore mode: when tipo Select = PRO_LABORE_SENTINEL
  const [isProLabore, setIsProLabore] = useState(false)

  // Inline category creation state
  const [showNewCategoryInput, setShowNewCategoryInput] = useState(false)
  const [newCategoryName, setNewCategoryName] = useState('')
  const [newCategoryError, setNewCategoryError] = useState('')
  const [isCreatingCategory, startCategoryTransition] = useTransition()

  // Inline tag creation state (Fase 34, Fatia 2)
  const [newTagName, setNewTagName] = useState('')
  const [newTagError, setNewTagError] = useState('')
  const [isCreatingTag, startTagTransition] = useTransition()

  // Sinaliza a intenção "Salvar e criar outra" lida pelo onSubmit no ramo de
  // criação com sucesso: true = mantém o modal aberto e reinicia; false =
  // comportamento normal (fecha + destaque ?novo=). Ref (não estado) porque é
  // lido dentro do mesmo tick do submit, sem causar re-render.
  const criarOutraRef = useRef(false)

  const {
    register,
    handleSubmit,
    control,
    reset,
    watch,
    setValue,
    setFocus,
    formState: { errors },
    setError,
    clearErrors,
  } = useForm<TransactionFormInput, unknown, TransactionFormData>({
    resolver: zodResolver(transactionSchema),
    defaultValues: {
      date: new Date().toISOString().slice(0, 10),
      description: '',
      amountCents: 0,
      type: initialType,
      empresaId: empresaIdContexto,
      categoryId: '',
      notes: '',
      status: 'PAGO',
      dueDate: '',
      tagIds: [],
    },
  })

  // Pre-fill form when editing
  useEffect(() => {
    if (open) {
      setIsProLabore(false)
      setShowNewCategoryInput(false)
      setNewCategoryName('')
      setNewCategoryError('')
      setNewTagName('')
      setNewTagError('')

      if (transaction) {
        reset({
          date: formatDateInput(transaction.date),
          description: transaction.description,
          amountCents: transaction.amountCents,
          type: transaction.type,
          empresaId: transaction.empresaId,
          categoryId: transaction.categoryId,
          notes: transaction.notes ?? '',
          status: transaction.status ?? 'PAGO',
          dueDate: transaction.dueDate ? formatDateInput(transaction.dueDate) : '',
          // Pré-preenche as tags já atribuídas ao editar (Fase 34, Fatia 2).
          tagIds: transaction.tags?.map((t) => t.id) ?? [],
        })
      } else {
        reset({
          date: new Date().toISOString().slice(0, 10),
          description: '',
          amountCents: 0,
          type: initialType,
          empresaId: empresaIdContexto,
          categoryId: '',
          notes: '',
          status: 'PAGO',
          dueDate: '',
          tagIds: [],
        })
      }
    }
  }, [open, transaction, reset, empresaIdContexto, initialType])

  const watchedType = watch('type')
  const watchedAmountCents = watch('amountCents')
  const watchedCategoryId = watch('categoryId')
  const watchedStatus = watch('status') ?? 'PAGO'
  const watchedTagIds = watch('tagIds') ?? []

  // Filter categories by the active context (empresaId null = Casa).
  const filteredCategories = categories.filter(
    (c) => c.empresaId === empresaIdContexto
  )

  // Format amount display for preview
  const amountPreview =
    watchedAmountCents > 0 ? formatBRL(watchedAmountCents) : null

  // Pró-labore multi-empresa (04c-02): habilitado quando o contexto ativo é uma
  // empresa (empresaIdContexto != null) — a empresa de origem É o contexto ativo.
  // No contexto Casa não há empresa de origem, então a opção fica desabilitada.
  //
  // NOTA (30-02): o segmento Pró-labore foi REMOVIDO da UI do modal porque é
  // empresa-only e a Casa não tem pró-labore. O mecanismo abaixo (isProLabore,
  // handleTipoChange, PRO_LABORE_SENTINEL, ramo no onSubmit) permanece PRESERVADO
  // e inerte na Casa (empresaIdContexto === null → no-op), pronto para quando o
  // contexto de empresa chegar. O segmented control só expõe Despesa|Receita.
  function handleTipoChange(value: string) {
    if (value === PRO_LABORE_SENTINEL) {
      if (empresaIdContexto === null) {
        // Casa: sem empresa de origem — opção desabilitada, no-op defensivo.
        return
      }
      setIsProLabore(true)
      // Os campos Descrição e Categoria ficam ocultos no modo pró-labore, mas o
      // resolver (transactionSchema) os exige. Preenche valores sentinela para o
      // handleSubmit(onSubmit) disparar — o service ignora ambos no pró-labore
      // (descrição fixa "Pró-labore" + categoria resolvida via getOrCreate).
      setValue('description', 'Pró-labore', { shouldValidate: true })
      setValue('categoryId', '__pro_labore__', { shouldValidate: true })
      clearErrors(['description', 'categoryId'])
      return
    }
    setIsProLabore(false)
    setValue('type', value as 'ENTRADA' | 'SAIDA', { shouldValidate: false })
  }

  function handleCategoryChange(value: string) {
    if (value === NEW_CATEGORY_SENTINEL) {
      setShowNewCategoryInput(true)
      // Don't change categoryId — keep existing selection
      return
    }
    setShowNewCategoryInput(false)
    setValue('categoryId', value, { shouldValidate: true })
    clearErrors('categoryId')
  }

  function handleAddCategory() {
    if (!newCategoryName.trim()) {
      setNewCategoryError('Digite um nome para a categoria.')
      return
    }
    setNewCategoryError('')

    // Para empresa (empresaId != null) a categoria nasce com kind derivado do tipo
    // do lançamento: ENTRADA → RECEITA, SAIDA → CUSTO. Casa continua com kind null.
    const kind: 'RECEITA' | 'CUSTO' | null =
      empresaIdContexto === null
        ? null
        : watchedType === 'ENTRADA'
        ? 'RECEITA'
        : 'CUSTO'

    startCategoryTransition(async () => {
      const result = await createCategoryAction(null, {
        name: newCategoryName.trim(),
        empresaId: empresaIdContexto,
        kind,
      })

      if (result.success && result.categoryId) {
        const newCat: Category = {
          id: result.categoryId,
          name: newCategoryName.trim(),
          empresaId: empresaIdContexto,
          kind,
          tipo: 'VARIAVEL', // Fase 12: categoria nova nasce VARIAVEL (default)
          userId: '',
          isDefault: false,
          createdAt: new Date(),
        }
        setCategories((prev) => [...prev, newCat])
        setValue('categoryId', result.categoryId, { shouldValidate: true })
        clearErrors('categoryId')
        setShowNewCategoryInput(false)
        setNewCategoryName('')
      } else {
        setNewCategoryError(result.error ?? 'Erro ao criar categoria.')
      }
    })
  }

  // Alterna um tagId em `tagIds` (chip marcado/desmarcado). Mantém o RHF como
  // fonte da verdade — o payload de create/update carrega tagIds sem tratamento
  // extra (schema 34-01).
  function toggleTag(tagId: string) {
    const atual = watchedTagIds
    const proximo = atual.includes(tagId)
      ? atual.filter((id) => id !== tagId)
      : [...atual, tagId]
    setValue('tagIds', proximo, { shouldValidate: false })
  }

  // Inline-create de tag (Fase 34, Fatia 2): cria a tag na hora (escopo userId
  // via action), acrescenta ao estado local, já marca o novo id e limpa o input.
  // Nome duplicado → erro amigável devolvido pela action, sem derrubar o form.
  function handleAddTag() {
    const nome = newTagName.trim()
    if (!nome) {
      setNewTagError('Digite um nome para a tag.')
      return
    }
    setNewTagError('')

    startTagTransition(async () => {
      const result = await createTagAction(null, { name: nome })

      if (result.success && result.tagId) {
        const nova: Tag = {
          id: result.tagId,
          name: nome,
          color: null,
          userId: '',
          createdAt: new Date(),
        }
        setTags((prev) => [...prev, nova])
        setValue('tagIds', [...watchedTagIds, result.tagId], {
          shouldValidate: false,
        })
        setNewTagName('')
      } else {
        setNewTagError(result.error ?? 'Erro ao criar tag.')
      }
    })
  }

  function onSubmit(data: TransactionFormData) {
    if (isProLabore) {
      // A empresa de origem = o contexto ativo (garantido != null: a opção só é
      // selecionável no contexto de empresa). A categoria "Pró-labore" é resolvida
      // no service via getOrCreate, por isso não vai no payload.
      const proLaboreData: ProLaboreFormData = {
        date: data.date,
        amountCents: data.amountCents,
        origemEmpresaId: empresaIdContexto ?? '',
      }

      startTransition(async () => {
        const result = await createProLaboreAction(null, proLaboreData)
        if (result.success) {
          onClose()
          reset()
          setIsProLabore(false)
        } else {
          setError('root', { message: result.error ?? 'Erro desconhecido.' })
        }
      })
      return
    }

    startTransition(async () => {
      // id da linha recém-criada — só no caminho de criação (destaque visual).
      let novoCriadoId: string | undefined

      let result: { success: boolean; error?: string }
      if (isEditing && transaction) {
        result = await updateTransactionAction(null, { ...data, id: transaction.id })
      } else {
        const criada = await createTransactionAction(null, data)
        result = criada
        novoCriadoId = criada.id
      }

      if (result.success) {
        // Toast de sucesso no client (Fase 35, Fatia 1) — editar vs criar.
        toast.success(isEditing ? 'Alterações salvas' : 'Lançamento adicionado')

        // "Salvar e criar outra" (Fase 35, Fatia 2) — só na CRIAÇÃO: mantém o
        // modal aberto, reinicia preservando tipo+data (helper puro testado,
        // zera inclusive categoria e tags) e foca a descrição para o próximo.
        if (!isEditing && criarOutraRef.current) {
          criarOutraRef.current = false
          reset(
            valoresReinicioSheet({
              date: data.date,
              type: data.type,
              empresaId: empresaIdContexto,
            })
          )
          // Limpa os estados locais de UI que não vivem no RHF.
          setShowNewCategoryInput(false)
          setNewCategoryName('')
          setNewCategoryError('')
          setNewTagName('')
          setNewTagError('')
          // Foca a descrição após o reset (próximo tick, já com o DOM limpo).
          requestAnimationFrame(() => setFocus('description'))
          return
        }

        onClose()
        reset()
        // Destaque da linha recém-criada: só na CRIAÇÃO e quando há id novo.
        // Marca ?novo=<id> preservando os demais params (aba/month/empresaId).
        if (!isEditing && novoCriadoId) {
          const params = new URLSearchParams(searchParams.toString())
          params.set('novo', novoCriadoId)
          router.push(`${pathname}?${params.toString()}`)
        }
      } else {
        // Erro: comporta-se como o salvar normal (mantém aberto, mostra erro).
        // Garante que a intenção "criar outra" não fica presa para o próximo submit.
        criarOutraRef.current = false
        setError('root', { message: result.error ?? 'Erro desconhecido.' })
      }
    })
  }

  // "Salvar e criar outra" (Fase 35, Fatia 2): marca a intenção no ref e dispara
  // o MESMO handleSubmit(onSubmit) — toda a validação/categoria inline/tags é
  // reusada. O onSubmit lê criarOutraRef no sucesso da criação.
  function handleSalvarECriarOutra() {
    criarOutraRef.current = true
    handleSubmit(onSubmit)()
  }

  // Read-only mode for paired (pró-labore) transactions
  if (isPaired && transaction) {
    function handleDeletePair() {
      if (!transaction?.pairId) return
      startTransition(async () => {
        await deleteProLaboreAction(transaction.pairId!)
        onClose()
      })
    }

    return (
      <Dialog open={open} onOpenChange={(isOpen) => { if (!isOpen) onClose() }}>
        <DialogContent className="w-[calc(100vw-2rem)] max-w-md max-h-[90vh] overflow-y-auto">
          <DialogHeader className="mb-2">
            <DialogTitle>Editar lançamento</DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            <div className="rounded-lg bg-bg border border-border p-4">
              <p className="text-sm text-text-secondary">
                Este lançamento faz parte de um pró-labore.
              </p>
            </div>

            <Button
              variant="destructive"
              className="w-full min-h-[44px]"
              onClick={handleDeletePair}
              disabled={isPending}
              aria-busy={isPending}
              type="button"
            >
              {isPending ? 'Excluindo…' : 'Excluir pró-labore'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    )
  }

  // The displayed tipo value: when pró-labore is active, show PRO_LABORE_SENTINEL
  // otherwise show the actual type from the form
  const displayTipoValue = isProLabore ? PRO_LABORE_SENTINEL : watchedType

  const sharedFormProps = {
    isEditing,
    isProLabore,
    empresaIdContexto,
    isPending,
    handleSubmit,
    onSubmit,
    control,
    register,
    errors,
    watchedCategoryId,
    watchedStatus,
    watchedType,
    watchedTagIds,
    filteredCategories,
    tags,
    amountPreview,
    setValue,
    clearErrors,
    onClose,
    displayTipoValue,
    handleTipoChange,
    handleCategoryChange,
    showNewCategoryInput,
    newCategoryName,
    setNewCategoryName,
    newCategoryError,
    isCreatingCategory,
    handleAddCategory,
    toggleTag,
    newTagName,
    setNewTagName,
    newTagError,
    isCreatingTag,
    handleAddTag,
    handleSalvarECriarOutra,
  }

  return (
    <Dialog open={open} onOpenChange={(isOpen) => { if (!isOpen && !isPending) onClose() }}>
      <DialogContent className="w-[calc(100vw-2rem)] max-w-md max-h-[90vh] overflow-y-auto">
        <DialogHeader className="mb-2">
          <DialogTitle>
            {isEditing ? 'Editar lançamento' : 'Novo lançamento'}
          </DialogTitle>
        </DialogHeader>
        <SheetFormContent {...sharedFormProps} />
      </DialogContent>
    </Dialog>
  )
}

// ---------------------------------------------------------------------------
// Extracted form content (rendered once inside the centered Dialog)
// ---------------------------------------------------------------------------
interface SheetFormContentProps {
  isEditing: boolean
  isProLabore: boolean
  empresaIdContexto: string | null
  isPending: boolean
  handleSubmit: ReturnType<
    typeof useForm<TransactionFormInput, unknown, TransactionFormData>
  >['handleSubmit']
  onSubmit: (data: TransactionFormData) => void
  control: ReturnType<
    typeof useForm<TransactionFormInput, unknown, TransactionFormData>
  >['control']
  register: ReturnType<
    typeof useForm<TransactionFormInput, unknown, TransactionFormData>
  >['register']
  errors: ReturnType<
    typeof useForm<TransactionFormInput, unknown, TransactionFormData>
  >['formState']['errors']
  watchedCategoryId: string
  watchedStatus: 'PAGO' | 'EM_ABERTO'
  watchedType: 'ENTRADA' | 'SAIDA'
  watchedTagIds: string[]
  filteredCategories: Category[]
  tags: Tag[]
  amountPreview: string | null
  setValue: ReturnType<
    typeof useForm<TransactionFormInput, unknown, TransactionFormData>
  >['setValue']
  clearErrors: ReturnType<
    typeof useForm<TransactionFormInput, unknown, TransactionFormData>
  >['clearErrors']
  onClose: () => void
  displayTipoValue: string
  handleTipoChange: (value: string) => void
  handleCategoryChange: (value: string) => void
  showNewCategoryInput: boolean
  newCategoryName: string
  setNewCategoryName: (name: string) => void
  newCategoryError: string
  isCreatingCategory: boolean
  handleAddCategory: () => void
  toggleTag: (tagId: string) => void
  newTagName: string
  setNewTagName: (name: string) => void
  newTagError: string
  isCreatingTag: boolean
  handleAddTag: () => void
  handleSalvarECriarOutra: () => void
}

function SheetFormContent({
  isEditing,
  isProLabore,
  empresaIdContexto,
  isPending,
  handleSubmit,
  onSubmit,
  control,
  register,
  errors,
  watchedCategoryId,
  watchedStatus,
  watchedType,
  watchedTagIds,
  filteredCategories,
  tags,
  amountPreview,
  setValue,
  displayTipoValue,
  handleCategoryChange,
  showNewCategoryInput,
  newCategoryName,
  setNewCategoryName,
  newCategoryError,
  isCreatingCategory,
  handleAddCategory,
  toggleTag,
  newTagName,
  setNewTagName,
  newTagError,
  isCreatingTag,
  handleAddTag,
  handleSalvarECriarOutra,
}: SheetFormContentProps) {
  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>

      {/* O contexto (Casa/empresa) vem do seletor global, não é escolhido aqui.
          O toggle Casa/Empresa foi removido nesta fatia (04-02). */}

      {/* Tipo — segmented control Despesa (SAIDA) | Receita (ENTRADA), fiel ao
          print 06 (azul no ativo). Substitui o antigo <Select> de Tipo.
          Pró-labore NÃO aparece aqui: é empresa-only e a Casa não tem; o
          mecanismo (isProLabore/handleTipoChange/ramo no onSubmit) segue
          preservado no componente pai para quando o contexto de empresa chegar.
          displayTipoValue segue derivado para manter o estado pró-labore inerte. */}
      <div className="space-y-1.5">
        <Label className="text-sm font-medium text-text-primary">
          Tipo
        </Label>
        <SegmentedControl
          options={[
            { value: 'SAIDA', label: 'Despesa' },
            { value: 'ENTRADA', label: 'Receita' },
          ]}
          value={displayTipoValue}
          onChange={(v) =>
            setValue('type', v as 'ENTRADA' | 'SAIDA', { shouldValidate: false })
          }
          ariaLabel="Tipo do lançamento"
        />
        {errors.type && (
          <p className="text-sm text-destructive" role="alert">{errors.type.message}</p>
        )}
      </div>

      {/* Descrição — largura total (fiel ao print 06).
          Oculta no modo pró-labore (descrição fixa "Pró-labore"). */}
      {!isProLabore && (
        <div className="space-y-1.5">
          <Label htmlFor="description" className="text-sm font-medium text-text-primary">
            Descrição
          </Label>
          <Input
            id="description"
            type="text"
            placeholder="Ex.: Mercado"
            maxLength={120}
            className="min-h-[44px]"
            {...register('description')}
          />
          {errors.description && (
            <p className="text-sm text-destructive" role="alert">{errors.description.message}</p>
          )}
        </div>
      )}

      {/* Valor + Data lado a lado (grid 2 colunas no desktop; empilha no mobile),
          fiel ao print 06. Handlers/register inalterados. */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {/* Valor */}
        <div className="space-y-1.5">
          <Label htmlFor="amountInput" className="text-sm font-medium text-text-primary">
            Valor
          </Label>
          <Input
            id="amountInput"
            type="text"
            inputMode="decimal"
            placeholder="0,00"
            className="min-h-[44px] font-mono"
            onChange={(e) => {
              const cents = parseBRLInput(e.target.value)
              setValue('amountCents', cents, { shouldValidate: true })
            }}
            defaultValue=""
          />
          {amountPreview && (
            <p className="text-sm font-mono text-text-secondary">{amountPreview}</p>
          )}
          {/* Helper text — pró-labore only */}
          {isProLabore && (
            <p className="text-xs text-text-secondary">
              Uma única operação cria os dois lançamentos atomicamente.
            </p>
          )}
          {errors.amountCents && (
            <p className="text-sm text-destructive" role="alert">{errors.amountCents.message}</p>
          )}
        </div>

        {/* Data */}
        <div className="space-y-1.5">
          <Label htmlFor="date" className="text-sm font-medium text-text-primary">
            Data
          </Label>
          <Input
            id="date"
            type="date"
            className="min-h-[44px]"
            {...register('date')}
          />
          {errors.date && (
            <p className="text-sm text-destructive" role="alert">{errors.date.message}</p>
          )}
        </div>
      </div>

      {/* Status (pago / em aberto) + Vencimento (C1) — ocultos no pró-labore
          (par atômico sempre efetivado como PAGO; não ganha status). Default
          desligado = PAGO (lançamento comum já aconteceu).
          Rótulo mantido como "Deixar em aberto" para preservar o valor gravado
          em `status` (ligado = EM_ABERTO), conforme UI-SPEC. */}
      {!isProLabore && (
        <>
          <div className="flex items-center justify-between min-h-[44px]">
            <Label
              htmlFor="status-toggle"
              className="text-sm font-medium text-text-primary"
            >
              Deixar em aberto (a pagar)
            </Label>
            <Controller
              name="status"
              control={control}
              render={({ field }) => (
                <span className="inline-flex min-h-[44px] items-center">
                  <Switch
                    id="status-toggle"
                    checked={field.value === 'EM_ABERTO'}
                    onCheckedChange={(checked) =>
                      setValue('status', checked ? 'EM_ABERTO' : 'PAGO', {
                        shouldValidate: true,
                      })
                    }
                  />
                </span>
              )}
            />
          </div>

          {/* Vencimento — visível só quando "em aberto" */}
          {watchedStatus === 'EM_ABERTO' && (
            <div className="space-y-1.5">
              <Label
                htmlFor="dueDate"
                className="text-sm font-medium text-text-primary"
              >
                Vencimento (opcional)
              </Label>
              <Input
                id="dueDate"
                type="date"
                className="min-h-[44px]"
                {...register('dueDate')}
              />
              {errors.dueDate && (
                <p className="text-sm text-destructive" role="alert">
                  {errors.dueDate.message}
                </p>
              )}
            </div>
          )}
        </>
      )}

      {/* Categoria — oculta no modo pró-labore (categoria fixa "Pró-labore",
          resolvida no service via getOrCreate; PL-02) */}
      {!isProLabore && (
      <div className="space-y-1.5">
        <Label htmlFor="categoryId" className="text-sm font-medium text-text-primary">
          Categoria
        </Label>
        <Select
          value={watchedCategoryId || undefined}
          onValueChange={handleCategoryChange}
        >
          <SelectTrigger id="categoryId" className="min-h-[44px]">
            <SelectValue placeholder="Selecione uma categoria" />
          </SelectTrigger>
          <SelectContent>
            {filteredCategories.length === 0 ? (
              <SelectItem value="_empty" disabled>
                Nenhuma categoria para esta conta
              </SelectItem>
            ) : (
              filteredCategories.map((cat) => (
                <SelectItem key={cat.id} value={cat.id}>
                  {cat.name}
                </SelectItem>
              ))
            )}
            <SelectSeparator />
            <SelectItem value={NEW_CATEGORY_SENTINEL}>
              + Nova categoria…
            </SelectItem>
          </SelectContent>
        </Select>

        {/* Inline new category input */}
        {showNewCategoryInput && (
          <div className="mt-2 space-y-2">
            <Input
              type="text"
              placeholder="Nome da nova categoria"
              maxLength={50}
              value={newCategoryName}
              onChange={(e) => setNewCategoryName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault()
                  handleAddCategory()
                }
              }}
              className="min-h-[44px]"
              autoFocus
            />
            {newCategoryError && (
              <p className="text-sm text-destructive" role="alert">{newCategoryError}</p>
            )}
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="min-h-[44px] w-full"
              onClick={handleAddCategory}
              disabled={isCreatingCategory}
              aria-busy={isCreatingCategory}
            >
              {isCreatingCategory ? 'Adicionando…' : 'Adicionar'}
            </Button>
          </div>
        )}

        {errors.categoryId && (
          <p className="text-sm text-destructive" role="alert">{errors.categoryId.message}</p>
        )}
      </div>
      )}

      {/* Tags (Fase 34, Fatia 2) — chips marcáveis + "Nova tag" (inline-create).
          Oculto no modo pró-labore (como os demais campos). Opcional: sem seleção
          é o normal. Cada chip alterna o id em tagIds (RHF). Cor só apresentação
          (corDaTag). ≥44px de toque; pt-BR. */}
      {!isProLabore && (
        <div className="space-y-1.5">
          <Label className="text-sm font-medium text-text-primary">
            Tags (opcional)
          </Label>

          {tags.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {tags.map((tag) => {
                const cor = corDaTag(tag.color)
                const marcado = watchedTagIds.includes(tag.id)
                return (
                  <button
                    key={tag.id}
                    type="button"
                    onClick={() => toggleTag(tag.id)}
                    aria-pressed={marcado}
                    className={cn(
                      'inline-flex min-h-[44px] items-center gap-1.5 rounded-full border px-3 text-sm transition-colors',
                      marcado
                        ? cn(cor.bgLight, cor.text, 'border-transparent font-medium')
                        : 'border-border bg-card text-text-secondary hover:bg-bg'
                    )}
                  >
                    {marcado && <Check size={14} aria-hidden="true" />}
                    {tag.name}
                  </button>
                )
              })}
            </div>
          )}

          {/* Inline-create de tag */}
          <div className="mt-2 flex items-start gap-2">
            <Input
              type="text"
              placeholder="Nova tag"
              maxLength={50}
              value={newTagName}
              onChange={(e) => setNewTagName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault()
                  handleAddTag()
                }
              }}
              className="min-h-[44px] flex-1"
            />
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="min-h-[44px] shrink-0"
              onClick={handleAddTag}
              disabled={isCreatingTag}
              aria-busy={isCreatingTag}
            >
              {isCreatingTag ? 'Adicionando…' : 'Adicionar'}
            </Button>
          </div>
          {newTagError && (
            <p className="text-sm text-destructive" role="alert">{newTagError}</p>
          )}
        </div>
      )}

      {/* Observação — hidden in pró-labore mode */}
      {!isProLabore && (
        <div className="space-y-1.5">
          <Label htmlFor="notes" className="text-sm font-medium text-text-primary">
            Observação (opcional)
          </Label>
          <Input
            id="notes"
            type="text"
            placeholder="Opcional"
            maxLength={200}
            className="min-h-[44px]"
            {...register('notes')}
          />
          {errors.notes && (
            <p className="text-sm text-destructive" role="alert">{errors.notes.message}</p>
          )}
        </div>
      )}

      {/* Root error (server action error) */}
      {errors.root && (
        <p
          role="alert"
          aria-live="polite"
          className="text-sm text-destructive"
        >
          {errors.root.message}
        </p>
      )}

      {/* Rodapé: botão de confirmar CIRCULAR azul (✓), centralizado, ≥44px,
          fiel ao print 06. Estado "salvando" via aria-busy/disabled. Dispara o
          MESMO handleSubmit(onSubmit). O aria-label dá o texto acessível
          equivalente aos antigos rótulos. */}
      <div className="flex items-center justify-center gap-3 pt-2">
        {/* "Salvar e criar outra" (Fase 35, Fatia 2) — SÓ no modo criar (não no
            editar nem no pró-labore). Dispara o MESMO submit marcando a intenção;
            no sucesso o modal fica aberto e o form reinicia preservando tipo+data.
            Secundário (outline), ≥44px, pt-BR. */}
        {!isEditing && !isProLabore && (
          <Button
            type="button"
            variant="outline"
            disabled={isPending}
            aria-busy={isPending}
            onClick={handleSalvarECriarOutra}
            className="min-h-[44px]"
          >
            Salvar e criar outra
          </Button>
        )}
        <button
          type="submit"
          disabled={isPending}
          aria-busy={isPending}
          aria-label={
            isPending
              ? 'Salvando…'
              : isProLabore
              ? 'Registrar Pró-labore'
              : isEditing
              ? 'Salvar alterações'
              : 'Salvar lançamento'
          }
          className="flex h-14 w-14 min-h-[44px] min-w-[44px] items-center justify-center rounded-full bg-casa text-white shadow-sm transition-transform hover:scale-105 active:scale-95 disabled:opacity-60 disabled:hover:scale-100"
        >
          <Check size={24} aria-hidden="true" />
        </button>
      </div>
    </form>
  )
}
