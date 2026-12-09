// src/app/(authed)/contas-fixas/page.tsx
// Página própria de Contas fixas (quick 261209-dg9) — deixou de ser aba do hub
// Lançamentos e virou item do menu lateral (grupo CASA). Casa-only (empresaId null).
// Só navegação/apresentação: REAPROVEITA ContasFixasTabContent (lancamentos/_components)
// como corpo da página — nenhuma lógica/cálculo/dado/schema muda.
import { createSupabaseServerClient } from '@/lib/supabase/server'
import { MonthSelector } from '../lancamentos/_components/MonthSelector'
import { ContasFixasTabContent } from '../lancamentos/_components/ContasFixasTabContent'

interface PageProps {
  searchParams: Promise<{ month?: string }>
}

export default async function ContasFixasPage({ searchParams }: PageProps) {
  const { month } = await searchParams

  const supabase = await createSupabaseServerClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  // middleware guarantees user is set; use user!.id safely
  const userId = user!.id

  const currentMonth = month ?? new Date().toISOString().slice(0, 7)

  return (
    <div className="flex flex-col gap-6">
      {/* Cabeçalho: h1 à esquerda + MonthSelector à direita (igual Visão Geral). */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <h1 className="text-xl font-semibold text-text-primary">Contas fixas</h1>
        <MonthSelector currentMonth={currentMonth} />
      </div>

      <ContasFixasTabContent userId={userId} currentMonth={currentMonth} />
    </div>
  )
}
