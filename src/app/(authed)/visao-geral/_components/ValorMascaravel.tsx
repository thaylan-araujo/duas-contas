'use client'
// src/app/(authed)/visao-geral/_components/ValorMascaravel.tsx
// Exibe um valor monetário em R$ (formatBRL) ou mascarado por •••• conforme o
// estado "ocultar valores" (29-UI-SPEC §2). Repassa className para preservar
// tamanho/cor/fonte do valor no contexto onde for usado. Fallback seguro fora
// do provider: sempre mostra o valor (useOcultarValores devolve oculto=false).
import { formatBRL } from '@/lib/format'
import { textoValorMascaravel } from './mascara'
import { useOcultarValores } from './OcultarValoresContext'

interface ValorMascaravelProps {
  /** valor em centavos (inteiro) — formatado só por formatBRL, nunca à mão. */
  cents: number
  className?: string
}

export function ValorMascaravel({ cents, className }: ValorMascaravelProps) {
  const { oculto } = useOcultarValores()
  const texto = textoValorMascaravel(formatBRL(cents), oculto)

  return <span className={className}>{texto}</span>
}
