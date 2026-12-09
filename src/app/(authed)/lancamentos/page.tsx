// src/app/(authed)/lancamentos/page.tsx
// Server Component — no 'use client'
// Hub de edição da Casa em abas (Fatia 2 / ROADMAP-P11-C2; Fase 12 renomeia Limites):
//   Lançamentos (default) · Contas fixas · Limites.
// As abas Contas fixas / Limites são conceitos da Casa — só aparecem no contexto
// Casa (empresaIdContexto === null, espelhando o gate isCasa da Visão Geral).
import { createSupabaseServerClient } from '@/lib/supabase/server'
import { getTransactions, getCategories, getTags } from './_lib/loader'
import { TransactionList } from './_components/TransactionList'
import { LancamentosTabs } from './_components/LancamentosTabs'
import { ContasFixasTabContent } from './_components/ContasFixasTabContent'
import { TetosTabContent } from './_components/TetosTabContent'
import { AtalhosLancamento } from './_components/AtalhosLancamento'

interface PageProps {
  searchParams: Promise<{ month?: string; empresaId?: string; aba?: string }>
}

export default async function LancamentosPage({ searchParams }: PageProps) {
  const { month, empresaId, aba } = await searchParams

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
  const isCasa = empresaIdContexto === null

  const abaAtiva = aba ?? 'lancamentos'

  // O FAB de lançamento rápido agora é GLOBAL (montado no (authed)/layout.tsx),
  // então a página não carrega mais o histórico da Casa — só o que ela usa:
  // lançamentos do mês + categorias (consumidos pela TransactionList).
  const [transactions, categories, tags] = await Promise.all([
    getTransactions(userId, currentMonth, empresaIdContexto),
    getCategories(userId),
    getTags(userId),
  ])

  // Corpo atual de Lançamentos → conteúdo da aba "Lançamentos".
  // Fase 28 (Fatia 1): os controles do topo (Novo · Mês · Selecionar · ⋮ com
  // "Gerenciar categorias") agora vivem DENTRO da TransactionList, numa linha única
  // fiel ao print 04 — por isso as duas linhas de controles empilhadas saíram daqui.
  const lancamentosTab = (
    <TransactionList
      transactions={transactions}
      categories={categories}
      tags={tags}
      currentMonth={currentMonth}
      empresaIdContexto={empresaIdContexto}
    />
  )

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

      <LancamentosTabs
        aba={abaAtiva}
        lancamentos={lancamentosTab}
        contasFixas={
          isCasa ? (
            <ContasFixasTabContent userId={userId} currentMonth={currentMonth} />
          ) : null
        }
        limites={
          isCasa ? (
            <TetosTabContent userId={userId} currentMonth={currentMonth} />
          ) : null
        }
      />
    </div>
  )
}
