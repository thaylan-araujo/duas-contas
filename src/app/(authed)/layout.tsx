// src/app/(authed)/layout.tsx
// Server Component — renders shell (sidebar + bottom nav) around all authenticated pages
import { Sidebar } from './_components/Sidebar'
import { BottomNav } from './_components/BottomNav'

export default function AuthedLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="flex min-h-screen bg-bg">
      {/* Desktop sidebar — hidden on mobile (< lg) */}
      <Sidebar />
      {/* Main content — padding-bottom on mobile for bottom nav */}
      <main className="flex-1 pb-16 lg:pb-0">
        {/* Barra superior global — cartão flutuante (Fase 15) com o nome do app */}
        <header className="flex min-h-[44px] items-center rounded-card bg-card m-3 px-4 py-3 lg:px-8">
          <span className="text-base font-semibold text-text-primary">Duas Contas</span>
        </header>
        <div className="mx-auto max-w-6xl p-4 lg:p-8">{children}</div>
      </main>
      {/* Mobile bottom nav — hidden on desktop (>= lg) */}
      <BottomNav />
    </div>
  )
}
