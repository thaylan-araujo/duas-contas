'use client'
// src/app/(authed)/lancamentos/_components/QuickAddFab.tsx
// FAB flutuante "+" (Fase 18, Fatia 3 — USO-03). Casa-only.
//
// Espelha o padrão de open-state do NewTransactionButton: um thin wrapper client
// que gerencia `open` e renderiza o QuickAddSheet (18-02). Diferenças:
//   - Botão FLUTUANTE (fixed, canto inferior direito), ACIMA do BottomNav no
//     mobile (bottom-20) e com folga no desktop (lg:bottom-6).
//   - ≥44px (usamos 56px = alvo confortável), rounded-full, cor da Casa
//     (classe estática bg-casa — NÃO interpolar), ícone Plus branco, sombra
//     leve (é flutuante — exceção à regra "cartões sem sombra", que vale só
//     para cartões de conteúdo).
//   - Tooltip "Lançamento rápido" (desktop) + aria-label pt-BR.
//
// ATALHOS DE TECLADO (desktop):
//   - Tecla de ABRIR: "n" (case-insensitive). Só abre se o Sheet está fechado E
//     o foco NÃO está em um campo editável (input/textarea/select/contenteditable)
//     — assim nunca quebra a digitação. Listener global com cleanup no unmount.
//   - Enter / Shift+Enter (salvar / salvar-e-criar-outra) são tratados DENTRO do
//     QuickAddSheet (no onKeyDown do form), não aqui. Ver QuickAddSheet.tsx.
import { useCallback, useEffect, useState } from 'react'
import { Plus } from 'lucide-react'
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import { QuickAddSheet } from './QuickAddSheet'
import type { LancamentoHistorico } from '../_lib/categoria-provavel'
import type { Category } from '@prisma/client'

interface QuickAddFabProps {
  categories: Category[]
  // Histórico leve da Casa (getHistoricoCategoriasCasa) repassado ao Sheet.
  historico: LancamentoHistorico[]
}

// Tecla que abre o lançamento rápido no desktop.
const TECLA_ABRIR = 'n'

// true quando o foco está num elemento onde a tecla deve ser ignorada
// (para não roubar a digitação do usuário).
function ehCampoEditavel(el: Element | null): boolean {
  if (!el) return false
  const tag = el.tagName
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return true
  const htmlEl = el as HTMLElement
  if (htmlEl.isContentEditable) return true
  return false
}

export function QuickAddFab({ categories, historico }: QuickAddFabProps) {
  const [open, setOpen] = useState(false)

  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      // Só a tecla de abrir, sem modificadores (deixa Cmd/Ctrl/Alt livres).
      if (e.key.toLowerCase() !== TECLA_ABRIR) return
      if (e.metaKey || e.ctrlKey || e.altKey) return
      // Já aberto? deixa o Sheet cuidar do teclado interno.
      if (open) return
      // Foco em campo editável? não quebra a digitação.
      if (ehCampoEditavel(document.activeElement)) return
      e.preventDefault()
      setOpen(true)
    },
    [open]
  )

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [handleKeyDown])

  return (
    <>
      <TooltipProvider delayDuration={200}>
        <Tooltip>
          <TooltipTrigger asChild>
            <button
              type="button"
              onClick={() => setOpen(true)}
              aria-label="Lançamento rápido"
              className="fixed bottom-20 right-4 z-40 flex h-14 w-14 min-h-[44px] min-w-[44px] items-center justify-center rounded-full bg-casa text-white shadow-lg transition-transform hover:scale-105 active:scale-95 lg:bottom-6 lg:right-6"
            >
              <Plus size={28} aria-hidden="true" />
            </button>
          </TooltipTrigger>
          <TooltipContent side="left">Lançamento rápido</TooltipContent>
        </Tooltip>
      </TooltipProvider>

      <QuickAddSheet
        open={open}
        onClose={() => setOpen(false)}
        categories={categories}
        historico={historico}
      />
    </>
  )
}
