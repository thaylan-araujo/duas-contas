// src/app/(authed)/calendario/_lib/calendario.ts
// Funções puras da tela "Calendário" (Casa) — SEM Prisma, maximamente testáveis.
// Quick 261209-nvq.
//
// Duas regras de FUSO convivem aqui, sem se misturar (regra do projeto):
//   - AGRUPAMENTO por dia usa getUTCDate(): dueDate é @db.Date (meia-noite UTC),
//     o dia salvo é o dia exibido (igual a formatDate/format.ts). Montar a grade
//     e indexar por dia é sempre UTC.
//   - "HOJE"/"VENCIDO" usa o RELÓGIO LOCAL do `hoje` injetado, convertido para
//     meia-noite UTC via Date.UTC(ano, mês, dia) LOCAIS — mesma convenção de
//     hojeUtcMs em APagarLista: um vencimento de hoje NÃO é tratado como vencido.
//
// A grade de 7 colunas começa no DOMINGO (getDay: domingo=0) — convenção de
// calendário brasileiro padrão. NÃO reusa weeks.ts, que modela "blocos de 7 dias
// a partir do dia 1" (semântica de semanas de orçamento, não de calendário).
//
// Dinheiro = Int centavos. O total do dia INCLUI itens PAGO — por isso NÃO chama
// somaFaltaPagar (que soma só EM_ABERTO). A regra de valor por item ESPELHA
// somaFaltaPagar: "a definir" (isVariableAmount) usa estimatedCents (null → 0),
// senão amountCents. A grade pinta o marcador pelas FLAGS (contador/legenda), não
// pelo total.
import type { LinhaAPagar } from '@/app/(authed)/a-pagar/_lib/a-pagar'

const monthRegex = /^\d{4}-(0[1-9]|1[0-2])$/

/** Uma célula da grade: dia do mês (1..31) ou placeholder (null). */
export interface CelulaGrade {
  dia: number | null
  dentroDoMes: boolean
}

export interface GradeMes {
  /** Semanas do mês; cada subarray tem EXATAMENTE 7 células (domingo→sábado). */
  semanas: CelulaGrade[][]
}

/**
 * Monta a grade mensal de `month` ('YYYY-MM') alinhada por dia da semana, com
 * início no DOMINGO. Placeholders (dia null) preenchem o começo (offset do dia 1)
 * e o fim (até completar a última semana de 7). Lança em formato inválido.
 */
export function montarGradeMes(month: string): GradeMes {
  if (!monthRegex.test(month)) throw new Error('Formato de mês inválido')
  const [year, monthNum] = month.split('-').map(Number)

  // Dia da semana do dia 1 (local; só o índice 0..6 importa) e nº de dias do mês.
  // `new Date(year, monthNum, 0)` resolve o último dia nativamente (fev/bissexto).
  const offset = new Date(year, monthNum - 1, 1).getDay() // domingo=0
  const diasNoMes = new Date(year, monthNum, 0).getDate()

  const celulas: CelulaGrade[] = []
  for (let i = 0; i < offset; i++) {
    celulas.push({ dia: null, dentroDoMes: false })
  }
  for (let dia = 1; dia <= diasNoMes; dia++) {
    celulas.push({ dia, dentroDoMes: true })
  }
  // Completa a última semana com placeholders.
  while (celulas.length % 7 !== 0) {
    celulas.push({ dia: null, dentroDoMes: false })
  }

  const semanas: CelulaGrade[][] = []
  for (let i = 0; i < celulas.length; i += 7) {
    semanas.push(celulas.slice(i, i + 7))
  }

  return { semanas }
}

/** Vencimentos de um dia, já somados e classificados por status. */
export interface DiaAgrupado {
  itens: LinhaAPagar[]
  /** Σ de TODOS os itens do dia (inclui PAGO); espelha a regra de somaFaltaPagar. */
  totalCents: number
  /** Algum EM_ABERTO com dueDate >= hoje (a vencer). */
  temAVencer: boolean
  /** Algum EM_ABERTO com dueDate < hoje (vencido). */
  temVencido: boolean
  /** Algum item PAGO. */
  temPago: boolean
}

/** Valor de UMA linha — espelha a regra por item de somaFaltaPagar. */
function valorItemCents(linha: LinhaAPagar): number {
  return linha.isVariableAmount ? (linha.estimatedCents ?? 0) : linha.amountCents
}

/**
 * Agrupa `vencimentos` por dia do mês (getUTCDate), ignorando itens sem dueDate.
 * Para cada dia: lista de itens, total em centavos (inclui PAGO), e flags de
 * status. "Vencido" é relativo ao `hoje` injetado (relógio local → meia-noite
 * UTC), igual à convenção de hojeUtcMs em APagarLista. Retorna indexado por dia.
 */
export function agruparVencimentosPorDia(
  vencimentos: LinhaAPagar[],
  hoje: Date
): Record<number, DiaAgrupado> {
  const hojeUtcMs = Date.UTC(hoje.getFullYear(), hoje.getMonth(), hoje.getDate())
  const porDia: Record<number, DiaAgrupado> = {}

  for (const item of vencimentos) {
    if (!item.dueDate) continue // segurança: sem vencimento não entra na grade
    const dia = item.dueDate.getUTCDate()

    const atual =
      porDia[dia] ??
      (porDia[dia] = {
        itens: [],
        totalCents: 0,
        temAVencer: false,
        temVencido: false,
        temPago: false,
      })

    atual.itens.push(item)
    atual.totalCents += valorItemCents(item)

    if (item.status === 'PAGO') {
      atual.temPago = true
    } else {
      // EM_ABERTO: vencido se o vencimento é anterior a hoje (UTC); senão a vencer.
      if (item.dueDate.getTime() < hojeUtcMs) {
        atual.temVencido = true
      } else {
        atual.temAVencer = true
      }
    }
  }

  return porDia
}
