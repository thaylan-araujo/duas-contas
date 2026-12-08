'use client'
// src/app/(authed)/visao-geral/_components/ContasFixasBloco.tsx
// Bloco "Contas fixas" da Casa (C6/UI-SPEC §2 + UAT Fase 10): mostra TODO
// lançamento Casa-SAIDA do mês na categoria "Contas fixas" — gerado de uma fixa
// OU digitado à mão — com vencimento/valor-ou-"a definir"/pílula de status/"marcar
// pago". Botão "gerar contas do mês" (idempotente) quando há fixas cadastradas.
// Estados vazios cobertos. Toda formatação via format.ts.
import { useState, useTransition } from 'react'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { formatBRL, formatDate } from '@/lib/format'
import { StatusPill } from './StatusPill'
import { MarcarPagoDialog } from './MarcarPagoDialog'
import { gerarContasDoMesAction } from '../_lib/actions'
import {
  linhaProgressoParcela,
  type LinhaContaFixa,
} from '../_lib/contas-fixas-bloco'

interface ContasFixasBlocoProps {
  month: string
  linhas: LinhaContaFixa[]
  /** Há fixas cadastradas? Controla a exibição do botão "gerar contas do mês". */
  temFixasCadastradas: boolean
  /**
   * Modo leitura (default false). Quando true, NÃO renderiza nenhum controle que
   * muta dado — nem "gerar contas do mês", nem "marcar pago", nem o MarcarPagoDialog.
   * Usado na Visão Geral (só-leitura); as abas de Lançamentos usam o modo interativo.
   */
  readOnly?: boolean
}

export function ContasFixasBloco({
  month,
  linhas,
  temFixasCadastradas,
  readOnly = false,
}: ContasFixasBlocoProps) {
  const [isGerando, startGerar] = useTransition()
  const [gerarErro, setGerarErro] = useState('')
  const [marcando, setMarcando] = useState<LinhaContaFixa | null>(null)
  const [verTodas, setVerTodas] = useState(false)

  const PREVIEW = 4

  const emAberto = linhas.filter((l) => l.status === 'EM_ABERTO')
  const totalCents = linhas.reduce((acc, l) => {
    if (l.status === 'PAGO') return acc + l.amountCents
    if (l.status === 'EM_ABERTO')
      return acc + (l.isVariableAmount ? (l.estimatedCents ?? 0) : l.amountCents)
    return acc
  }, 0)

  function handleGerar() {
    setGerarErro('')
    startGerar(async () => {
      const result = await gerarContasDoMesAction(month)
      if (!result.success) {
        setGerarErro(result.error ?? 'Não foi possível gerar as contas do mês.')
      }
    })
  }

  // Mesmo render de linha usado na prévia e no modal (sem duplicar markup).
  function renderLinha(l: LinhaContaFixa) {
    return (
      <li
        key={l.transacaoId}
        className="flex flex-wrap items-center justify-between gap-3 py-3"
      >
        <div className="min-w-0">
          <p className="truncate text-sm font-medium text-text-primary">
            {l.nome}
          </p>
          <p className="text-xs text-text-secondary">
            {l.dueDate ? `Vence ${formatDate(l.dueDate)}` : 'Sem vencimento'}
          </p>
          {l.recorrencia === 'PARCELADA' &&
            linhaProgressoParcela(l) !== null && (
              <p className="text-xs text-text-secondary">
                {linhaProgressoParcela(l)}
              </p>
            )}
          {l.local && (
            <p
              className="line-clamp-1 text-xs text-text-secondary"
              title={l.local}
            >
              {l.local}
            </p>
          )}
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

          {!readOnly && l.status === 'EM_ABERTO' && (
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
    )
  }

  return (
    <section className="rounded-card border border-border bg-card p-6">
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold text-text-primary">Contas fixas</h2>
          <p className="text-sm text-text-secondary">
            {formatBRL(totalCents)} · {emAberto.length} em aberto
          </p>
        </div>
        {!readOnly && temFixasCadastradas && (
          <Button
            variant="outline"
            onClick={handleGerar}
            disabled={isGerando}
            aria-busy={isGerando}
            className="min-h-[44px]"
          >
            {isGerando ? 'Gerando…' : 'Gerar contas do mês'}
          </Button>
        )}
      </div>

      {!readOnly && gerarErro && (
        <p className="mb-3 text-sm text-destructive" role="alert">{gerarErro}</p>
      )}

      {linhas.length === 0 ? (
        <p className="text-sm text-text-secondary">
          Nenhuma conta fixa neste mês. Lance uma despesa na categoria{' '}
          <span className="font-medium">Contas fixas</span>
          {!readOnly && temFixasCadastradas
            ? ' ou use "Gerar contas do mês" para trazer as suas contas fixas cadastradas.'
            : '.'}
        </p>
      ) : emAberto.length === 0 ? (
        <p className="text-sm text-positive">Tudo pago ✓</p>
      ) : null}

      {linhas.length > 0 && (
        <>
          <ul className="divide-y divide-border">
            {linhas.slice(0, PREVIEW).map(renderLinha)}
          </ul>

          {linhas.length > PREVIEW && (
            <Button
              variant="ghost"
              onClick={() => setVerTodas(true)}
              className="mt-2 min-h-[44px] w-full text-sm font-normal text-text-secondary hover:text-text-primary"
            >
              Ver todas ({linhas.length})
            </Button>
          )}
        </>
      )}

      <Dialog open={verTodas} onOpenChange={setVerTodas}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Contas fixas do mês</DialogTitle>
          </DialogHeader>
          <ul className="max-h-[70vh] divide-y divide-border overflow-y-auto">
            {linhas.map(renderLinha)}
          </ul>
        </DialogContent>
      </Dialog>

      {!readOnly && marcando && (
        <MarcarPagoDialog
          open={!!marcando}
          onClose={() => setMarcando(null)}
          transacao={{
            id: marcando.transacaoId,
            descricao: marcando.nome,
            isVariableAmount: marcando.isVariableAmount,
            estimatedCents: marcando.estimatedCents,
          }}
        />
      )}
    </section>
  )
}
