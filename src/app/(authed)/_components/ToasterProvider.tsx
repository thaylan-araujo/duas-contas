'use client'
// src/app/(authed)/_components/ToasterProvider.tsx
// Wrapper fino 'use client' que monta o <Toaster/> do sonner no shell
// autenticado (Fase 35, Fatia 1 / UXL-01). O layout autenticado é um Server
// Component async e NÃO pode receber o <Toaster/> diretamente — por isso este
// wrapper. Cores Organiza+: sucesso em verde --color-positive (token já
// existente no globals.css), erro em vermelho (richColors do sonner entrega o
// vermelho padrão). Duração curta (~3s), canto superior direito. pt-BR,
// Casa-only. Não recebe props.
import { Toaster } from 'sonner'

export function ToasterProvider() {
  return (
    <Toaster
      position="top-right"
      richColors
      duration={3000}
      toastOptions={{
        style: {
          // herdada por todos; o success sobrescreve com o verde Organiza+ abaixo.
        },
        classNames: {
          // Sucesso em verde Organiza+ (--color-positive). Pinta fundo, borda e
          // texto via a CSS var — sem introduzir cor nova fora dos tokens.
          success:
            '!bg-[var(--color-positive)] !border-[var(--color-positive)] !text-white',
        },
      }}
    />
  )
}
