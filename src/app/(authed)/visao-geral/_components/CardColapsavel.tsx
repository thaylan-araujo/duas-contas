'use client'
// src/app/(authed)/visao-geral/_components/CardColapsavel.tsx
// Client Component — cartão-padrão reutilizável da Visão Geral (Fase 29, UI-SPEC §3),
// fiel ao Organizze (prints 92/93): branco, `rounded-card`, SEM sombra, muito respiro.
// Cabeçalho com título + chevron ▲/▼ (ChevronUp/ChevronDown) que recolhe/expande o
// corpo (children); começa EXPANDIDO. A área de toque do cabeçalho tem ≥44px (PWA).
// É puro container de UI (estado abrir/fechar) — NÃO carrega nem calcula dado.
// As fatias seguintes (29-02/03/04) usam este wrapper para re-embrulhar os blocos.
import { useState } from 'react'
import { ChevronUp, ChevronDown } from 'lucide-react'

interface CardColapsavelProps {
  /** Texto do cabeçalho (sempre visível, recolhido ou expandido). */
  titulo: string
  /** Corpo do card — visível só quando aberto. */
  children: React.ReactNode
  /**
   * Slot opcional à direita do cabeçalho (ex.: link "Ver metas →").
   * Renderizado FORA do botão de toggle: clicar na ação NÃO recolhe o card.
   */
  acao?: React.ReactNode
  /** Começa expandido por padrão (per 29-UI-SPEC §3). */
  defaultAberto?: boolean
}

export function CardColapsavel({
  titulo,
  children,
  acao,
  defaultAberto = true,
}: CardColapsavelProps) {
  const [aberto, setAberto] = useState(defaultAberto)

  return (
    <section className="rounded-card border border-border bg-card p-6">
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => setAberto((v) => !v)}
          aria-expanded={aberto}
          className="flex min-h-[44px] flex-1 items-center justify-between gap-2 text-left"
        >
          <h2 className="text-base font-semibold text-text-primary">
            {titulo}
          </h2>
          {aberto ? (
            <ChevronUp
              size={20}
              className="shrink-0 text-text-secondary"
              aria-hidden="true"
            />
          ) : (
            <ChevronDown
              size={20}
              className="shrink-0 text-text-secondary"
              aria-hidden="true"
            />
          )}
        </button>
        {acao}
      </div>

      {aberto && <div className="mt-4">{children}</div>}
    </section>
  )
}
