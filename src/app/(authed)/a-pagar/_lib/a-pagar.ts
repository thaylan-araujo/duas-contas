// src/app/(authed)/a-pagar/_lib/a-pagar.ts
// Funções puras da tela "A pagar" (Casa) — SEM Prisma, maximamente testáveis.
// Quick 261209-j5u.
//
// A soma do "Falta pagar" ESPELHA a regra por linha de computeComprometido
// (planejamento/_lib/comprometido.ts): cada linha EM_ABERTO conta uma vez; quando
// "a definir" (isVariableAmount) usa a estimativa (estimatedCents ?? 0), senão o
// valor certo (amountCents). NÃO reinventamos a matemática do comprometido aqui —
// esta é a MESMA semântica, aplicada só à Casa-SAIDA-EM_ABERTO do mês.
// Dinheiro = Int centavos. Datas vêm @db.Date (meia-noite UTC) — comparadas via
// getTime() (UTC), coerente com formatDate/format.ts.

/**
 * Uma linha da tela "A pagar" (Casa-SAIDA do mês).
 * - `amountCents`: valor certo da linha.
 * - `estimatedCents`: estimativa usada quando "a definir"; null → sem histórico.
 * - `isVariableAmount`: true quando "a definir" (luz/água) — usa a estimativa.
 * - `dueDate`: vencimento (@db.Date, meia-noite UTC) ou null (sem vencimento).
 */
export interface LinhaAPagar {
  id: string
  descricao: string
  dueDate: Date | null
  amountCents: number
  estimatedCents: number | null
  isVariableAmount: boolean
  status: 'PAGO' | 'EM_ABERTO'
}

/**
 * Σ do que falta pagar: soma das linhas EM_ABERTO. Por linha, espelha
 * computeComprometido — "a definir" usa estimatedCents (null → 0), senão
 * amountCents. Entrada vazia → 0. "A definir" sem estimativa → soma 0 (nunca
 * infla o número sem histórico). Linhas PAGO são ignoradas.
 */
export function somaFaltaPagar(linhas: LinhaAPagar[]): number {
  return linhas
    .filter((linha) => linha.status === 'EM_ABERTO')
    .reduce((acc, linha) => {
      const valor = linha.isVariableAmount
        ? (linha.estimatedCents ?? 0)
        : linha.amountCents
      return acc + valor
    }, 0)
}

/**
 * Nova lista ordenada por dueDate ascendente (vencimento mais cedo primeiro);
 * linhas sem vencimento (dueDate null) vão para o FIM. Comparação em UTC via
 * getTime(); ausência de data = Infinity. Não muta o array de entrada.
 */
export function ordenarPorVencimento(linhas: LinhaAPagar[]): LinhaAPagar[] {
  return [...linhas].sort((a, b) => {
    const tempoA = a.dueDate ? a.dueDate.getTime() : Infinity
    const tempoB = b.dueDate ? b.dueDate.getTime() : Infinity
    return tempoA - tempoB
  })
}
