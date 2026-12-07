'use client'
// src/app/(authed)/_components/Sidebar.tsx
// Client Component — needs usePathname for active link state
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  LayoutDashboard,
  ArrowLeftRight,
  Target,
  Calendar,
  FileText,
} from 'lucide-react'

interface NavItem {
  label: string
  href: string
  icon: React.ComponentType<{ size?: number; className?: string }>
  group: 'ungrouped' | 'Casa' | 'Geral'
}

const navItems: NavItem[] = [
  // Ungrouped
  { label: 'Visão geral', href: '/visao-geral', icon: LayoutDashboard, group: 'ungrouped' },
  { label: 'Lançamentos', href: '/lancamentos', icon: ArrowLeftRight, group: 'ungrouped' },
  // Casa
  { label: 'Metas', href: '/metas', icon: Target, group: 'Casa' },
  // Geral
  { label: 'Calendário', href: '/calendario', icon: Calendar, group: 'Geral' },
  { label: 'Relatório mensal', href: '/relatorio', icon: FileText, group: 'Geral' },
]

export function Sidebar() {
  const pathname = usePathname()

  function getItemClasses(href: string): string {
    const isActive = pathname.startsWith(href)
    if (!isActive) {
      return 'flex items-center gap-3 min-h-[44px] px-4 rounded-item text-text-primary hover:bg-bg transition-colors'
    }
    return 'flex items-center gap-3 min-h-[44px] px-4 rounded-item bg-casa-light text-casa transition-colors'
  }

  const ungroupedItems = navItems.filter((i) => i.group === 'ungrouped')
  const casaItems = navItems.filter((i) => i.group === 'Casa')
  const geralItems = navItems.filter((i) => i.group === 'Geral')

  function renderItem(item: NavItem) {
    const isActive = pathname.startsWith(item.href)
    return (
      <Link
        key={item.href}
        href={item.href}
        className={getItemClasses(item.href)}
        aria-current={isActive ? 'page' : undefined}
      >
        <item.icon size={20} aria-hidden="true" />
        <span className="text-base">{item.label}</span>
      </Link>
    )
  }

  return (
    <nav
      className="hidden lg:flex flex-col w-60 bg-card rounded-sidebar m-3 h-[calc(100vh-1.5rem)] sticky top-3 overflow-y-auto shrink-0"
      aria-label="Navegação principal"
    >
      {/* App name */}
      <div className="px-4 py-5 border-b border-border">
        <span className="text-base font-semibold text-text-primary">Duas Contas</span>
      </div>

      <div className="flex flex-col gap-1 p-2 flex-1">
        {/* Ungrouped — Visão geral, Lançamentos */}
        {ungroupedItems.map(renderItem)}

        {/* Casa group */}
        {casaItems.length > 0 && (
          <div className="mt-3">
            <p className="px-4 py-1 text-xs text-text-secondary uppercase tracking-wide font-medium">
              Casa
            </p>
            {casaItems.map(renderItem)}
          </div>
        )}

        {/* Geral group */}
        <div className="mt-3">
          <p className="px-4 py-1 text-xs text-text-secondary uppercase tracking-wide font-medium">
            Geral
          </p>
          {geralItems.map(renderItem)}
        </div>
      </div>
    </nav>
  )
}
