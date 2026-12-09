'use client'
// src/app/(authed)/lancamentos/_components/AtalhosLancamento.tsx
// Atalhos de teclado de /lancamentos (Fase 35, Fatia 3), fiéis ao Organizze:
//   D (ou d) → Nova despesa (tipo SAIDA)
//   R (ou r) → Nova receita (tipo ENTRADA)
// SEM T — a Casa não tem Transferência (Casa-only).
//
// Não renderiza UI própria além do TransactionSheet controlado: é um listener
// global de keydown montado uma vez na página. A decisão de ignorar o atalho
// (digitação em campos, modal já aberto, modificadores) fica no guard PURO
// testado `devoIgnorarAtalho` (atalho-guard.ts). A presença de qualquer
// dialog/sheet aberto é lida direto do DOM para evitar stale closure, por isso
// o listener pode ser registrado uma única vez.
import { useEffect, useState } from 'react'
import { TransactionSheet } from './TransactionSheet'
import { devoIgnorarAtalho } from '../_lib/atalho-guard'
import type { Category } from '@prisma/client'

interface AtalhosLancamentoProps {
  categories: Category[]
  // empresaId do contexto ativo (null = Casa). O novo lançamento nasce nele.
  empresaIdContexto?: string | null
}

export function AtalhosLancamento({
  categories,
  empresaIdContexto = null,
}: AtalhosLancamentoProps) {
  const [open, setOpen] = useState(false)
  const [tipoInicial, setTipoInicial] = useState<'ENTRADA' | 'SAIDA'>('SAIDA')

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      const alvo = e.target as HTMLElement | null

      // Há QUALQUER modal/sheet aberto no DOM? (inclui o próprio, se aberto.)
      const modalAberto = !!document.querySelector(
        '[role="dialog"][data-state="open"]'
      )

      // Guard puro testado: ignora digitação em campos, modal aberto, modificadores.
      const ignorar = devoIgnorarAtalho(
        {
          ctrlKey: e.ctrlKey,
          metaKey: e.metaKey,
          altKey: e.altKey,
          target: alvo
            ? { tagName: alvo.tagName, isContentEditable: alvo.isContentEditable }
            : null,
        },
        modalAberto
      )
      if (ignorar) return

      const tecla = e.key.toLowerCase()
      if (tecla === 'd') {
        e.preventDefault()
        setTipoInicial('SAIDA')
        setOpen(true)
      } else if (tecla === 'r') {
        e.preventDefault()
        setTipoInicial('ENTRADA')
        setOpen(true)
      }
      // Qualquer outra tecla (inclusive 't') → ignorar.
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  return (
    <TransactionSheet
      open={open}
      onClose={() => setOpen(false)}
      categories={categories}
      empresaIdContexto={empresaIdContexto}
      initialType={tipoInicial}
    />
  )
}
