// src/app/(authed)/lancamentos/_lib/tag-visual.ts
// Paleta PURA de cor dos chips de tag (Fase 34, Fatia 2). Sem 'use client'/
// 'use server' — determinística, como lista-visual.ts / empresa-cores.ts. A cor
// é SÓ apresentação: nunca entra em query. As classes Tailwind são ESTÁTICAS e
// COMPLETAS (strings literais) — nunca montadas por interpolação — para o JIT do
// Tailwind v4 detectá-las. Todos os tokens já vivem no @theme do globals.css
// (--color-casa(-light), --color-dourado(-light), --color-bg,
// --color-text-secondary, --color-empresa-cinza(-light)).

/** Descritor de cor de um chip de tag — classes estáticas da paleta. */
export interface TagCorDescriptor {
  /** Classe de fundo claro do chip. */
  bgLight: string
  /** Classe de cor do texto/acento do chip. */
  text: string
}

/**
 * Chip NEUTRO (tag sem cor ou cor desconhecida): cinza discreto, sem destaque.
 * Usa os tokens de fundo/texto-secundário já existentes.
 */
export const NEUTRO: TagCorDescriptor = {
  bgLight: 'bg-bg',
  text: 'text-text-secondary',
}

/**
 * Mapa determinístico cor→classes. Chaves oferecidas no seletor de cor da UI:
 * azul (casa), dourado e dois neutros. Classes COMPLETAS e literais — o JIT do
 * Tailwind v4 precisa ver a string inteira no código-fonte.
 */
export const TAG_CORES_MAP: Record<string, TagCorDescriptor> = {
  casa: {
    bgLight: 'bg-casa-light',
    text: 'text-casa',
  },
  dourado: {
    bgLight: 'bg-dourado-light',
    text: 'text-dourado',
  },
  cinza: {
    bgLight: 'bg-empresa-cinza-light',
    text: 'text-empresa-cinza',
  },
  neutro: {
    bgLight: 'bg-bg',
    text: 'text-text-secondary',
  },
}

/**
 * Chaves oferecidas no seletor de cor da UI, na ordem de exibição. Inclui pelo
 * menos casa, dourado e 2 neutros (contrato da Fatia 2).
 */
export const TAG_CORES: string[] = ['casa', 'dourado', 'cinza', 'neutro']

/**
 * Resolve a cor de uma tag em classes estáticas. Chave presente no mapa →
 * descritor dela; undefined/null/vazia/desconhecida → NEUTRO (nunca inventa
 * classe). Determinística: a mesma chave sempre devolve a mesma referência.
 */
export function corDaTag(color?: string | null): TagCorDescriptor {
  if (!color) return NEUTRO
  return TAG_CORES_MAP[color] ?? NEUTRO
}
