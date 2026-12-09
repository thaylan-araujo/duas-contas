// src/app/(authed)/lancamentos/_lib/atalho-guard.ts
// Lógica PURA do guard dos atalhos de teclado de /lancamentos (Fase 35, Fatia 3).
// Extraída para um módulo testável (node env, sem DOM) — mesmo espírito de
// quick-add-reset.ts / sheet-reset.ts — porque a invariante de acessibilidade
// ("nunca capturar enquanto o usuário digita") precisa de teste explícito e o
// repo não tem harness de React/DOM.
//
// O componente client (AtalhosLancamento.tsx) constrói um objeto "event-like"
// mínimo a partir do KeyboardEvent real e delega a decisão a esta função pura.

/**
 * Objeto mínimo derivado de um KeyboardEvent, suficiente para o guard decidir.
 * NÃO depende de KeyboardEvent/HTMLElement do DOM — assim o teste roda em node.
 */
export interface AtalhoEventLike {
  ctrlKey: boolean
  metaKey: boolean
  altKey: boolean
  target: { tagName?: string; isContentEditable?: boolean } | null
}

// Tags de edição de texto onde a digitação NÃO deve ser interceptada.
const TAGS_EDICAO = new Set(['INPUT', 'TEXTAREA', 'SELECT'])

/**
 * Decide se o atalho de teclado deve ser IGNORADO (retorna true = não agir).
 *
 * Ignora quando QUALQUER uma destas condições vale:
 *  - há modificador pressionado (ctrl/cmd/alt) — é um atalho do sistema/navegador;
 *  - o alvo é um campo de edição de texto (INPUT/TEXTAREA/SELECT ou
 *    contentEditable) — para não roubar a digitação do usuário;
 *  - já há um modal/sheet aberto (`modalAberto === true`) — evita empilhar modais.
 *
 * Caso contrário retorna false (o atalho pode agir).
 */
export function devoIgnorarAtalho(
  e: AtalhoEventLike,
  modalAberto: boolean
): boolean {
  // Modificadores → deixa o atalho nativo do sistema/navegador agir.
  if (e.ctrlKey || e.metaKey || e.altKey) return true

  // Modal/sheet já aberto → não abre outro por cima.
  if (modalAberto) return true

  const alvo = e.target
  if (alvo) {
    const tag = (alvo.tagName ?? '').toUpperCase()
    if (TAGS_EDICAO.has(tag)) return true
    if (alvo.isContentEditable === true) return true
  }

  return false
}
