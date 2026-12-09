'use client'
// src/app/(authed)/_components/ThemeToggle.tsx
// Botão sol/lua (lucide) no espaço reservado à direita da TopBar (Fase 37).
// Alterna a classe `.dark` em <html> e persiste a escolha no localStorage sob
// a chave 'organiza-tema' ('claro'|'escuro'). A lógica pura de resolução/
// alternância mora em ../_lib/tema (testada em node). Client Component porque
// lê/grava document + localStorage. Sem dependência nova; sem next-themes.
import { useEffect, useState } from 'react'
import { Moon, Sun } from 'lucide-react'
import { resolverTemaInicial, proximoTema, type Tema } from '../_lib/tema'

const CHAVE_TEMA = 'organiza-tema'

export function ThemeToggle() {
  // Estado inicial neutro ('claro') no SSR/primeiro render; sincronizado no
  // mount com a classe já aplicada pelo script no-flash, para não divergir na
  // hidratação (a fonte de verdade é a presença de `dark` no <html>).
  const [tema, setTema] = useState<Tema>('claro')

  useEffect(() => {
    const atual: Tema = document.documentElement.classList.contains('dark')
      ? 'escuro'
      : 'claro'
    setTema(atual)
  }, [])

  function alternar() {
    const novo = proximoTema(tema)
    const raiz = document.documentElement
    if (novo === 'escuro') {
      raiz.classList.add('dark')
    } else {
      raiz.classList.remove('dark')
    }
    try {
      localStorage.setItem(CHAVE_TEMA, novo)
    } catch {
      // localStorage indisponível (modo privacidade): a troca ainda vale para
      // esta sessão; apenas não persiste. Sem impacto de lógica/dado.
    }
    setTema(novo)
  }

  // aria-label descreve a AÇÃO do clique; ícone indica o destino da troca.
  const rotulo = tema === 'claro' ? 'Ativar modo escuro' : 'Ativar modo claro'

  return (
    <button
      type="button"
      onClick={alternar}
      aria-label={rotulo}
      title={rotulo}
      className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-item text-text-secondary transition-colors hover:bg-casa-light hover:text-text-primary"
    >
      {tema === 'claro' ? (
        <Moon className="h-5 w-5" aria-hidden="true" />
      ) : (
        <Sun className="h-5 w-5" aria-hidden="true" />
      )}
    </button>
  )
}
