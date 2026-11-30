// src/app/(authed)/lancamentos/_components/TetosTabContent.tsx
// Server Component — conteúdo da aba "Limites" do hub Lançamentos (Fase 12,
// ROADMAP-P12-C2). Compõe componentes EXISTENTES (reuso, sem reescrever):
// - CategoriaTetoList INTERATIVO (mantém o InlineCategoriaTetoEditor por linha —
//   definir o limite por categoria).
// - ManageCategoriesButton (gerenciar categorias) — precisa de getCategories.
//
// FONTE DA LISTA (ROADMAP-P12-C2 / WARNING 3): a lista "definir limite" é montada
// a partir do CONJUNTO de categorias tipo=VARIAVEL da Casa — NÃO de um groupBy de
// gasto. Assim toda categoria VARIAVEL aparece mesmo com gasto 0 no mês (uma
// categoria VARIAVEL recém-criada ainda é limitável) e NENHUMA categoria CONTA
// aparece (definir limite numa Conta é impossível por construção). O leitor de
// acompanhamento da Fase 11 (getCasaCategorySpending/loadAcompanhamentoData) NÃO
// é tocado — o gasto do mês vem do leitor dedicado getVariavelCategorySpending.
// Não edita nenhum _lib/.
import { getCategories } from '../_lib/loader'
import { getVariavelCategorySpending } from '../../visao-geral/_lib/service'
import {
  getCategoryBudgets,
  getOrCopyCategoryBudgets,
} from '../../planejamento/_lib/service'
import { computeCategoriaStatus } from '../../planejamento/_lib/acompanhamento'
import type { CategoriaAcompanhamento } from '../../planejamento/_lib/loader'
import { CategoriaTetoList } from '../../planejamento/_components/CategoriaTetoList'
import { ManageCategoriesButton } from './ManageCategoriesButton'

interface TetosTabContentProps {
  userId: string
  currentMonth: string
}

export async function TetosTabContent({
  userId,
  currentMonth,
}: TetosTabContentProps) {
  // Auto-copy dos limites do mês anterior (idempotente) antes de lê-los — mesmo
  // molde de loadAcompanhamentoData, mas sem montar a lista a partir do gasto.
  await getOrCopyCategoryBudgets(userId, currentMonth)

  const [categories, variavelSpending, budgets] = await Promise.all([
    getCategories(userId),
    getVariavelCategorySpending(userId, currentMonth),
    getCategoryBudgets(userId, currentMonth),
  ])

  // Conjunto de categorias da Casa tipo=VARIAVEL (toda categoria VARIAVEL entra,
  // inclusive gasto 0 no mês); categorias CONTA e de empresa ficam de fora.
  const variavelCategorias = categories.filter(
    (c) => c.empresaId === null && c.tipo === 'VARIAVEL'
  )

  // Mapa de gasto do mês (Σ PAGO) por categoryId — gasto 0 quando não há no mês.
  const spendingByCategory = new Map(
    variavelSpending.map((s) => [s.categoryId, s.totalCents])
  )

  // Monta uma linha por categoria VARIAVEL (gasto + limite + status). MESMO molde
  // de CategoriaAcompanhamento de loadAcompanhamentoData, partindo do conjunto de
  // categorias (não do gasto), ordenado por gasto desc (maior gasto primeiro).
  const categorias: CategoriaAcompanhamento[] = variavelCategorias
    .map((cat) => {
      const gastoCents = spendingByCategory.get(cat.id) ?? 0
      const limitCents = budgets.has(cat.id) ? budgets.get(cat.id)! : null
      return {
        categoryId: cat.id,
        name: cat.name,
        gastoCents,
        limitCents,
        status: computeCategoriaStatus({ gastoCents, limitCents }),
      }
    })
    .sort((a, b) => b.gastoCents - a.gastoCents)

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold text-text-primary">Limites</h2>
          <p className="text-sm text-text-secondary">
            Defina um limite por categoria variável e gerencie suas categorias
          </p>
        </div>
        <ManageCategoriesButton categories={categories} />
      </div>

      {/* Limites por categoria VARIAVEL — INTERATIVO (InlineCategoriaTetoEditor por linha) */}
      <CategoriaTetoList month={currentMonth} categorias={categorias} />
    </div>
  )
}
