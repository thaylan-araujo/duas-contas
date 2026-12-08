// src/app/layout.tsx
import type { Metadata } from 'next'
import { Inter, Montserrat } from 'next/font/google'
import './globals.css'

const inter = Inter({
  variable: '--font-inter',
  subsets: ['latin'],
  display: 'swap',
})

const montserrat = Montserrat({
  variable: '--font-montserrat',
  subsets: ['latin'],
  weight: ['600', '700'],   // Semibold (subtítulos) + Bold (títulos)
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
    <html lang="pt-BR" className={`${inter.variable} ${montserrat.variable}`}>
      <body className="bg-bg font-sans text-text-primary">
        {children}
      </body>
    </html>
  )
}
