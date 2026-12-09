// src/app/(authed)/lancamentos/page.tsx
// Server Component — no 'use client'
// Lançamentos = só a lista de lançamentos (quick 261209-dg9). As antigas abas
// "Contas fixas" e "Limites" viraram páginas próprias no menu lateral (grupo CASA),
// então o segmented control de abas saiu daqui. A página renderiza direto a
// TransactionList. AtalhosLancamento e o h1 permanecem. Nenhuma lógica de dados muda.
import { createSupabaseServerClient } from '@/lib/supabase/server'
import { getTransactions, getCategories, getTags } from './_lib/loader'
import { TransactionList } from './_components/TransactionList'
import { AtalhosLancamento } from './_components/AtalhosLancamento'

interface PageProps {
  searchParams: Promise<{ month?: string; empresaId?: string }>
}

export default async function LancamentosPage({ searchParams }: PageProps) {
  const { month, empresaId } = await searchParams

  const supabase = await createSupabaseServerClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  // middleware guarantees user is set; use user!.id safely
  const userId = user!.id

  const currentMonth = month ?? new Date().toISOString().slice(0, 7)

  // Contexto ativo (ContaSelector global): empresaId presente = empresa; ausente = Casa.
  // Casa filtra empresaId IS NULL; empresa filtra pelo id. (D-06 / EMPF-06)
  const empresaIdContexto: string | null = empresaId ?? null

  // O FAB de lançamento rápido agora é GLOBAL (montado no (authed)/layout.tsx),
  // então a página não carrega mais o histórico da Casa — só o que ela usa:
  // lançamentos do mês + categorias (consumidos pela TransactionList).
  const [transactions, categories, tags] = await Promise.all([
    getTransactions(userId, currentMonth, empresaIdContexto),
    getCategories(userId),
    getTags(userId),
  ])

  return (
    <div className="space-y-6">
      {/* Atalhos de teclado (Fase 35, Fatia 3): D → Nova despesa, R → Nova receita.
          Client Component sem UI própria além do Sheet controlado; usa as mesmas
          categorias já carregadas. SEM T (Casa-only). */}
      <AtalhosLancamento
        categories={categories}
        empresaIdContexto={empresaIdContexto}
      />

      <h1 className="text-xl font-semibold text-text-primary">Lançamentos</h1>

      {/* Os controles do topo (Novo · Mês · Selecionar · ⋮ com "Gerenciar
          categorias") vivem DENTRO da TransactionList, numa linha única. */}
      <TransactionList
        transactions={transactions}
        categories={categories}
        tags={tags}
        currentMonth={currentMonth}
        empresaIdContexto={empresaIdContexto}
      />
    </div>
  )
}
