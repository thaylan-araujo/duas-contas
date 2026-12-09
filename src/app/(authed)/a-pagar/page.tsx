// src/app/(authed)/a-pagar/page.tsx
// Tela dedicada "A pagar" (Casa-only). Quick 261209-j5u. Server Component: auth via
// Supabase (T-j5u-03 — getUser antes de qualquer leitura), respeita ?month (default
// mês atual) e preserva o mês nos links internos (MonthSelector). Responde na hora
// "quanto já paguei × quanto falta pagar neste mês" sem abrir Lançamentos.
import { createSupabaseServerClient } from '@/lib/supabase/server'
import { MonthSelector } from '@/app/(authed)/lancamentos/_components/MonthSelector'
import { loadAPagarData } from './_lib/loader'
import { APagarResumo } from './_components/APagarResumo'
import { APagarLista } from './_components/APagarLista'

interface PageProps {
  searchParams: Promise<{ month?: string }>
}

export default async function APagarPage({ searchParams }: PageProps) {
  const { month } = await searchParams

  const supabase = await createSupabaseServerClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  const userId = user!.id
  const currentMonth = month ?? new Date().toISOString().slice(0, 7)

  const { jaPagueiCents, faltaPagarCents, linhas } = await loadAPagarData(
    userId,
    currentMonth
  )

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <h1 className="text-xl font-semibold text-text-primary">A pagar</h1>
        <MonthSelector currentMonth={currentMonth} />
      </div>

      <APagarResumo jaPagueiCents={jaPagueiCents} faltaPagarCents={faltaPagarCents} />

      <APagarLista linhas={linhas} />
    </div>
  )
}
