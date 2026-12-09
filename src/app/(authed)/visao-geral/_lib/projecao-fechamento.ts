// src/app/(authed)/visao-geral/_lib/projecao-fechamento.ts
// Função pura da "Projeção de fechamento do mês" (Casa) — Quick 261209-ju7.
// É SÓ APRESENTACIONAL/DERIVADO: estima como o mês termina pelo ritmo de gasto.
// NÃO altera "posso gastar" nem nenhum cálculo de R-1 — não grava nada, não lê
// Prisma e não importa React. Mesmo molde de variavel-pace.ts e a-pagar.ts
// (TypeScript puro, maximamente testável). Dinheiro = Int centavos.

/**
 * Ingredientes da projeção (tudo em centavos Int, exceto dias e o booleano).
 * - `dinheiroMesCents`: Σ ENTRADA da Casa no mês.
 * - `jaPagoCents`: gasto real já pago (= totalSpent).
 * - `variavelPagoCents`: gasto VARIAVEL já pago (base da média diária).
 * - `faltaPagarCents`: saídas EM_ABERTO (o que ainda falta pagar).
 * - `diasDecorridos`: dias já passados no mês (relógio LOCAL quando mês atual).
 * - `diasNoMes`: total de dias do mês selecionado.
 * - `mesEhAtual`: true só quando o mês selecionado é o mês corrente (local).
 */
export interface EntradaProjecao {
  dinheiroMesCents: number
  jaPagoCents: number
  variavelPagoCents: number
  faltaPagarCents: number
  diasDecorridos: number
  diasNoMes: number
  mesEhAtual: boolean
}

/** Resultado derivado da projeção (tudo em centavos Int). */
export interface ResultadoProjecao {
  /** dinheiro do mês − gasto projetado (pode ser negativo: fecha no vermelho). */
  projecaoFechamentoCents: number
  /** já pago + falta pagar + gasto variável futuro estimado. */
  gastoProjetadoMes: number
  /** estimativa do variável que ainda vai sair até o fim do mês (0 fora do mês atual). */
  gastoVariavelFuturoEstimado: number
}

/**
 * Projeta o fechamento do mês pelo ritmo de gasto variável.
 *
 * O gasto variável futuro só é estimado no MÊS ATUAL e com dias já decorridos:
 * média diária (variável pago ÷ dias decorridos) × dias restantes. A divisão
 * só ocorre quando `mesEhAtual && diasDecorridos > 0` — evita divisão por zero
 * (nunca NaN/Infinity) e evita projetar em meses passados/futuros (futuro = 0).
 * Math.round mantém o resultado em Int centavos.
 *
 * gastoProjetadoMes = jaPago + faltaPagar + gastoVariavelFuturoEstimado.
 * projecaoFechamentoCents = dinheiroMes − gastoProjetadoMes (pode negativar).
 */
export function projetarFechamento(entrada: EntradaProjecao): ResultadoProjecao {
  const {
    dinheiroMesCents,
    jaPagoCents,
    variavelPagoCents,
    faltaPagarCents,
    diasDecorridos,
    diasNoMes,
    mesEhAtual,
  } = entrada

  const gastoVariavelFuturoEstimado =
    mesEhAtual && diasDecorridos > 0
      ? Math.round((variavelPagoCents / diasDecorridos) * (diasNoMes - diasDecorridos))
      : 0

  const gastoProjetadoMes =
    jaPagoCents + faltaPagarCents + gastoVariavelFuturoEstimado

  const projecaoFechamentoCents = dinheiroMesCents - gastoProjetadoMes

  return {
    projecaoFechamentoCents,
    gastoProjetadoMes,
    gastoVariavelFuturoEstimado,
  }
}
