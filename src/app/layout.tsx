// src/app/layout.tsx
import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'

// Organiza+ — a aplicação digital usa Inter em tudo (manual, pág. 6):
// Bold em títulos, Semibold em subtítulos, Regular em textos. O Montserrat
// (fonte institucional/marketing) foi removido do app para evitar falha de
// build do next/font na Vercel e por não ser necessário na interface.
const inter = Inter({
  variable: '--font-inter',
  subsets: ['latin'],
  display: 'swap',
})

export const metadata: Metadata = {
  title: 'Organiza+',
  description: 'Sua vida financeira em ordem.',
}

// No-flash (Fase 37): roda ANTES do paint. Lê o tema salvo e aplica a classe
// `dark` ao <html> imediatamente, evitando piscar branco ao abrir no escuro.
// A chave bate EXATAMENTE com a usada no ThemeToggle ('organiza-tema'). JS puro
// inline (sem imports); try/catch cobre localStorage indisponível (privacidade/
// SSR). O valor só é comparado por igualdade com 'escuro' — nunca interpolado
// em HTML/JS executável (T-37-02).
const SCRIPT_NO_FLASH = `try{if(localStorage.getItem('organiza-tema')==='escuro'){document.documentElement.classList.add('dark')}}catch(e){}`

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="pt-BR" className={inter.variable}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: SCRIPT_NO_FLASH }} />
      </head>
      <body className="bg-bg font-sans text-text-primary">
        {children}
      </body>
    </html>
  )
}
