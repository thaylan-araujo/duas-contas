'use client'
// src/app/(authed)/a-pagar/_components/APagarLista.tsx
// Lista "Falta pagar" (Casa): as saídas EM_ABERTO do mês ordenadas por vencimento
// (null por último, feito no loader). Espelha o markup de linha de
// ContasFixasBloco.renderLinha (descrição + "Vence dd/mm/aaaa" + valor-ou-"a definir"
// + StatusPill + "Marcar pago"). Destaque VERMELHO para vencidos (dueDate < hoje em
// UTC). "Marcar pago" reusa o MarcarPagoDialog (que já exige o valor nas "a definir"
// → nunca marca a-definir sem valor). Quick 261209-j5u. Botões ≥44px; pt-BR.
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { formatBRL, formatDate } from '@/lib/format'
import { StatusPill } from '@/app/(authed)/visao-geral/_components/StatusPill'
import { MarcarPagoDialog } from '@/app/(authed)/visao-geral/_components/MarcarPagoDialog'
import type { LinhaAPagar } from '../_lib/a-pagar'

interface APagarListaProps {
  linhas: LinhaAPagar[]
}

/**
 * "Hoje" como meia-noite UTC, a partir dos componentes LOCAIS do dia — mesma
 * convenção de formatDate (datas @db.Date são meia-noite UTC). Assim um vencimento
 * de hoje NÃO é tratado como vencido.
 */
function hojeUtcMs(): number {
  const agora = new Date()
  return Date.UTC(agora.getFullYear(), agora.getMonth(), agora.getDate())
}

export function APagarLista({ linhas }: APagarListaProps) {
  const [marcando, setMarcando] = useState<LinhaAPagar | null>(null)
  const hoje = hojeUtcMs()

  function estaVencida(l: LinhaAPagar): boolean {
    return (
      l.status === 'EM_ABERTO' &&
      l.dueDate !== null &&
      l.dueDate.getTime() < hoje
    )
  }

  return (
    <section className="rounded-card border border-border bg-card p-6">
      <div className="mb-4">
        <h2 className="text-xl font-semibold text-text-primary">Falta pagar</h2>
        <p className="text-sm text-text-secondary">
          {linhas.length} {linhas.length === 1 ? 'item em aberto' : 'itens em aberto'}
        </p>
      </div>

      {linhas.length === 0 ? (
        <p className="text-sm text-positive">Nada a pagar neste mês ✓</p>
      ) : (
        <ul className="divide-y divide-border">
          {linhas.map((l) => {
            const vencida = estaVencida(l)
            return (
              <li
                key={l.id}
                className={`flex flex-wrap items-center justify-between gap-3 py-3 ${
                  vencida ? 'border-l-2 border-destructive pl-3' : ''
                }`}
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-text-primary">
                    {l.descricao}
                  </p>
                  <p
                    className={`text-xs ${
                      vencida ? 'text-destructive font-medium' : 'text-text-secondary'
                    }`}
                  >
                    {l.dueDate ? `Vence ${formatDate(l.dueDate)}` : 'Sem vencimento'}
                    {vencida && ' · vencido'}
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

                  <Button
                    variant="ghost"
                    onClick={() => setMarcando(l)}
                    className="min-h-[44px] text-sm font-normal text-text-secondary hover:text-text-primary"
                  >
                    Marcar pago
                  </Button>
                </div>
              </li>
            )
          })}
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
