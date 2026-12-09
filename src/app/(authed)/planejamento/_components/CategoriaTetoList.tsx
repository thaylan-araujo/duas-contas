// src/app/(authed)/planejamento/_components/CategoriaTetoList.tsx
// Server Component — categorias da Casa com o gasto do mês vs. teto (D-03/CASA-R-02).
// Apresentação fiel ao "Limite de gastos" do Organizze (prints 60/61/62): cada
// categoria = ícone redondo (CategoriaIcone) + nome + barra de largura total +
// "gastei X de Y" (ou só o gasto quando sem limite) + editor inline do limite.
// Com teto: barra de progresso (passar de 100% destaca em âmbar, mas NUNCA
// bloqueia — é só referência). Sem teto: só o total gasto, sem barra.
// Já vem ordenada por gasto desc do loader.
// Fase 31: só apresentação — nenhuma lógica/cálculo/dado muda.
import { formatBRL } from '@/lib/format'
import { faixaLimite } from '../_lib/acompanhamento'
import { InlineCategoriaTetoEditor } from './InlineCategoriaTetoEditor'
import { CategoriaIcone } from '../../lancamentos/_components/CategoriaIcone'
import type { CategoriaAcompanhamento } from '../_lib/loader'

interface CategoriaTetoListProps {
  month: string
  categorias: CategoriaAcompanhamento[]
  /**
   * Modo leitura (default false). Quando true, omite o InlineCategoriaTetoEditor
   * (único controle de edição), mantendo ícone, nome, "gastei X de Y", barra de
   * progresso e o destaque de "estourou". Usado na Visão Geral; a aba Limites de
   * Lançamentos usa o modo interativo (com editor).
   */
  readOnly?: boolean
}

export function CategoriaTetoList({
  month,
  categorias,
  readOnly = false,
}: CategoriaTetoListProps) {
  return (
    <section className="rounded-card border border-border bg-card p-6">
      <h2 className="mb-1 text-base font-semibold text-text-primary">
        Por categoria
      </h2>
      <p className="mb-6 text-xs font-sans text-text-secondary">
        Limite mensal é referência — nunca bloqueia um lançamento.
      </p>

      {categorias.length === 0 ? (
        <p className="py-4 text-sm font-sans text-text-secondary">
          Nenhuma despesa da Casa neste mês ainda.
        </p>
      ) : (
        <ul className="flex flex-col gap-7">
          {categorias.map((cat) => {
            const { status } = cat
            // Faixa unificada (amarelo >=80% / vermelho >=100%) — só referência.
            const faixa = faixaLimite(status)
            const corValor =
              faixa === 'estourou'
                ? 'text-destructive'
                : faixa === 'alerta'
                  ? 'text-warning'
                  : 'text-text-primary'
            const corBarra =
              faixa === 'estourou'
                ? 'bg-destructive'
                : faixa === 'alerta'
                  ? 'bg-warning'
                  : 'bg-casa'
            const comLimite = status.temTeto && cat.limitCents !== null

            return (
              <li key={cat.categoryId} className="flex flex-col gap-3">
                {/* Linha superior: ícone + nome à esquerda; valor + editor à direita */}
                <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
                  <div className="flex items-center gap-3">
                    <CategoriaIcone categoryId={cat.categoryId} nome={cat.name} />
                    <span className="text-sm font-medium text-text-primary">
                      {cat.name}
                    </span>
                  </div>

                  <div className="flex items-center gap-4">
                    {comLimite ? (
                      <span className={`font-mono text-sm ${corValor}`}>
                        {`gastei ${formatBRL(cat.gastoCents)} de ${formatBRL(cat.limitCents as number)}`}
                      </span>
                    ) : (
                      <span className="font-mono text-sm text-text-primary">
                        {`gastei ${formatBRL(cat.gastoCents)}`}
                      </span>
                    )}

                    {!readOnly && (
                      <InlineCategoriaTetoEditor
                        month={month}
                        categoryId={cat.categoryId}
                        categoryName={cat.name}
                        limitCents={cat.limitCents}
                      />
                    )}
                  </div>
                </div>

                {/* Barra de largura total — só quando há limite (como hoje) */}
                {comLimite && (
                  <div className="h-2 w-full overflow-hidden rounded-full bg-border">
                    <div
                      className={`h-full rounded-full ${corBarra}`}
                      style={{ width: `${status.pct ?? 0}%` }}
                    />
                  </div>
                )}
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}
