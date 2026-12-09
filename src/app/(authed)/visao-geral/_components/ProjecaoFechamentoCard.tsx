'use client'
// src/app/(authed)/visao-geral/_components/ProjecaoFechamentoCard.tsx
// Card "Projeção do mês" da Visão Geral da Casa (Quick 261209-ju7). Casa-only.
// É SÓ APRESENTACIONAL: mostra o resultado da função pura projetarFechamento —
// "nesse ritmo, o mês fecha em +/− R$ X". Cor via tokens (positive/destructive),
// sinal à frente do valor absoluto (não depende do sinal interno do Intl).
// Embrulhado no CardColapsavel titulo="Projeção do mês" (molde do "Posso gastar"):
// o título mora no wrapper; aqui renderizamos SÓ o corpo (sem duplicar título).
import { formatBRL } from '@/lib/format'
import { CardColapsavel } from './CardColapsavel'

interface ProjecaoFechamentoCardProps {
  /** dinheiro do mês − gasto projetado; pode ser negativo (fecha no vermelho). */
  projecaoFechamentoCents: number
  /** true só no mês corrente — muda a frase e exibe a nota de estabilidade. */
  mesEhAtual: boolean
  /** dias já decorridos no mês (relógio local); base da nota < 3 dias. */
  diasDecorridos: number
  /** mês por extenso em minúsculas (ex.: "dezembro") para a frase. */
  mesPorExtenso: string
}

/** Primeira letra maiúscula (para começo de frase em mês passado/futuro). */
function capitalizar(texto: string): string {
  return texto.charAt(0).toUpperCase() + texto.slice(1)
}

export function ProjecaoFechamentoCard({
  projecaoFechamentoCents,
  mesEhAtual,
  diasDecorridos,
  mesPorExtenso,
}: ProjecaoFechamentoCardProps) {
  const positivo = projecaoFechamentoCents >= 0
  const sinal = positivo ? '+' : '−'
  // Formata o VALOR ABSOLUTO e coloca o sinal à frente (não depende do Intl).
  const valor = `${sinal} ${formatBRL(Math.abs(projecaoFechamentoCents))}`
  const corValor = positivo ? 'text-positive' : 'text-destructive'

  const frase = mesEhAtual
    ? `Nesse ritmo, ${mesPorExtenso} fecha em ${valor}`
    : `${capitalizar(mesPorExtenso)} deve fechar em ${valor}`

  const mostrarNotaEstabilidade = mesEhAtual && diasDecorridos < 3

  return (
    <CardColapsavel titulo="Projeção do mês">
      <div className="flex flex-col gap-2">
        <p className={`text-2xl font-semibold ${corValor}`}>{valor}</p>
        <p className="text-sm text-text-primary">{frase}</p>
        <p className="text-xs text-text-secondary">
          dinheiro do mês − já pago − a pagar − gasto variável estimado
        </p>
        {mostrarNotaEstabilidade && (
          <p className="text-xs text-text-secondary">
            A estimativa fica mais precisa com o passar dos dias.
          </p>
        )}
      </div>
    </CardColapsavel>
  )
}
