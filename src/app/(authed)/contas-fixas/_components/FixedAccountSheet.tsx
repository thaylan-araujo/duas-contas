'use client'
// src/app/(authed)/contas-fixas/_components/FixedAccountSheet.tsx
import { useEffect, useState, useTransition } from 'react'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { formatBRL } from '@/lib/format'
import { parseBRLInput } from '../_lib/money'
import {
  fixedAccountSchema,
  type FixedAccountFormData,
  type FixedAccountFormInput,
} from '../_lib/schema'
import {
  createFixedAccountAction,
  updateFixedAccountAction,
} from '../_lib/actions'
import type { CasaCategory } from '../_lib/loader'
import {
  inicioDaParcelaAtual,
  parcelaNumero,
} from '@/app/(authed)/visao-geral/_lib/geracao-mensal'

export interface ExistingFixedAccount {
  id: string
  name: string
  dueDay: number
  amountCents: number
  direcao: 'DESPESA' | 'RECEITA'
  autoDebit: boolean
  isVariableAmount: boolean
  recorrencia: 'FIXA' | 'PARCELADA'
  totalParcelas: number | null
  parcelaInicioMonth: string | null
  local: string | null
  categoryId: string | null
}

/** Nome da categoria Casa usada como padrão no seletor (14-01 / UI-SPEC). */
const CONTAS_FIXAS_CATEGORIA = 'Contas fixas'

/** Mês atual no formato 'YYYY-MM' (default do seletor de 1ª parcela). */
function currentMonth(): string {
  const now = new Date()
  const mm = String(now.getMonth() + 1).padStart(2, '0')
  return `${now.getFullYear()}-${mm}`
}

interface FixedAccountSheetProps {
  open: boolean
  onClose: () => void
  account?: ExistingFixedAccount
  categories: CasaCategory[]
  /** Direção inicial na CRIAÇÃO (ignorada na edição, que usa a da conta). */
  direcao?: 'DESPESA' | 'RECEITA'
}

export function FixedAccountSheet({
  open,
  onClose,
  account,
  categories,
  direcao: direcaoInicial = 'DESPESA',
}: FixedAccountSheetProps) {
  const isEditing = !!account
  const [isPending, startTransition] = useTransition()
  // id da categoria "Contas fixas" (padrão na criação), se existir na Casa.
  const defaultCategoryId = categories.find(
    (c) => c.name === CONTAS_FIXAS_CATEGORIA
  )?.id
  // parcelaAtual (X) é campo SÓ de formulário (não está no schema): estado local.
  // parcelaInicioMonth (persistido) é derivado dele no submit via inicioDaParcelaAtual.
  const [parcelaAtual, setParcelaAtual] = useState<number | undefined>(undefined)
  const [parcelaAtualErro, setParcelaAtualErro] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    control,
    reset,
    watch,
    setValue,
    formState: { errors },
    setError,
  } = useForm<FixedAccountFormInput, unknown, FixedAccountFormData>({
    resolver: zodResolver(fixedAccountSchema),
    defaultValues: {
      name: '',
      dueDay: 1,
      amountCents: 0,
      direcao: 'DESPESA',
      autoDebit: false,
      isVariableAmount: false,
      recorrencia: 'FIXA',
      totalParcelas: undefined,
      parcelaInicioMonth: '',
      local: '',
      categoryId: undefined,
    },
  })

  useEffect(() => {
    if (open) {
      setParcelaAtualErro(null)
      if (account) {
        reset({
          name: account.name,
          dueDay: account.dueDay,
          amountCents: account.amountCents,
          direcao: account.direcao,
          autoDebit: account.autoDebit,
          isVariableAmount: account.isVariableAmount,
          recorrencia: account.recorrencia,
          totalParcelas: account.totalParcelas ?? undefined,
          parcelaInicioMonth: account.parcelaInicioMonth ?? '',
          local: account.local ?? '',
          categoryId: account.categoryId ?? undefined,
        })
        // Edição de parcelamento: deriva a parcela atual já calculada para exibir
        // (UI-SPEC "na edição mostra a parcela atual já calculada").
        if (account.recorrencia === 'PARCELADA' && account.parcelaInicioMonth) {
          setParcelaAtual(parcelaNumero(account.parcelaInicioMonth, currentMonth()))
        } else {
          setParcelaAtual(undefined)
        }
      } else {
        reset({
          name: '',
          dueDay: 1,
          amountCents: 0,
          direcao: direcaoInicial,
          autoDebit: false,
          isVariableAmount: false,
          recorrencia: 'FIXA',
          totalParcelas: undefined,
          parcelaInicioMonth: '',
          local: '',
          categoryId: defaultCategoryId,
        })
        setParcelaAtual(undefined)
      }
    }
  }, [open, account, reset, defaultCategoryId, direcaoInicial])

  const watchedAmount = watch('amountCents')
  const watchIsVariable = watch('isVariableAmount')
  const watchDirecao = watch('direcao')
  const ehReceita = watchDirecao === 'RECEITA'
  // Receita nunca parcela nem é "a definir": o Switch de parcelado fica escondido,
  // então sempre tratamos como não-parcelada quando é receita.
  const watchParcelado = !ehReceita && watch('recorrencia') === 'PARCELADA'
  const watchTotalParcelas = watch('totalParcelas')
  const amountPreview = watchedAmount > 0 ? formatBRL(watchedAmount) : null
  const totalParcelamento =
    watchParcelado && watchedAmount > 0 && (watchTotalParcelas ?? 0) > 0
      ? formatBRL(watchedAmount * (watchTotalParcelas ?? 0))
      : null

  function onSubmit(data: FixedAccountFormData) {
    // RECEITA: caminho simples — nunca grava parcelamento nem "a definir".
    // Força recorrencia FIXA e isVariableAmount false, descarta campos de parcela.
    if (data.direcao === 'RECEITA') {
      const payload: FixedAccountFormData = {
        ...data,
        recorrencia: 'FIXA',
        isVariableAmount: false,
        totalParcelas: undefined,
        parcelaInicioMonth: undefined,
        local: data.local?.trim() ? data.local.trim() : undefined,
      }
      startTransition(async () => {
        const result = isEditing
          ? await updateFixedAccountAction(null, { ...payload, id: account!.id })
          : await createFixedAccountAction(null, payload)
        if (result.success) {
          onClose()
          reset()
        } else {
          setError('root', { message: result.error ?? 'Erro desconhecido.' })
        }
      })
      return
    }

    // FIXA ignora os campos de parcela; strings vazias viram undefined para não
    // gravar '' no banco (o Prisma trata undefined como "não setar").
    let payload: FixedAccountFormData
    if (data.recorrencia === 'PARCELADA') {
      // parcelaAtual é SÓ-formulário: valida aqui (inteiro ≥ 1) e deriva o campo
      // persistido parcelaInicioMonth = inicioDaParcelaAtual(mês atual, X). O
      // payload NUNCA leva parcelaAtual (T-14-04: não vaza coluna ao Prisma).
      if (
        parcelaAtual === undefined ||
        !Number.isInteger(parcelaAtual) ||
        parcelaAtual < 1
      ) {
        setParcelaAtualErro('Informe em qual parcela você está')
        return
      }
      setParcelaAtualErro(null)
      const parcelaInicioMonth = inicioDaParcelaAtual(currentMonth(), parcelaAtual)
      payload = {
        ...data,
        parcelaInicioMonth,
        local: data.local?.trim() ? data.local.trim() : undefined,
      }
    } else {
      payload = {
        ...data,
        totalParcelas: undefined,
        parcelaInicioMonth: undefined,
        local: data.local?.trim() ? data.local.trim() : undefined,
      }
    }
    startTransition(async () => {
      const result = isEditing
        ? await updateFixedAccountAction(null, { ...payload, id: account!.id })
        : await createFixedAccountAction(null, payload)
      if (result.success) {
        onClose()
        reset()
      } else {
        setError('root', { message: result.error ?? 'Erro desconhecido.' })
      }
    })
  }

  const title = ehReceita
    ? isEditing
      ? 'Editar receita recorrente'
      : 'Nova receita recorrente'
    : isEditing
      ? 'Editar conta fixa'
      : 'Nova conta fixa'

  const formBody = (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 pb-6" noValidate>
      <div className="space-y-1.5">
        <Label className="text-sm font-medium text-text-primary">Tipo</Label>
        <Controller
          name="direcao"
          control={control}
          render={({ field }) => (
            <div className="grid grid-cols-2 gap-2" role="group" aria-label="Tipo da conta fixa">
              <button
                type="button"
                aria-pressed={field.value !== 'RECEITA'}
                onClick={() => field.onChange('DESPESA')}
                className={`min-h-[44px] rounded-lg border px-3 text-sm font-medium transition-colors ${
                  field.value !== 'RECEITA'
                    ? 'border-casa bg-casa-light text-casa'
                    : 'border-border bg-card text-text-secondary hover:bg-bg'
                }`}
              >
                Despesa fixa
              </button>
              <button
                type="button"
                aria-pressed={field.value === 'RECEITA'}
                onClick={() => field.onChange('RECEITA')}
                className={`min-h-[44px] rounded-lg border px-3 text-sm font-medium transition-colors ${
                  field.value === 'RECEITA'
                    ? 'border-casa bg-casa-light text-casa'
                    : 'border-border bg-card text-text-secondary hover:bg-bg'
                }`}
              >
                Receita recorrente
              </button>
            </div>
          )}
        />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="fa-name" className="text-sm font-medium text-text-primary">
          Nome
        </Label>
        <Input id="fa-name" type="text" className="min-h-[44px]" {...register('name')} />
        {errors.name && (
          <p className="text-sm text-destructive" role="alert">{errors.name.message}</p>
        )}
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="fa-categoryId" className="text-sm font-medium text-text-primary">
          Categoria
        </Label>
        <Controller
          name="categoryId"
          control={control}
          render={({ field }) => (
            <Select
              value={field.value || undefined}
              onValueChange={field.onChange}
            >
              <SelectTrigger id="fa-categoryId" className="min-h-[44px]">
                <SelectValue placeholder="Selecione uma categoria" />
              </SelectTrigger>
              <SelectContent>
                {categories.map((cat) => (
                  <SelectItem key={cat.id} value={cat.id}>
                    {cat.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="fa-dueDay" className="text-sm font-medium text-text-primary">
          {ehReceita ? 'Dia que recebe' : 'Dia de vencimento'}
        </Label>
        <Input
          id="fa-dueDay"
          type="number"
          min={1}
          max={31}
          className="min-h-[44px] font-mono"
          {...register('dueDay', { valueAsNumber: true })}
        />
        {errors.dueDay && (
          <p className="text-sm text-destructive" role="alert">{errors.dueDay.message}</p>
        )}
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="fa-amount" className="text-sm font-medium text-text-primary">
          {watchParcelado ? 'Valor da parcela' : 'Valor'}
        </Label>
        <Input
          id="fa-amount"
          type="text"
          inputMode="decimal"
          placeholder="0,00"
          className="min-h-[44px] font-mono"
          onChange={(e) =>
            setValue('amountCents', parseBRLInput(e.target.value), {
              shouldValidate: true,
            })
          }
          defaultValue={account ? (account.amountCents / 100).toFixed(2).replace('.', ',') : ''}
        />
        {amountPreview && (
          <p className="text-sm font-mono text-text-secondary">{amountPreview}</p>
        )}
        {totalParcelamento && (
          <p className="text-sm font-mono text-text-secondary">
            Total: {totalParcelamento} ({watchTotalParcelas} parcelas)
          </p>
        )}
        {watchIsVariable && (
          <p className="text-sm text-text-secondary">
            Luz/água: o valor é definido ao marcar pago.
          </p>
        )}
        {errors.amountCents && (
          <p className="text-sm text-destructive" role="alert">{errors.amountCents.message}</p>
        )}
      </div>

      {watchParcelado && (
        <>
          <div className="space-y-1.5">
            <Label htmlFor="fa-totalParcelas" className="text-sm font-medium text-text-primary">
              Nº de parcelas
            </Label>
            <Input
              id="fa-totalParcelas"
              type="number"
              min={1}
              className="min-h-[44px] font-mono"
              {...register('totalParcelas', { valueAsNumber: true })}
            />
            {errors.totalParcelas && (
              <p className="text-sm text-destructive" role="alert">{errors.totalParcelas.message}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="fa-parcelaAtual" className="text-sm font-medium text-text-primary">
              Em qual parcela você está?
            </Label>
            <Input
              id="fa-parcelaAtual"
              type="number"
              min={1}
              className="min-h-[44px] font-mono"
              value={parcelaAtual ?? ''}
              onChange={(e) => {
                const v = e.target.value
                setParcelaAtual(v === '' ? undefined : Number(v))
                if (parcelaAtualErro) setParcelaAtualErro(null)
              }}
            />
            <p className="text-sm text-text-secondary">o app calcula o resto</p>
            {parcelaAtual !== undefined &&
              parcelaAtual >= 1 &&
              (watchTotalParcelas ?? 0) > 0 && (
                <p className="text-sm font-mono text-text-secondary">
                  parcela {parcelaAtual} de {watchTotalParcelas}
                </p>
              )}
            {parcelaAtualErro && (
              <p className="text-sm text-destructive" role="alert">{parcelaAtualErro}</p>
            )}
          </div>
        </>
      )}

      {!ehReceita && (
        <div className="space-y-1.5">
          <Label htmlFor="fa-local" className="text-sm font-medium text-text-primary">
            Onde (opcional)
          </Label>
          <Input
            id="fa-local"
            type="text"
            placeholder="ex.: cartão do sogro"
            className="min-h-[44px]"
            {...register('local')}
          />
          {errors.local && (
            <p className="text-sm text-destructive" role="alert">{errors.local.message}</p>
          )}
        </div>
      )}

      {!ehReceita && (
        <div className="flex items-center justify-between min-h-[44px]">
          <Label htmlFor="fa-parcelado" className="text-sm font-medium text-text-primary">
            É parcelado?
          </Label>
          <Controller
            name="recorrencia"
            control={control}
            render={({ field }) => (
              <span className="inline-flex min-h-[44px] items-center">
                <Switch
                  id="fa-parcelado"
                  checked={field.value === 'PARCELADA'}
                  onCheckedChange={(v) => {
                    field.onChange(v ? 'PARCELADA' : 'FIXA')
                    // Ao ligar, inicializa a parcela atual com 1 (o mês da 1ª parcela
                    // é derivado só no submit via inicioDaParcelaAtual — não setamos
                    // mais parcelaInicioMonth diretamente aqui).
                    if (v && parcelaAtual === undefined) {
                      setParcelaAtual(1)
                    }
                  }}
                />
              </span>
            )}
          />
        </div>
      )}

      {!ehReceita && (
        <div className="flex items-center justify-between min-h-[44px]">
          <Label htmlFor="fa-isVariable" className="text-sm font-medium text-text-primary">
            Valor variável (a definir)
          </Label>
          <Controller
            name="isVariableAmount"
            control={control}
            render={({ field }) => (
              <span className="inline-flex min-h-[44px] items-center">
                <Switch
                  id="fa-isVariable"
                  checked={field.value}
                  onCheckedChange={field.onChange}
                />
              </span>
            )}
          />
        </div>
      )}

      {!ehReceita && (
        <div className="flex items-center justify-between min-h-[44px]">
          <Label htmlFor="fa-autoDebit" className="text-sm font-medium text-text-primary">
            Débito automático
          </Label>
          <Controller
            name="autoDebit"
            control={control}
            render={({ field }) => (
              <span className="inline-flex min-h-[44px] items-center">
                <Switch
                  id="fa-autoDebit"
                  checked={field.value}
                  onCheckedChange={field.onChange}
                />
              </span>
            )}
          />
        </div>
      )}

      {errors.root && (
        <p role="alert" aria-live="polite" className="text-sm text-destructive">
          {errors.root.message}
        </p>
      )}

      <Button type="submit" disabled={isPending} aria-busy={isPending} className="w-full min-h-[44px]">
        {isPending ? 'Salvando…' : isEditing ? 'Salvar alterações' : 'Salvar'}
      </Button>
    </form>
  )

  return (
    <Sheet open={open} onOpenChange={(isOpen) => { if (!isOpen && !isPending) onClose() }}>
      <SheetContent side="bottom" className="lg:hidden max-h-[90vh] overflow-y-auto rounded-t-2xl">
        <SheetHeader className="mb-6"><SheetTitle>{title}</SheetTitle></SheetHeader>
        {formBody}
      </SheetContent>
      <SheetContent side="right" className="hidden lg:flex flex-col w-[420px] overflow-y-auto">
        <SheetHeader className="mb-6"><SheetTitle>{title}</SheetTitle></SheetHeader>
        {formBody}
      </SheetContent>
    </Sheet>
  )
}
