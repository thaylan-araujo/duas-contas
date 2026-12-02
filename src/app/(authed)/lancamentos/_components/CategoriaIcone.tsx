// src/app/(authed)/lancamentos/_components/CategoriaIcone.tsx
// Ícone redondo colorido por categoria (Fase 16, Fatia 1 — UI-SPEC §1).
// Círculo com fundo tinta-clara + glifo lucide na cor, derivados de
// corDaCategoria (hash determinístico do categoryId). Sem cor/token novo —
// só a paleta --color-empresa-*(-light) existente, via classes ESTÁTICAS.
// Apresentacional e sem estado (pode ser server ou client component).
import { Tag } from 'lucide-react'
import { cn } from '@/lib/utils'
import { corDaCategoria } from '../_lib/lista-visual'

interface CategoriaIconeProps {
  categoryId: string
  /** Nome da categoria — fica como texto na linha; o ícone é decorativo. */
  nome?: string
}

/**
 * O ícone é meramente decorativo (aria-hidden): o nome da categoria continua em
 * texto na linha, então a informação não depende só da cor.
 */
export function CategoriaIcone({ categoryId }: CategoriaIconeProps) {
  const cor = corDaCategoria(categoryId)

  return (
    <span
      aria-hidden="true"
      className={cn(
        'inline-flex h-9 w-9 min-h-9 min-w-9 shrink-0 items-center justify-center rounded-full',
        cor.bgLight
      )}
    >
      <Tag size={16} className={cor.text} aria-hidden="true" />
    </span>
  )
}
