// src/app/(authed)/lancamentos/_lib/schema.ts
// Zod schemas only — no 'use server' or 'use client'
import { z } from 'zod'

export const transactionSchema = z.object({
  date: z.string().min(1, 'Data obrigatória'),
  description: z.string().min(1, 'A descrição é obrigatória.').max(120, 'Máximo 120 caracteres'),
  amountCents: z.number().int().positive('Digite um valor maior que zero.'),
  type: z.enum(['ENTRADA', 'SAIDA']),
  empresaId: z.string().nullable(), // null = Casa
  categoryId: z.string().min(1, 'Selecione uma categoria.'),
  notes: z.string().max(200, 'Máximo 200 caracteres').optional(),
  // Fatia 03 (C1): toda despesa avulsa pode ser "em aberto". Default PAGO —
  // um lançamento comum já aconteceu (não muda o comportamento anterior).
  status: z.enum(['PAGO', 'EM_ABERTO']).default('PAGO'),
  // Vencimento opcional (string vazia = sem vencimento); relevante quando EM_ABERTO.
  dueDate: z.string().optional(),
  // Fase 34 (TAGS-01): tags opcionais — array de ids. Ausente/undefined = não mexe
  // nos vínculos; [] = limpa; [ids] = conecta/substitui o conjunto (M2M).
  tagIds: z.array(z.string()).optional(),
})

// Output type (status obrigatório — default já aplicado). Usado no service/actions.
export type TransactionFormData = z.infer<typeof transactionSchema>
// Input type (status opcional por causa do .default()). Usado como TFieldValues
// no useForm, para casar com o input type que o zodResolver infere.
export type TransactionFormInput = z.input<typeof transactionSchema>

export const updateTransactionSchema = transactionSchema.extend({
  id: z.string().min(1, 'ID obrigatório'),
})

export type UpdateTransactionFormData = z.infer<typeof updateTransactionSchema>

// --- Pró-labore schema (LANC-05 / 04c-02) ---
// O pró-labore sempre sai de uma empresa específica (a origem) para a Casa.
// A categoria "Pró-labore" é resolvida pelo service via getOrCreate (não é mais
// escolhida no form — PL-02), por isso `categoryId` saiu do schema.
export const proLaboreSchema = z.object({
  date: z.string().min(1, 'Data obrigatória'),
  amountCents: z.number().int().positive('Valor deve ser maior que zero.'),
  origemEmpresaId: z.string().min(1, 'Selecione a empresa de origem.'),
})

export type ProLaboreFormData = z.infer<typeof proLaboreSchema>

// --- Category schemas (LANC-06) ---

export const categoryCreateSchema = z.object({
  name: z.string().min(1, 'Nome obrigatório').max(50, 'Máximo 50 caracteres'),
  empresaId: z.string().nullable(), // null = Casa
  kind: z.enum(['RECEITA', 'CUSTO']).nullable().optional(), // null para Casa
  // Fase 12: tipo da categoria da Casa (CONTA|VARIAVEL). Default VARIAVEL —
  // categorias de empresa recebem o default mas o campo é ignorado (12-03).
  tipo: z.enum(['CONTA', 'VARIAVEL']).default('VARIAVEL'),
})

export type CategoryCreateData = z.infer<typeof categoryCreateSchema>
// Input type (tipo opcional por causa do .default()). Usado pela Server Action,
// para que callers que não enviam tipo continuem válidos (o parse aplica o default).
export type CategoryCreateInput = z.input<typeof categoryCreateSchema>

export const categoryUpdateSchema = z.object({
  id: z.string().min(1, 'ID obrigatório'),
  name: z.string().min(1, 'Nome obrigatório').max(50, 'Máximo 50 caracteres'),
  // Fase 12: tipo reclassificável (UI em 12-03). Opcional — update de name puro
  // continua válido sem enviar tipo.
  tipo: z.enum(['CONTA', 'VARIAVEL']).optional(),
})

export type CategoryUpdateData = z.infer<typeof categoryUpdateSchema>

// --- Tag schemas (Fase 34 / TAGS-01) ---
// Espelham os de Category: nome 1..50, escopo por userId (lido da sessão na action).

export const tagCreateSchema = z.object({
  name: z.string().min(1, 'Nome obrigatório').max(50, 'Máximo 50 caracteres'),
  color: z.string().optional(),
})

export type TagCreateData = z.infer<typeof tagCreateSchema>

export const tagUpdateSchema = z.object({
  id: z.string().min(1, 'ID obrigatório'),
  name: z.string().min(1, 'Nome obrigatório').max(50, 'Máximo 50 caracteres'),
})

export type TagUpdateData = z.infer<typeof tagUpdateSchema>
