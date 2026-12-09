// src/app/(authed)/_lib/tema.ts
// Helpers PUROS de tema (Fase 37, Fatia 02). Nenhuma destas funções toca em
// DOM, window ou localStorage por dentro: o valor salvo chega SEMPRE por
// parâmetro e o resultado volta por retorno — igual ao padrão de shell.ts.
// Quem lê/grava o localStorage e troca a classe no <html> é o chamador
// (ThemeToggle) e o script no-flash do layout raiz.

/** Os dois únicos temas suportados. */
export type Tema = 'claro' | 'escuro'

/**
 * Resolve o tema inicial a partir do valor salvo no localStorage (ou null).
 * - 'escuro' → 'escuro'
 * - 'claro'  → 'claro'
 * - null / qualquer valor inválido/legado → padrão 'claro'
 */
export function resolverTemaInicial(salvo: string | null): Tema {
  return salvo === 'escuro' ? 'escuro' : 'claro'
}

/**
 * Alterna entre os dois temas (toggle): claro ⇄ escuro.
 */
export function proximoTema(atual: Tema): Tema {
  return atual === 'claro' ? 'escuro' : 'claro'
}
