/**
 * Converts integer cents to Brazilian Real display string.
 * Input: 123456 → "R$ 1.234,56"
 * NEVER pass floats. NEVER format inline. Use this function only.
 */
export function formatBRL(cents: number): string {
  const value = cents / 100
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(value)
}

/**
 * Formats a Date object as dd/mm/aaaa string, lido em UTC.
 * As datas de lançamento são @db.Date (data-calendário, sem fuso) e o Prisma as
 * devolve como MEIA-NOITE UTC. Formatar em local (como o date-fns format faz)
 * "puxa um dia" em fusos negativos (Brasil UTC-3): 2026-12-09T00:00Z vira 08/12.
 * Por isso lemos os componentes em UTC — o dia salvo é o dia exibido.
 * NEVER use .toLocaleDateString(). Use this function only.
 */
export function formatDate(date: Date): string {
  const d = new Date(date)
  const dd = String(d.getUTCDate()).padStart(2, '0')
  const mm = String(d.getUTCMonth() + 1).padStart(2, '0')
  return `${dd}/${mm}/${d.getUTCFullYear()}`
}
