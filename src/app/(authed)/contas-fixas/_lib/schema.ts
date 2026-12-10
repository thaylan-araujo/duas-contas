// src/app/(authed)/contas-fixas/_lib/schema.ts
// Zod schemas only — no 'use server' or 'use client'
import { z } from 'zod'

// --- Conta fixa (FIXA-01) + parcelamento (Fase 13, C1/C5) ---

// Base object (sem refine) para o update poder .extend() antes de re-aplicar o
// refine — um ZodEffects (pós-refine) não pode ser estendido. Mesmo padrão do goal.
const fixedAccountBase = z.object({
  name: z.string().min(1, 'O nome é obrigatório.'),
  dueDay: z
    .number()
    .int()
    .min(1, 'Informe um dia entre 1 e 31.')
    .max(31, 'Informe um dia entre 1 e 31.'),
  amountCents: z.number().int().positive('Digite um valor maior que zero.'),
  autoDebit: z.boolean(),
  isVariableAmount: z.boolean(),
  // quick-tzf — direção da fixa. .default('DESPESA') mantém retrocompat: input
  // sem direcao parseia como DESPESA (mesmo idioma de recorrencia). Flui sozinho
  // pelo service (spread `data`) e pelo action (`...parsed.data`).
  direcao: z.enum(['DESPESA', 'RECEITA']).default('DESPESA'),
  // Categoria da Casa onde a fixa gerada entra (14-02, C3). Opcional: vazio →
  // fallback "Contas fixas" na geração mensal (14-01). Flui sozinho pelo service
  // (spread `data`) e pelo action (`...parsed.data`). NÃO adicione `parcelaAtual`
  // aqui: é campo SÓ de formulário — se entrar, vazaria coluna inexistente ao Prisma.
  categoryId: z.string().optional(),
  // Parcelamento: FIXA = conta fixa normal; PARCELADA = compra parcelada.
  // .default('FIXA') mantém a retrocompatibilidade: input sem recorrencia parseia
  // como FIXA (comportamento atual). O form usa z.input/z.output no useForm para
  // casar com o Resolver do react-hook-form.
  recorrencia: z.enum(['FIXA', 'PARCELADA']).default('FIXA'),
  totalParcelas: z.number().int().positive().optional(),
  // O formulário manda "" quando a conta é FIXA (campo do mês escondido/zerado).
  // `.optional()` só perdoa `undefined`, então aceitamos "" explicitamente
  // (literal) — senão a conta FIXA não salva. O refine abaixo ainda exige um
  // mês válido quando a conta é PARCELADA (length > 0).
  parcelaInicioMonth: z
    .union([z.literal(''), z.string().regex(/^\d{4}-\d{2}$/)])
    .optional(),
  local: z.string().optional(),
})

// Quando PARCELADA, nº de parcelas E mês da 1ª parcela são obrigatórios.
// Quando FIXA, ambos são ignorados (comportamento atual preservado).
// Dois refines para apontar a mensagem no campo faltante correto.
const parceladoTotalRefine = {
  message: 'Informe o número de parcelas.',
  path: ['totalParcelas'],
}

const parceladoInicioRefine = {
  message: 'Informe o mês da 1ª parcela.',
  path: ['parcelaInicioMonth'],
}

const requireTotalParcelas = (d: {
  recorrencia: 'FIXA' | 'PARCELADA'
  totalParcelas?: number
}) => d.recorrencia !== 'PARCELADA' || (typeof d.totalParcelas === 'number' && d.totalParcelas >= 1)

const requireParcelaInicio = (d: {
  recorrencia: 'FIXA' | 'PARCELADA'
  parcelaInicioMonth?: string
}) =>
  d.recorrencia !== 'PARCELADA' ||
  (typeof d.parcelaInicioMonth === 'string' && d.parcelaInicioMonth.length > 0)

export const fixedAccountSchema = fixedAccountBase
  .refine(requireTotalParcelas, parceladoTotalRefine)
  .refine(requireParcelaInicio, parceladoInicioRefine)

// Output (pós-parse: recorrencia sempre presente) — o que o action/service recebem.
export type FixedAccountFormData = z.infer<typeof fixedAccountSchema>
// Input (pré-parse: recorrencia opcional por causa do .default) — usado no useForm.
export type FixedAccountFormInput = z.input<typeof fixedAccountSchema>

export const updateFixedAccountSchema = fixedAccountBase
  .extend({ id: z.string().min(1, 'ID obrigatório') })
  .refine(requireTotalParcelas, parceladoTotalRefine)
  .refine(requireParcelaInicio, parceladoInicioRefine)

export type UpdateFixedAccountFormData = z.infer<typeof updateFixedAccountSchema>

// --- Gasto anual (FIXA-02) ---

export const annualExpenseSchema = z.object({
  name: z.string().min(1, 'O nome é obrigatório.'),
  yearlyCents: z.number().int().positive('Digite um valor maior que zero.'),
  dueMonth: z.number().int().min(1).max(12),
})

export type AnnualExpenseFormData = z.infer<typeof annualExpenseSchema>

export const updateAnnualExpenseSchema = annualExpenseSchema.extend({
  id: z.string().min(1, 'ID obrigatório'),
})

export type UpdateAnnualExpenseFormData = z.infer<typeof updateAnnualExpenseSchema>

// --- Meta de poupança (META-01) ---

// Base object (without refine) so the update variant can .extend() before
// re-applying the refine — a ZodEffects (post-refine) cannot be extended.
const goalBase = z.object({
  name: z.string().min(1, 'O nome é obrigatório.'),
  targetCents: z.number().int().nonnegative(),
  savedCents: z.number().int().nonnegative(),
  deadline: z
    .string()
    .regex(/^\d{4}-\d{2}$/)
    .optional(),
  // Emoji/ícone opcional da meta (Fase 36 — apresentação). Flui sozinho por
  // createGoalService/updateGoalService (que espalham `...rest`). String vazia é
  // normalizada para undefined no GoalSheet antes de chegar aqui.
  icon: z.string().optional(),
})

const savedNotGreaterThanTarget = (d: { savedCents: number; targetCents: number }) =>
  d.savedCents <= d.targetCents

const savedRefineOpts = {
  message: 'O valor guardado não pode ser maior que a meta.',
  path: ['savedCents'],
}

export const goalSchema = goalBase.refine(savedNotGreaterThanTarget, savedRefineOpts)

export type GoalFormData = z.infer<typeof goalSchema>

export const updateGoalSchema = goalBase
  .extend({ id: z.string().min(1, 'ID obrigatório') })
  .refine(savedNotGreaterThanTarget, savedRefineOpts)

export type UpdateGoalFormData = z.infer<typeof updateGoalSchema>

// --- Movimento de meta: aporte/retirada (Fase 36 — META-01) ---
// O `tipo` (APORTE/RETIRADA) NÃO entra aqui: é definido pela action
// (aportarMetaAction/retirarMetaAction), nunca pelo input do cliente.
export const goalMovementSchema = z.object({
  goalId: z.string().min(1, 'ID obrigatório'),
  amountCents: z.number().int().positive('Digite um valor maior que zero.'),
  // data no formato ISO 'yyyy-MM-dd' (o service converte para Date sem drift de fuso).
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Informe uma data válida.'),
  note: z.string().optional(),
})

export type GoalMovementFormData = z.infer<typeof goalMovementSchema>
