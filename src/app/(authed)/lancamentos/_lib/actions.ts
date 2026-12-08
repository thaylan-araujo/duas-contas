'use server'
// src/app/(authed)/lancamentos/_lib/actions.ts
// Thin Server Actions: parse → userId from session → service → revalidatePath
import { revalidatePath } from 'next/cache'
import { createSupabaseServerClient } from '@/lib/supabase/server'
import {
  transactionSchema,
  updateTransactionSchema,
  proLaboreSchema,
  categoryCreateSchema,
  categoryUpdateSchema,
  tagCreateSchema,
  tagUpdateSchema,
  type TransactionFormData,
  type UpdateTransactionFormData,
  type ProLaboreFormData,
  type CategoryCreateInput,
  type CategoryUpdateData,
  type TagCreateData,
  type TagUpdateData,
} from './schema'
import {
  createTransactionService,
  updateTransactionService,
  deleteTransactionService,
  createProLaboreService,
  deleteProLaboreService,
  createCategoryService,
  updateCategoryService,
  deleteCategoryService,
  createTagService,
  renameTagService,
  deleteTagService,
  marcarPagoLoteService,
  recategorizarLoteService,
  excluirLoteService,
} from './service'

/**
 * Always reads userId from the session — NEVER from form input (security rule T-02-04).
 */
async function getUserId(): Promise<string> {
  const supabase = await createSupabaseServerClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) throw new Error('Não autenticado')
  return user.id
}

export async function createTransactionAction(
  _prev: unknown,
  data: TransactionFormData
): Promise<{ success: boolean; error?: string; id?: string }> {
  const parsed = transactionSchema.safeParse(data)
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0].message }
  }

  try {
    const userId = await getUserId()
    // O id só alimenta o destaque visual da linha recém-criada (?novo=<id>).
    // Nenhuma regra/cálculo muda — apenas deixamos de descartar o retorno do service.
    const criada = await createTransactionService({ ...parsed.data, userId })
    revalidatePath('/lancamentos')
    revalidatePath('/visao-geral')
    return { success: true, id: criada.id }
  } catch {
    return {
      success: false,
      error: 'Não foi possível salvar. Verifique sua conexão e tente novamente.',
    }
  }
}

export async function updateTransactionAction(
  _prev: unknown,
  data: UpdateTransactionFormData
): Promise<{ success: boolean; error?: string }> {
  const parsed = updateTransactionSchema.safeParse(data)
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0].message }
  }

  try {
    const userId = await getUserId()
    const { id, ...rest } = parsed.data
    await updateTransactionService(id, userId, rest)
    revalidatePath('/lancamentos')
    revalidatePath('/visao-geral')
    return { success: true }
  } catch (err) {
    if (err instanceof Error && err.message === 'PAIRED_TRANSACTION') {
      return { success: false, error: 'PAIRED_TRANSACTION' }
    }
    if (err instanceof Error && err.message === 'Lançamento não encontrado.') {
      return { success: false, error: err.message }
    }
    return {
      success: false,
      error: 'Não foi possível salvar. Verifique sua conexão e tente novamente.',
    }
  }
}

export async function deleteTransactionAction(
  id: string
): Promise<{ success: boolean; error?: string }> {
  try {
    const userId = await getUserId()
    await deleteTransactionService(id, userId)
    revalidatePath('/lancamentos')
    revalidatePath('/visao-geral')
    return { success: true }
  } catch (err) {
    if (err instanceof Error && err.message === 'PAIRED_TRANSACTION') {
      return { success: false, error: 'PAIRED_TRANSACTION' }
    }
    if (err instanceof Error && err.message === 'Lançamento não encontrado.') {
      return { success: false, error: err.message }
    }
    return {
      success: false,
      error: 'Não foi possível salvar. Verifique sua conexão e tente novamente.',
    }
  }
}

// ---------------------------------------------------------------------------
// Pró-labore actions (LANC-05)
// ---------------------------------------------------------------------------

export async function createProLaboreAction(
  _prev: unknown,
  data: ProLaboreFormData
): Promise<{ success: boolean; error?: string }> {
  const parsed = proLaboreSchema.safeParse(data)
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0].message }
  }

  try {
    const userId = await getUserId()
    await createProLaboreService({ ...parsed.data, userId })
    revalidatePath('/lancamentos')
    revalidatePath('/visao-geral')
    revalidatePath('/canais') // o pró-labore é custo → afeta o P&L da empresa
    return { success: true }
  } catch (err) {
    if (err instanceof Error && err.message === 'Empresa não encontrada.') {
      return { success: false, error: err.message }
    }
    return {
      success: false,
      error: 'Não foi possível registrar o pró-labore. Verifique sua conexão e tente novamente.',
    }
  }
}

export async function deleteProLaboreAction(
  pairId: string
): Promise<{ success: boolean; error?: string }> {
  try {
    const userId = await getUserId()
    await deleteProLaboreService(pairId, userId)
    revalidatePath('/lancamentos')
    revalidatePath('/visao-geral')
    return { success: true }
  } catch {
    return {
      success: false,
      error: 'Não foi possível excluir o pró-labore. Verifique sua conexão e tente novamente.',
    }
  }
}

// ---------------------------------------------------------------------------
// Category actions (LANC-06)
// ---------------------------------------------------------------------------

export async function createCategoryAction(
  _prev: unknown,
  data: CategoryCreateInput
): Promise<{ success: boolean; categoryId?: string; error?: string }> {
  const parsed = categoryCreateSchema.safeParse(data)
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0].message }
  }

  try {
    const userId = await getUserId()
    const category = await createCategoryService({ ...parsed.data, userId })
    revalidatePath('/lancamentos')
    return { success: true, categoryId: category.id }
  } catch (err) {
    if (err instanceof Error && err.message.includes('Unique constraint')) {
      return { success: false, error: 'Já existe uma categoria com este nome nesta conta.' }
    }
    return {
      success: false,
      error: 'Não foi possível criar a categoria. Verifique sua conexão e tente novamente.',
    }
  }
}

export async function updateCategoryAction(
  _prev: unknown,
  data: CategoryUpdateData
): Promise<{ success: boolean; error?: string }> {
  const parsed = categoryUpdateSchema.safeParse(data)
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0].message }
  }

  try {
    const userId = await getUserId()
    const { id, name, tipo } = parsed.data
    await updateCategoryService(id, userId, name, tipo)
    revalidatePath('/lancamentos')
    return { success: true }
  } catch (err) {
    if (err instanceof Error) {
      return { success: false, error: err.message }
    }
    return {
      success: false,
      error: 'Não foi possível atualizar a categoria. Verifique sua conexão e tente novamente.',
    }
  }
}

export async function deleteCategoryAction(
  id: string
): Promise<{ success: boolean; error?: string }> {
  try {
    const userId = await getUserId()
    await deleteCategoryService(id, userId)
    revalidatePath('/lancamentos')
    return { success: true }
  } catch (err) {
    if (err instanceof Error) {
      return { success: false, error: err.message }
    }
    return {
      success: false,
      error: 'Não foi possível excluir a categoria. Verifique sua conexão e tente novamente.',
    }
  }
}

// ---------------------------------------------------------------------------
// Tag actions (Fase 34 — TAGS-01)
// Finas, espelham as de Category: userId SEMPRE da sessão (getUserId, nunca de
// input — T-02-04/T-34-02), parse com o schema, chama o service, revalidatePath.
// ---------------------------------------------------------------------------

export async function createTagAction(
  _prev: unknown,
  data: TagCreateData
): Promise<{ success: boolean; tagId?: string; error?: string }> {
  const parsed = tagCreateSchema.safeParse(data)
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0].message }
  }

  try {
    const userId = await getUserId()
    const tag = await createTagService({ ...parsed.data, userId })
    revalidatePath('/lancamentos')
    return { success: true, tagId: tag.id }
  } catch (err) {
    if (err instanceof Error && err.message.includes('Unique constraint')) {
      return { success: false, error: 'Já existe uma tag com este nome.' }
    }
    return {
      success: false,
      error: 'Não foi possível criar a tag. Verifique sua conexão e tente novamente.',
    }
  }
}

export async function renameTagAction(
  _prev: unknown,
  data: TagUpdateData
): Promise<{ success: boolean; error?: string }> {
  const parsed = tagUpdateSchema.safeParse(data)
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0].message }
  }

  try {
    const userId = await getUserId()
    const { id, name } = parsed.data
    await renameTagService(id, userId, name)
    revalidatePath('/lancamentos')
    return { success: true }
  } catch (err) {
    if (err instanceof Error && err.message.includes('Unique constraint')) {
      return { success: false, error: 'Já existe uma tag com este nome.' }
    }
    if (err instanceof Error && err.message === 'Tag não encontrada.') {
      return { success: false, error: err.message }
    }
    return {
      success: false,
      error: 'Não foi possível renomear a tag. Verifique sua conexão e tente novamente.',
    }
  }
}

export async function deleteTagAction(
  id: string
): Promise<{ success: boolean; error?: string }> {
  try {
    const userId = await getUserId()
    await deleteTagService(id, userId)
    revalidatePath('/lancamentos')
    return { success: true }
  } catch (err) {
    if (err instanceof Error && err.message === 'Tag não encontrada.') {
      return { success: false, error: err.message }
    }
    return {
      success: false,
      error: 'Não foi possível excluir a tag. Verifique sua conexão e tente novamente.',
    }
  }
}

// ---------------------------------------------------------------------------
// Actions de LOTE (Fase 19 — seleção em massa / USO-04)
// Finas: valida ids → userId da sessão (nunca de input) → service de lote →
// revalida /lancamentos + /visao-geral. Mensagem de erro genérica pt-BR no catch.
// ---------------------------------------------------------------------------

export async function marcarPagoLoteAction(
  ids: string[]
): Promise<{ success: boolean; error?: string; marcadas?: number; puladas?: number }> {
  if (!Array.isArray(ids) || ids.length === 0) {
    return { success: false, error: 'Nenhum lançamento selecionado.' }
  }

  try {
    const userId = await getUserId()
    const { marcadas, puladas } = await marcarPagoLoteService(ids, userId)
    revalidatePath('/lancamentos')
    revalidatePath('/visao-geral')
    return { success: true, marcadas, puladas }
  } catch {
    return {
      success: false,
      error: 'Não foi possível salvar. Verifique sua conexão e tente novamente.',
    }
  }
}

export async function recategorizarLoteAction(
  ids: string[],
  categoryId: string
): Promise<{ success: boolean; error?: string; recategorizadas?: number }> {
  if (!Array.isArray(ids) || ids.length === 0) {
    return { success: false, error: 'Nenhum lançamento selecionado.' }
  }
  if (!categoryId) {
    return { success: false, error: 'Selecione uma categoria.' }
  }

  try {
    const userId = await getUserId()
    const { recategorizadas } = await recategorizarLoteService(ids, categoryId, userId)
    revalidatePath('/lancamentos')
    revalidatePath('/visao-geral')
    return { success: true, recategorizadas }
  } catch (err) {
    if (err instanceof Error && err.message === 'Categoria não encontrada.') {
      return { success: false, error: err.message }
    }
    return {
      success: false,
      error: 'Não foi possível salvar. Verifique sua conexão e tente novamente.',
    }
  }
}

export async function excluirLoteAction(
  ids: string[]
): Promise<{ success: boolean; error?: string; excluidas?: number; puladas?: number }> {
  if (!Array.isArray(ids) || ids.length === 0) {
    return { success: false, error: 'Nenhum lançamento selecionado.' }
  }

  try {
    const userId = await getUserId()
    const { excluidas, puladas } = await excluirLoteService(ids, userId)
    revalidatePath('/lancamentos')
    revalidatePath('/visao-geral')
    return { success: true, excluidas, puladas }
  } catch {
    return {
      success: false,
      error: 'Não foi possível salvar. Verifique sua conexão e tente novamente.',
    }
  }
}
