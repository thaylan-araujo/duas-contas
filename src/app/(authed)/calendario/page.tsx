// src/app/(authed)/calendario/page.tsx
// Tela "Calendário de vencimentos" (Casa-only). Quick 261209-nvq. Server Component:
// auth via Supabase (T-nvq-01 — getUser ANTES de qualquer leitura), respeita
// ?month (default mês atual) e preserva o mês nos links internos (MonthSelector).
// Mostra a grade mensal dos vencimentos (SAIDA) da Casa por data; clicar num dia
// abre o detalhe com a lista + "Marcar pago". Substitui o placeholder "em breve".
import { createSupabaseServerClient } from '@/lib/supabase/server'
import { MonthSelector } from '@/app/(authed)/lancamentos/_components/MonthSelector'
import { loadCalendarioData } from './_lib/loader'
import { CalendarioMes } from './_components/CalendarioMes'

interface PageProps {
  searchParams: Promise<{ month?: string }>
}

export default async function CalendarioPage({ searchParams }: PageProps) {
  const { month } = await searchParams

  const supabase = await createSupabaseServerClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  const userId = user!.id
  const currentMonth = month ?? new Date().toISOString().slice(0, 7)

  const { vencimentos } = await loadCalendarioData(userId, currentMonth)

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <h1 className="text-xl font-semibold text-text-primary">Calendário</h1>
        <MonthSelector currentMonth={currentMonth} />
      </div>

      <CalendarioMes vencimentos={vencimentos} month={currentMonth} />
    </div>
  )
}
