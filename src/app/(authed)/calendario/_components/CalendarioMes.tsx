'use client'
// src/app/(authed)/calendario/_components/CalendarioMes.tsx
// Grade mensal de vencimentos (Casa). Quick 261209-nvq. Monta a grade
// (montarGradeMes) e agrupa os vencimentos por dia (agruparVencimentosPorDia,
// `new Date()` do navegador — "vencido" usa o relógio local). Cada dia com
// vencimento mostra marcador(es) por status + CONTADOR de itens; "hoje"
// destacado. Cores via TOKENS (casa / positive / destructive), sem hex novo;
// a cor NUNCA é canal único — há contador por dia e legenda. Dias clicáveis
// ≥44px abrem o detalhe (DiaDetalhe). Mobile-first; sem dia selecionado o
// calendário ocupa a largura total do conteúdo e a coluna do detalhe só surge
// ao selecionar um dia; no desktop as células crescem para preencher a vertical.
// pt-BR.
import { useState } from 'react'
import {
  montarGradeMes,
  agruparVencimentosPorDia,
  type DiaAgrupado,
} from '../_lib/calendario'
import { DiaDetalhe } from './DiaDetalhe'
import type { LinhaAPagar } from '@/app/(authed)/a-pagar/_lib/a-pagar'
import { cn } from '@/lib/utils'

interface CalendarioMesProps {
  /** Vencimentos (SAIDA Casa) do mês, crus — agrupados aqui no cliente. */
  vencimentos: LinhaAPagar[]
  /** Mês exibido ('YYYY-MM'). */
  month: string
}

const DIAS_SEMANA = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb']

export function CalendarioMes({ vencimentos, month }: CalendarioMesProps) {
  const [diaSelecionado, setDiaSelecionado] = useState<number | null>(null)

  const { semanas } = montarGradeMes(month)
  const agora = new Date()
  const porDia = agruparVencimentosPorDia(vencimentos, agora)

  // "Hoje" só é destacado se o mês exibido é o mês corrente (comparação local).
  const mesCorrente = agora.toISOString().slice(0, 7)
  const ehMesCorrente = mesCorrente === month
  const diaDeHoje = ehMesCorrente ? agora.getDate() : null

  const itensDoDiaSelecionado: LinhaAPagar[] =
    diaSelecionado !== null ? (porDia[diaSelecionado]?.itens ?? []) : []

  return (
    <div
      className={cn(
        'grid gap-6',
        diaSelecionado !== null &&
          'lg:grid-cols-[minmax(0,1fr)_minmax(0,24rem)]',
      )}
    >
      <section className="rounded-card border border-border bg-card p-4 sm:p-6">
        {/* Legenda — a cor nunca é o único canal (pontos + texto). */}
        <ul className="mb-4 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-text-secondary">
          <li className="flex items-center gap-1.5">
            <span className="inline-block h-2.5 w-2.5 rounded-full bg-casa" aria-hidden="true" />
            a vencer
          </li>
          <li className="flex items-center gap-1.5">
            <span className="inline-block h-2.5 w-2.5 rounded-full bg-destructive" aria-hidden="true" />
            vencido
          </li>
          <li className="flex items-center gap-1.5">
            <span className="inline-block h-2.5 w-2.5 rounded-full bg-positive" aria-hidden="true" />
            pago
          </li>
        </ul>

        {/* Cabeçalho dos dias da semana. */}
        <div className="mb-1 grid grid-cols-7 gap-1">
          {DIAS_SEMANA.map((nome) => (
            <div
              key={nome}
              className="py-1 text-center text-xs font-medium text-text-secondary"
            >
              {nome}
            </div>
          ))}
        </div>

        {/* Grade. */}
        <div className="grid grid-cols-7 gap-1">
          {semanas.flat().map((celula, i) => {
            if (celula.dia === null) {
              return (
                <div
                  key={`vazio-${i}`}
                  className="min-h-[44px] sm:min-h-[88px] lg:min-h-[104px]"
                />
              )
            }
            const dia = celula.dia
            const grupo: DiaAgrupado | undefined = porDia[dia]
            const ehHoje = diaDeHoje === dia
            const selecionado = diaSelecionado === dia

            return (
              <button
                key={dia}
                type="button"
                onClick={() => setDiaSelecionado(dia)}
                aria-pressed={selecionado}
                className={`flex min-h-[44px] flex-col items-start justify-between gap-1 rounded-control p-1.5 text-sm transition-colors hover:bg-bg sm:min-h-[88px] lg:min-h-[104px] ${
                  selecionado ? 'ring-2 ring-casa' : ''
                } ${ehHoje ? 'border-2 border-casa font-semibold text-casa' : 'border border-border text-text-primary'}`}
              >
                <span className="leading-none">{dia}</span>
                {grupo && (
                  <span className="flex flex-col items-start gap-0.5">
                    <span className="flex items-center gap-0.5" aria-hidden="true">
                      {grupo.temVencido && (
                        <span className="inline-block h-1.5 w-1.5 rounded-full bg-destructive" />
                      )}
                      {grupo.temAVencer && (
                        <span className="inline-block h-1.5 w-1.5 rounded-full bg-casa" />
                      )}
                      {grupo.temPago && (
                        <span className="inline-block h-1.5 w-1.5 rounded-full bg-positive" />
                      )}
                    </span>
                    <span className="text-[10px] leading-none text-text-secondary">
                      {grupo.itens.length}{' '}
                      {grupo.itens.length === 1 ? 'conta' : 'contas'}
                    </span>
                  </span>
                )}
              </button>
            )
          })}
        </div>
      </section>

      {diaSelecionado !== null && (
        <DiaDetalhe
          dia={diaSelecionado}
          month={month}
          itens={itensDoDiaSelecionado}
        />
      )}
    </div>
  )
}
