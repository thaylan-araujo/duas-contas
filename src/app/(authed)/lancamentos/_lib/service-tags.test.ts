// src/app/(authed)/lancamentos/_lib/service-tags.test.ts
// Testes dos services de Tag (Fase 34 — TAGS-01/TAGS-02).
//
// Mocka o Prisma client (`@/lib/prisma`) e inspeciona as chamadas de
// tag.findMany/create/findFirst/update/delete e transaction.create/update. Cobre:
// - getTags filtra por userId e ordena por name asc
// - createTagService grava userId + color (color ausente → null)
// - renameTagService/deleteTagService bloqueiam id de outro usuário
//   (findFirst vazio → 'Tag não encontrada.'), nunca operam cross-user (IDOR)
// - deleteTagService NÃO chama transaction.delete/deleteMany
//   (excluir tag jamais apaga lançamento — T-34-04)
// - create/update de transação persistem tags via connect/set só quando há tagIds;
//   SEM a chave `tags` quando tagIds é undefined
import { describe, it, expect, vi, beforeEach } from 'vitest'

// --- Prisma mock ---------------------------------------------------------
const prismaMock = vi.hoisted(() => ({
  tag: {
    findMany: vi.fn(),
    create: vi.fn(),
    findFirst: vi.fn(),
    update: vi.fn(),
    delete: vi.fn(),
  },
  transaction: {
    create: vi.fn(),
    findFirst: vi.fn(),
    update: vi.fn(),
    delete: vi.fn(),
    deleteMany: vi.fn(),
  },
}))

vi.mock('@/lib/prisma', () => ({
  prisma: prismaMock,
}))

import {
  getTags,
  createTagService,
  renameTagService,
  deleteTagService,
  createTransactionService,
  updateTransactionService,
} from './service'

const USER = 'user-1'
const OTHER_USER = 'user-2'
const TAG_ID = 'tag-1'

beforeEach(() => {
  vi.clearAllMocks()

  prismaMock.tag.findMany.mockResolvedValue([])
  prismaMock.tag.create.mockImplementation(
    async (args: { data: Record<string, unknown> }) => ({ id: TAG_ID, ...args.data })
  )
  prismaMock.tag.findFirst.mockResolvedValue({ id: TAG_ID, name: 'Mercado', userId: USER })
  prismaMock.tag.update.mockImplementation(
    async (args: { where: { id: string }; data: Record<string, unknown> }) => ({
      id: args.where.id,
      ...args.data,
    })
  )
  prismaMock.tag.delete.mockResolvedValue({ id: TAG_ID })

  prismaMock.transaction.create.mockImplementation(
    async (args: { data: Record<string, unknown> }) => ({ id: 'tx-1', ...args.data })
  )
  // Para o update: a transação existe, é avulsa (pairId null) e pertence ao user.
  prismaMock.transaction.findFirst.mockResolvedValue({ id: 'tx-1', userId: USER, pairId: null })
  prismaMock.transaction.update.mockImplementation(
    async (args: { where: { id: string }; data: Record<string, unknown> }) => ({
      id: args.where.id,
      ...args.data,
    })
  )
})

describe('getTags (TAGS-01 — leitura escopada)', () => {
  it('filtra por userId e ordena por name asc', async () => {
    await getTags(USER)
    expect(prismaMock.tag.findMany).toHaveBeenCalledWith({
      where: { userId: USER },
      orderBy: { name: 'asc' },
    })
  })
})

describe('createTagService (TAGS-01 — escopo userId)', () => {
  it('grava o userId da sessão', async () => {
    await createTagService({ name: 'Mercado', userId: USER })
    expect(prismaMock.tag.create).toHaveBeenCalledWith({
      data: { name: 'Mercado', color: null, userId: USER },
    })
  })

  it('persiste a color quando informada', async () => {
    await createTagService({ name: 'Mercado', color: 'verde', userId: USER })
    expect(prismaMock.tag.create).toHaveBeenCalledWith({
      data: { name: 'Mercado', color: 'verde', userId: USER },
    })
  })

  it('deixa o erro de unique subir cru (a action traduz)', async () => {
    prismaMock.tag.create.mockRejectedValueOnce(
      new Error('Unique constraint failed on the fields: (`userId`,`name`)')
    )
    await expect(
      createTagService({ name: 'Mercado', userId: USER })
    ).rejects.toThrow(/Unique constraint/)
  })
})

describe('renameTagService (T-34-01 — IDOR)', () => {
  it('renomeia quando a tag pertence ao usuário', async () => {
    await renameTagService(TAG_ID, USER, 'Compras')
    expect(prismaMock.tag.findFirst).toHaveBeenCalledWith({
      where: { id: TAG_ID, userId: USER },
    })
    expect(prismaMock.tag.update).toHaveBeenCalledWith({
      where: { id: TAG_ID },
      data: { name: 'Compras' },
    })
  })

  it('bloqueia id de outro usuário (findFirst vazio → Tag não encontrada)', async () => {
    prismaMock.tag.findFirst.mockResolvedValueOnce(null)
    await expect(
      renameTagService(TAG_ID, OTHER_USER, 'Compras')
    ).rejects.toThrow('Tag não encontrada.')
    expect(prismaMock.tag.update).not.toHaveBeenCalled()
  })
})

describe('deleteTagService (T-34-01 IDOR / T-34-04 nunca apaga lançamento)', () => {
  it('exclui quando a tag pertence ao usuário', async () => {
    await deleteTagService(TAG_ID, USER)
    expect(prismaMock.tag.findFirst).toHaveBeenCalledWith({
      where: { id: TAG_ID, userId: USER },
    })
    expect(prismaMock.tag.delete).toHaveBeenCalledWith({ where: { id: TAG_ID } })
  })

  it('bloqueia id de outro usuário (findFirst vazio → Tag não encontrada)', async () => {
    prismaMock.tag.findFirst.mockResolvedValueOnce(null)
    await expect(deleteTagService(TAG_ID, OTHER_USER)).rejects.toThrow('Tag não encontrada.')
    expect(prismaMock.tag.delete).not.toHaveBeenCalled()
  })

  it('NUNCA apaga lançamento (não chama transaction.delete/deleteMany)', async () => {
    await deleteTagService(TAG_ID, USER)
    expect(prismaMock.transaction.delete).not.toHaveBeenCalled()
    expect(prismaMock.transaction.deleteMany).not.toHaveBeenCalled()
  })
})

describe('createTransactionService — persistência M2M das tags (TAGS-02)', () => {
  const base = {
    userId: USER,
    date: '2026-11-15',
    description: 'Mercado',
    amountCents: 5000,
    type: 'SAIDA' as const,
    empresaId: null,
    categoryId: 'cat-1',
    status: 'PAGO' as const,
  }

  it('conecta as tags via tags.connect quando há tagIds', async () => {
    await createTransactionService({ ...base, tagIds: ['a', 'b'] })
    const data = prismaMock.transaction.create.mock.calls[0][0].data
    expect(data.tags).toEqual({ connect: [{ id: 'a' }, { id: 'b' }] })
  })

  it('NÃO inclui a chave tags quando tagIds é undefined', async () => {
    await createTransactionService(base)
    const data = prismaMock.transaction.create.mock.calls[0][0].data
    expect('tags' in data).toBe(false)
  })

  it('NÃO inclui a chave tags quando tagIds é [] (nada a conectar no create)', async () => {
    await createTransactionService({ ...base, tagIds: [] })
    const data = prismaMock.transaction.create.mock.calls[0][0].data
    expect('tags' in data).toBe(false)
  })
})

describe('updateTransactionService — substituição M2M das tags (TAGS-02)', () => {
  it('substitui o conjunto via tags.set quando há tagIds', async () => {
    await updateTransactionService('tx-1', USER, { tagIds: ['a', 'b'] })
    const data = prismaMock.transaction.update.mock.calls[0][0].data
    expect(data.tags).toEqual({ set: [{ id: 'a' }, { id: 'b' }] })
  })

  it('tagIds: [] limpa os vínculos (tags.set vazio)', async () => {
    await updateTransactionService('tx-1', USER, { tagIds: [] })
    const data = prismaMock.transaction.update.mock.calls[0][0].data
    expect(data.tags).toEqual({ set: [] })
  })

  it('NÃO mexe nas tags quando tagIds é undefined', async () => {
    await updateTransactionService('tx-1', USER, { description: 'Nova descrição' })
    const data = prismaMock.transaction.update.mock.calls[0][0].data
    expect('tags' in data).toBe(false)
  })
})
