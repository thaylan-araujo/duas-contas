'use client'
// src/app/(authed)/calendario/_components/DiaDetalhe.tsx
// Detalhe de UM dia do calendário (Casa). Quick 261209-nvq. Lista os vencimentos
// do dia no mesmo padrão de APagarLista (descrição + StatusPill + valor-ou-"a
// definir" + "Marcar pago"). REUSA MarcarPagoDialog (que já exige o valor nas "a
// definir" → nunca marca a-definir sem valor; não re-implementamos a trava).
// Botões ≥44px; pt-BR; formatBRL/formatDate.
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { formatBRL } from '@/lib/format'
import { StatusPill } from '@/app/(authed)/visao-geral/_components/StatusPill'
import { MarcarPagoDialog } from '@/app/(authed)/visao-geral/_components/MarcarPagoDialog'
import type { LinhaAPagar } from '@/app/(authed)/a-pagar/_lib/a-pagar'

interface DiaDetalheProps {
  /** Dia do mês selecionado (1..31). */
  dia: number
  /** Mês exibido ('YYYY-MM') — para montar o título dd/mm. */
  month: string
  /** Vencimentos daquele dia (pode ser vazio). */
  itens: LinhaAPagar[]
}

export function DiaDetalhe({ dia, month, itens }: DiaDetalheProps) {
  const [marcando, setMarcando] = useState<LinhaAPagar | null>(null)
  const [, monthNum] = month.split('-')
  const tituloData = `${String(dia).padStart(2, '0')}/${monthNum}`

  return (
    <section className="rounded-card border border-border bg-card p-6">
      <h2 className="mb-4 text-xl font-semibold text-text-primary">
        Vencimentos de {tituloData}
      </h2>

      {itens.length === 0 ? (
        <p className="text-sm text-text-secondary">Nada vence neste dia.</p>
      ) : (
        <ul className="divide-y divide-border">
          {itens.map((l) => (
            <li
              key={l.id}
              className="flex flex-wrap items-center justify-between gap-3 py-3"
            >
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-text-primary">
                  {l.descricao}
                </p>
              </div>

              <div className="flex items-center gap-3">
                <div className="text-right">
                  {l.isVariableAmount && l.status === 'EM_ABERTO' ? (
                    <div>
                      <span className="block text-sm font-mono text-text-primary">
                        a definir
                      </span>
                      {(l.estimatedCents ?? 0) > 0 && (
                        <span className="block text-xs font-mono text-text-secondary">
                          ~ {formatBRL(l.estimatedCents ?? 0)}
                        </span>
                      )}
                    </div>
                  ) : (
                    <span className="text-sm font-mono text-text-primary">
                      {formatBRL(l.amountCents)}
                    </span>
                  )}
                </div>

                <StatusPill status={l.status} />

                {l.status === 'EM_ABERTO' && (
                  <Button
                    variant="ghost"
                    onClick={() => setMarcando(l)}
                    className="min-h-[44px] text-sm font-normal text-text-secondary hover:text-text-primary"
                  >
                    Marcar pago
                  </Button>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}

      {marcando && (
        <MarcarPagoDialog
          open={!!marcando}
          onClose={() => setMarcando(null)}
          transacao={{
            id: marcando.id,
            descricao: marcando.descricao,
            isVariableAmount: marcando.isVariableAmount,
            estimatedCents: marcando.estimatedCents,
          }}
        />
      )}
    </section>
  )
}
