'use client'
// src/app/(authed)/_components/Sidebar.tsx
// Menu lateral fiel ao Organizze (prints 01/95), em azul/branco do Organiza+:
// topo com "Organiza+" + botão de recolher; grupos rotulados Principal/CASA/
// GERAL; item = ícone + rótulo (ativo = pílula bg-casa-light + text-casa); e o
// CARTÃO DO USUÁRIO no rodapé (avatar de iniciais + nome + email, vindos do
// Supabase via prop do layout). App Casa-only — nenhum item inexistente.
// Client Component: usa usePathname para o estado ativo e useState p/ recolher.
import Image from 'next/image'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState } from 'react'
import {
  LayoutDashboard,
  ArrowLeftRight,
  Receipt,
  Gauge,
  Target,
  Calendar,
  FileText,
  Wallet,
  PanelLeftClose,
  PanelLeft,
} from 'lucide-react'
import { obterIniciais, obterPrimeiroNome } from '../_lib/shell'

interface NavItem {
  label: string
  href: string
  icon: React.ComponentType<{ size?: number; className?: string }>
  group: 'Principal' | 'CASA' | 'GERAL'
}

const navItems: NavItem[] = [
  // Principal
  { label: 'Visão geral', href: '/visao-geral', icon: LayoutDashboard, group: 'Principal' },
  { label: 'Lançamentos', href: '/lancamentos', icon: ArrowLeftRight, group: 'Principal' },
  // CASA
  { label: 'Contas fixas', href: '/contas-fixas', icon: Receipt, group: 'CASA' },
  { label: 'A pagar', href: '/a-pagar', icon: Wallet, group: 'CASA' },
  { label: 'Limites', href: '/limites', icon: Gauge, group: 'CASA' },
  { label: 'Metas', href: '/metas', icon: Target, group: 'CASA' },
  // GERAL
  { label: 'Calendário', href: '/calendario', icon: Calendar, group: 'GERAL' },
  { label: 'Relatório mensal', href: '/relatorio', icon: FileText, group: 'GERAL' },
]

// Ordem fiel aos prints: Principal · CASA · GERAL
const groupOrder: NavItem['group'][] = ['Principal', 'CASA', 'GERAL']

interface SidebarProps {
  email?: string | null
}

export function Sidebar({ email }: SidebarProps) {
  const pathname = usePathname()
  const [recolhido, setRecolhido] = useState(false)

  function renderItem(item: NavItem) {
    const isActive = pathname.startsWith(item.href)
    const base =
      'flex items-center gap-3 min-h-[44px] rounded-item transition-colors'
    const espaco = recolhido ? 'justify-center px-0' : 'px-4'
    const estado = isActive
      ? 'bg-casa-light text-casa'
      : 'text-text-primary hover:bg-bg'
    return (
      <Link
        key={item.href}
        href={item.href}
        className={`${base} ${espaco} ${estado}`}
        aria-current={isActive ? 'page' : undefined}
        title={recolhido ? item.label : undefined}
      >
        <item.icon size={20} aria-hidden="true" />
        {!recolhido && <span className="truncate text-base">{item.label}</span>}
      </Link>
    )
  }

  return (
    <nav
      className={`${
        recolhido ? 'w-[72px]' : 'w-60'
      } hidden lg:flex flex-col bg-card rounded-sidebar m-3 h-[calc(100vh-1.5rem)] sticky top-3 overflow-y-auto shrink-0 transition-[width]`}
      aria-label="Navegação principal"
    >
      {/* Topo: logo Organiza+ + botão de recolher.
          Recolhido (72px): empilha símbolo + botão na vertical p/ caber sem apertar. */}
      <div
        className={`flex border-b border-border ${
          recolhido
            ? 'flex-col items-center gap-2 px-2 py-4'
            : 'flex-row items-center justify-between gap-2 px-4 py-5'
        }`}
      >
        {recolhido ? (
          <Image
            src="/brand/Icone_Colorida.png"
            alt="Organiza+"
            width={32}
            height={32}
            className="h-8 w-8"
          />
        ) : (
          <Link
            href="/visao-geral"
            className="flex items-center"
            aria-label="Organiza+ — ir para a visão geral"
          >
            <Image
              src="/brand/Logo_Colorida.png"
              alt="Organiza+"
              width={139}
              height={28}
              priority
              className="logo-claro h-7 w-auto"
            />
            <Image
              src="/brand/Logo_Colorida_Fundo_Escuro.png"
              alt="Organiza+"
              width={139}
              height={28}
              priority
              className="logo-escuro h-7 w-auto"
            />
          </Link>
        )}
        <button
          type="button"
          onClick={() => setRecolhido((v) => !v)}
          className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-item text-text-secondary hover:bg-bg transition-colors"
          aria-label={recolhido ? 'Expandir menu' : 'Recolher menu'}
          aria-pressed={recolhido}
        >
          {recolhido ? (
            <PanelLeft size={20} aria-hidden="true" />
          ) : (
            <PanelLeftClose size={20} aria-hidden="true" />
          )}
        </button>
      </div>

      {/* Grupos rotulados: Principal · CASA · GERAL */}
      <div className="flex flex-col gap-1 p-2 flex-1">
        {groupOrder.map((grupo, idx) => {
          const itens = navItems.filter((i) => i.group === grupo)
          if (itens.length === 0) return null
          return (
            <div key={grupo} className={idx === 0 ? undefined : 'mt-3'}>
              {!recolhido && (
                <p className="px-4 py-1 text-xs text-text-secondary uppercase tracking-wide font-medium">
                  {grupo}
                </p>
              )}
              {itens.map(renderItem)}
            </div>
          )
        })}
      </div>

      {/* Rodapé — cartão do usuário (avatar de iniciais + nome + email) */}
      <div className="mt-auto p-2">
        <div
          className={`flex items-center gap-3 rounded-card bg-bg p-2 ${
            recolhido ? 'justify-center' : ''
          }`}
          title={recolhido ? obterPrimeiroNome(email) : undefined}
        >
          <span
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-casa-light text-sm font-semibold text-casa"
            aria-hidden="true"
          >
            {obterIniciais(email)}
          </span>
          {!recolhido && (
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-text-primary">
                {obterPrimeiroNome(email)}
              </p>
              {email && (
                <p className="truncate text-xs text-text-secondary">{email}</p>
              )}
            </div>
          )}
        </div>
      </div>
    </nav>
  )
}
