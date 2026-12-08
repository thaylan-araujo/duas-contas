// src/app/(authed)/lancamentos/_lib/valor.ts
// Máscara de valor pt-BR — função PURA e compartilhável (Fase 18, Fatia 1).
// Extraída VERBATIM do TransactionSheet (era local, não exportada) para o
// QuickAddSheet reusar sem inchar o form completo. Sem 'use client'/'use server',
// sem dependência de locale/timezone/DOM — só manipulação de string.

/**
 * Converte uma string digitada em formato de moeda pt-BR para CENTAVOS (Int).
 * Comportamento idêntico ao legado do TransactionSheet:
 * - remove tudo que não for dígito, vírgula ou ponto;
 * - descarta os pontos de milhar (ponto seguido de 3 dígitos);
 * - troca a vírgula decimal por ponto;
 * - parseFloat e arredonda para centavos.
 * Valores vazios/sem dígitos, zero ou negativos devolvem 0.
 */
export function parseBRLInput(raw: string): number {
  const cleaned = raw
    .replace(/[^\d,\.]/g, '')
    .replace(/\.(?=\d{3})/g, '')
    .replace(',', '.')
  const value = parseFloat(cleaned)
  if (isNaN(value) || value <= 0) return 0
  return Math.round(value * 100)
}
