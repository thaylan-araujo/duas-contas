// src/app/(authed)/relatorio/_components/ComparativoMesAnteriorCard.tsx
// Bloco "Comparado a <mês anterior>" do Relatório (quick 261209-mjo) — Server
// Component (só apresentação, sem interatividade → NÃO leva 'use client'; segue o
// molde da section "Resumo do mês" do page.tsx). Mostra Receita/Despesa/Saldo do
// mês selecionado com a VARIAÇÃO vs o mês anterior (seta ↑/↓/— + R$ + %), colorida
// por BOM/RUIM (cor nunca é o único canal: sempre há seta + texto). Abaixo, as
// categorias de maior variação (top por |delta| vindas do loader), com cor de
// despesa (gasto subir = vermelho, cair = verde). Mês anterior vazio → "sem dados
// do mês anterior" no lugar de % quebrado.
import { formatBRL } from '@/lib/format'
import { corVariacao, type Comparacao, type TipoMetrica } from '../_lib/comparativo'

// Tokens semânticos (globals.css) usados no style inline — mesmo padrão do page.tsx
// (var(--color-positive)/var(--color-destructive)). Adaptam claro/escuro sozinhos.
const CORES = {
  bom: 'var(--color-positive)',
  ruim: 'var(--color-destructive)',
  neutro: 'var(--color-text-secondary)',
} as const

/** Uma das 3 linhas do bloco (Receita/Despesa/Saldo) — tudo pronto do loader. */
export interface LinhaComparacao {
  tipo: TipoMetrica
  rotulo: string
  atualCents: number
  comparacao: Comparacao
}

/** Variação de uma categoria (já ordenada por |delta| desc, top N do loader). */
export interface CategoriaVariacao {
  categoryId: string
  name: string
  deltaCents: number
}

interface ComparativoMesAnteriorCardProps {
  /** Rótulo já formatado do mês anterior (ex.: "nov/26") — vem do loader. */
  rotuloMesAnterior: string
  /** As 3 linhas Receita/Despesa/Saldo com a comparação pronta. */
  linhas: LinhaComparacao[]
  /** Top categorias por |delta| (já ordenadas desc). */
  categorias: CategoriaVariacao[]
  /** true quando o mês anterior não tem dados (entradas + despesas === 0). */
  mesAnteriorSemDados: boolean
}

/** Seta pela direção crua do delta (canal redundante à cor). */
function seta(deltaCents: number): string {
  if (deltaCents > 0) return '↑'
  if (deltaCents < 0) return '↓'
  return '—'
}

export function ComparativoMesAnteriorCard({
  rotuloMesAnterior,
  linhas,
  categorias,
  mesAnteriorSemDados,
}: ComparativoMesAnteriorCardProps) {
  return (
    <section className="rounded-card border border-border bg-card p-6">
      <h2 className="mb-4 text-base font-semibold text-text-primary">
        Comparado a {rotuloMesAnterior}
      </h2>

      {/* As 3 linhas: valor ATUAL (mono) + variação (seta + R$ + % se houver). */}
      <dl className="flex flex-col gap-4">
        {linhas.map((linha) => {
          const { deltaCents, pct } = linha.comparacao
          const cor = CORES[corVariacao(linha.tipo, deltaCents)]
          // Sinal do % explícito (+/-); a seta já carrega a direção.
          const pctTexto =
            pct != null
              ? ` · ${pct > 0 ? '+' : ''}${pct.toLocaleString('pt-BR', {
                  maximumFractionDigits: 1,
                })}%`
              : ''

          return (
            <div
              key={linha.tipo}
              className="flex items-baseline justify-between gap-2"
            >
              <dt className="text-sm text-text-secondary">{linha.rotulo}</dt>
              <dd className="flex flex-col items-end gap-0.5">
                <span className="font-mono text-xl font-semibold text-text-primary">
                  {formatBRL(linha.atualCents)}
                </span>
                {mesAnteriorSemDados ? (
                  <span className="text-xs text-text-secondary">
                    sem dados do mês anterior
                  </span>
                ) : (
                  <span className="text-sm" style={{ color: cor }}>
                    {seta(deltaCents)} {formatBRL(Math.abs(deltaCents))}
                    {pctTexto}
                  </span>
                )}
              </dd>
            </div>
          )
        })}
      </dl>

      {/* Maiores variações por categoria — só quando há dados do mês anterior.
          Cor sempre de DESPESA (gasto subir = vermelho, cair = verde). */}
      {!mesAnteriorSemDados && categorias.length > 0 && (
        <div className="mt-6 border-t border-border pt-4">
          <h3 className="mb-3 text-sm font-semibold text-text-primary">
            Maiores variações por categoria
          </h3>
          <ul className="flex flex-col gap-2">
            {categorias.map((cat) => {
              const cor = CORES[corVariacao('despesa', cat.deltaCents)]
              return (
                <li
                  key={cat.categoryId}
                  className="flex items-center justify-between gap-2"
                >
                  <span className="truncate text-sm text-text-primary">
                    {cat.name}
                  </span>
                  <span
                    className="shrink-0 font-mono text-sm"
                    style={{ color: cor }}
                  >
                    {seta(cat.deltaCents)} {formatBRL(Math.abs(cat.deltaCents))}
                  </span>
                </li>
              )
            })}
          </ul>
        </div>
      )}
    </section>
  )
}
