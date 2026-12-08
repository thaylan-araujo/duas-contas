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

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="pt-BR" className={inter.variable}>
      <body className="bg-bg font-sans text-text-primary">
        {children}
      </body>
    </html>
  )
}
