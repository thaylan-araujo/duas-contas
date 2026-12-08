// src/app/(authed)/_lib/shell.ts
// Helpers PUROS do shell (barra superior + cartão do usuário — Fase 27).
// Nenhum destes lê o relógio ou o store por dentro: a hora e o mês chegam
// SEMPRE por parâmetro, para serem testáveis sem mocks. Quem lê Date/now e o
// store é o chamador (TopBar / Sidebar).
import { format } from 'date-fns'
import { ptBR } from 'date-fns/locale'

/**
 * Saudação dependente da faixa de hora (0–23):
 *   5–11  → "Bom dia"
 *   12–17 → "Boa tarde"
 *   18–4  → "Boa noite" (cobre a virada da meia-noite)
 */
export function saudacaoPorHora(hora: number): string {
  if (hora >= 5 && hora <= 11) return 'Bom dia'
  if (hora >= 12 && hora <= 17) return 'Boa tarde'
  return 'Boa noite'
}

/**
 * Extrai as "partes" do local-part de um email: o trecho antes do '@',
 * quebrado por '.' ou '_'. Retorna [] quando não há '@' ou está vazio.
 * Base compartilhada por obterPrimeiroNome e obterIniciais.
 */
function partesDoLocalPart(email: string | null | undefined): string[] {
  if (!email) return []
  const arroba = email.indexOf('@')
  if (arroba <= 0) return [] // sem '@', ou '@' no início (sem local-part)
  const localPart = email.slice(0, arroba)
  return localPart
    .split(/[._]/)
    .map((p) => p.trim())
    .filter((p) => p.length > 0)
}

function capitalizar(texto: string): string {
  if (texto.length === 0) return texto
  return texto[0].toUpperCase() + texto.slice(1)
}

/**
 * Primeiro nome derivado do email (per decisão D: sem campo novo de perfil).
 * 'thaylan.araujo@x.com' → 'Thaylan'; 'thaylan@x.com' → 'Thaylan'.
 * Email vazio/nulo/sem '@' → fallback neutro 'Olá'.
 */
export function obterPrimeiroNome(email: string | null | undefined): string {
  const partes = partesDoLocalPart(email)
  if (partes.length === 0) return 'Olá'
  return capitalizar(partes[0])
}

/**
 * Iniciais (1–2 letras maiúsculas) para o avatar do cartão do usuário.
 * 'thaylan.araujo@x' → 'TA'; 'thaylan@x' → 'T'; 'ana.paula.souza@x' → 'AP'.
 * Email vazio/nulo/sem '@' → '?'.
 */
export function obterIniciais(email: string | null | undefined): string {
  const partes = partesDoLocalPart(email)
  if (partes.length === 0) return '?'
  return partes
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join('')
}

/**
 * Rótulo do período: 'YYYY-MM' → "<Mês por extenso> <ano>" em pt-BR, com a
 * inicial maiúscula (ex.: '2026-12' → 'Dezembro 2026').
 * Parse EXPLÍCITO dos componentes (ano/mês) e construção com dia 1 — não
 * depende de timezone (ao contrário de new Date('2026-12')).
 */
export function rotuloMesAno(mes: string): string {
  const [ano, mesNum] = mes.split('-').map(Number)
  // mês 1-based no texto → 0-based no construtor de Date
  const data = new Date(ano, mesNum - 1, 1)
  const formatado = format(data, 'LLLL yyyy', { locale: ptBR })
  return capitalizar(formatado)
}
