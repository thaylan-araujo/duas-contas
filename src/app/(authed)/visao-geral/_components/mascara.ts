// src/app/(authed)/visao-geral/_components/mascara.ts
// Helper puro (sem React/DOM) do mecanismo "ocultar valores" (29-UI-SPEC §2).
// Decide o que exibir num valor monetário conforme o estado do olho: o valor
// já formatado (R$ 1.234,56) quando visível, ou a máscara de bullets quando
// oculto. Extraído como função pura para poder ser testado no vitest `node`.

/** Máscara exibida no lugar do valor quando "ocultar valores" está ativo. */
export const MASCARA_VALOR = '••••'

/**
 * Texto a exibir num valor monetário conforme o estado do olho.
 * @param valorFormatado valor já formatado por formatBRL (ex.: "R$ 1.234,56")
 * @param oculto true quando o olho está ocultando os valores
 */
export function textoValorMascaravel(
  valorFormatado: string,
  oculto: boolean
): string {
  return oculto ? MASCARA_VALOR : valorFormatado
}
