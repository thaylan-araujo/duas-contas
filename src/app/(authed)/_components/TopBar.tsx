'use client'
// src/app/(authed)/_components/TopBar.tsx
// Barra superior fiel ao Organizze (print 92), em azul/branco do Duas Contas:
// à esquerda a saudação por hora + o primeiro nome, um separador discreto, e o
// "Período atual: <Mês Ano>" (mês por extenso pt-BR). À direita, espaço
// RESERVADO (vazio) para o controle de modo escuro que vem na Trilha D — não há
// controle agora. É Client Component porque lê o relógio e o store do navegador.
import { useContaStore } from '@/store/conta'
import { saudacaoPorHora, obterPrimeiroNome, rotuloMesAno } from '../_lib/shell'

interface TopBarProps {
  email: string | null | undefined
}

export function TopBar({ email }: TopBarProps) {
  // Período: mês selecionado no store; na ausência de store hidratado, o mês
  // corrente (mesmo formato 'YYYY-MM' que o store usa).
  const mesSelecionado = useContaStore((s) => s.mesSelecionado)
  const mes = mesSelecionado ?? new Date().toISOString().slice(0, 7)

  const saudacao = `${saudacaoPorHora(new Date().getHours())}, ${obterPrimeiroNome(email)}`
  const periodo = `Período atual: ${rotuloMesAno(mes)}`

  return (
    <div className="flex w-full items-center justify-between gap-3">
      {/* Esquerda: saudação · período (separador discreto por borda à esquerda) */}
      <div className="flex min-w-0 items-center gap-3">
        <span className="truncate text-base font-semibold text-text-primary">
          {saudacao}
        </span>
        <span
          className="hidden h-4 w-px bg-border sm:inline-block"
          aria-hidden="true"
        />
        <span className="truncate text-sm text-text-secondary">{periodo}</span>
      </div>

      {/* Direita: espaço reservado para o modo escuro (Trilha D). Sem controle agora. */}
      <div className="shrink-0" aria-hidden="true" />
    </div>
  )
}
