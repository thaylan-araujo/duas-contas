'use client'
// src/app/(authed)/visao-geral/_components/ResumoMesBar.tsx
// Barra de resumo do topo do dashboard, fiel ao print 92 (29-UI-SPEC §1):
// cartão branco rounded-card sem sombra, largura total. À esquerda "Receita
// mensal" (dinheiroMesCents) e "Despesa mensal" (totalSpentCents, tinta de
// alerta); à direita o olho (ocultar valores, 29-UI-SPEC §2) e o
// "+ Novo lançamento" (reuso do NewTransactionButton/TransactionSheet).
// SÓ apresentação: todos os números chegam por prop (nenhum cálculo/dado aqui).
import { Eye, EyeOff } from 'lucide-react'
import type { Category } from '@prisma/client'
import { NewTransactionButton } from '@/app/(authed)/lancamentos/_components/NewTransactionButton'
import { useOcultarValores } from './OcultarValoresContext'
import { ValorMascaravel } from './ValorMascaravel'

interface ResumoMesBarProps {
  /** "Receita mensal" — soma das ENTRADAS da Casa no mês (já calculada). */
  dinheiroMesCents: number
  /** "Despesa mensal" — total gasto da Casa no mês (já calculado). */
  totalSpentCents: number
  /** categorias para o formulário do "+ Novo lançamento". */
  categories: Category[]
  /** empresaId do contexto ativo (null = Casa); repassado ao botão. */
  empresaIdContexto?: string | null
}

export function ResumoMesBar({
  dinheiroMesCents,
  totalSpentCents,
  categories,
  empresaIdContexto = null,
}: ResumoMesBarProps) {
  const { oculto, alternar } = useOcultarValores()

  return (
    <section className="rounded-card border border-border bg-card p-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        {/* ESQUERDA: Receita mensal + Despesa mensal */}
        <div className="flex flex-wrap gap-8">
          <div>
            <p className="text-sm text-text-secondary font-sans mb-1">
              Receita mensal
            </p>
            <ValorMascaravel
              cents={dinheiroMesCents}
              className="text-2xl font-semibold font-mono text-positive"
            />
          </div>

          <div>
            <p className="text-sm text-text-secondary font-sans mb-1">
              Despesa mensal
            </p>
            <ValorMascaravel
              cents={totalSpentCents}
              className="text-2xl font-semibold font-mono text-warning"
            />
          </div>
        </div>

        {/* DIREITA: olho (ocultar valores) + "+ Novo lançamento" */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={alternar}
            aria-label={oculto ? 'Mostrar valores' : 'Ocultar valores'}
            aria-pressed={oculto}
            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-border text-text-secondary transition-colors hover:bg-casa-light hover:text-text-primary"
          >
            {oculto ? (
              <EyeOff size={20} aria-hidden="true" />
            ) : (
              <Eye size={20} aria-hidden="true" />
            )}
          </button>

          <NewTransactionButton
            categories={categories}
            empresaIdContexto={empresaIdContexto}
          />
        </div>
      </div>
    </section>
  )
}
