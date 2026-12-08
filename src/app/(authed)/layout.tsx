// src/app/(authed)/layout.tsx
// Server Component (async) — renders shell (sidebar + bottom nav) around all
// authenticated pages. Além do shell, monta o FAB de lançamento rápido GLOBAL
// (Fase 18 → quick 261208-8bg): ele flutua sobre TODAS as telas autenticadas
// (Visão Geral, Metas, Lançamentos, Calendário, Relatório), não só /lancamentos.
import { Sidebar } from './_components/Sidebar'
import { BottomNav } from './_components/BottomNav'
import { TopBar } from './_components/TopBar'
import { QuickAddFab } from './lancamentos/_components/QuickAddFab'
import { ToasterProvider } from './_components/ToasterProvider'
import {
  getCategories,
  getHistoricoCategoriasCasa,
} from './lancamentos/_lib/loader'
import { createSupabaseServerClient } from '@/lib/supabase/server'

export default async function AuthedLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const supabase = await createSupabaseServerClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  // middleware garante que o usuário existe nas rotas (authed); use user!.id
  const userId = user!.id

  // App é Casa-only: o lançamento rápido nasce sempre na Casa (empresaId null).
  // Categorias da Casa + histórico leve p/ a memória por estabelecimento,
  // carregados em paralelo e repassados ao QuickAddFab → QuickAddSheet.
  const [categoriasCasa, historicoCasa] = await Promise.all([
    getCategories(userId).then((cats) =>
      cats.filter((c) => c.empresaId === null)
    ),
    getHistoricoCategoriasCasa(userId),
  ])

  return (
    <div className="flex min-h-screen bg-bg">
      {/* Desktop sidebar — hidden on mobile (< lg) */}
      <Sidebar email={user?.email ?? null} />
      {/* Main content — padding-bottom on mobile for bottom nav */}
      <main className="flex-1 pb-16 lg:pb-0">
        {/* Barra superior global — cartão flutuante (Fase 15), agora fiel ao
            print 92: saudação + período atual (TopBar lê o mês do store). */}
        <header className="flex min-h-[44px] items-center rounded-card bg-card m-3 px-4 py-3 lg:px-8">
          <TopBar email={user?.email ?? null} />
        </header>
        <div className="mx-auto max-w-6xl p-4 lg:p-8">{children}</div>
      </main>
      {/* Mobile bottom nav — hidden on desktop (>= lg) */}
      <BottomNav />
      {/* FAB de lançamento rápido GLOBAL — flutua sobre todas as telas autenticadas.
          O próprio QuickAddFab posiciona acima do BottomNav no mobile. */}
      <QuickAddFab categories={categoriasCasa} historico={historicoCasa} />
      {/* Toaster global (Fase 35, Fatia 1 / UXL-01): feedback de sucesso no
          canto. Wrapper 'use client' — RSC pode renderizar Client Components. */}
      <ToasterProvider />
    </div>
  )
}
