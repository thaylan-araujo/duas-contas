'use client'
// src/app/(authed)/visao-geral/_components/OcultarValoresContext.tsx
// Estado client compartilhado do "ocultar valores" do dashboard (29-UI-SPEC §2).
// O olho da ResumoMesBar alterna este estado; os valores (ValorMascaravel) o leem
// para decidir se exibem R$ ou ••••. SÓ estado de UI — nenhum dado trafega.
import {
  createContext,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react'

interface OcultarValoresValue {
  /** true quando os valores estão mascarados (••••). Começa false (visível). */
  oculto: boolean
  /** inverte oculto ↔ visível. */
  alternar: () => void
}

// Default FUNCIONAL (não null): consumidores fora do provider recebem este
// fallback seguro (sempre visível, alternar vira no-op) sem lançar erro — assim
// componentes ainda não migrados em 29-04 não quebram.
const OcultarValoresContext = createContext<OcultarValoresValue>({
  oculto: false,
  alternar: () => {},
})

/**
 * Provider do "ocultar valores". Deve embrulhar, em 29-04, a barra de resumo e
 * os cards do dashboard para que ambos compartilhem o mesmo estado do olho.
 * Começa VISÍVEL (per 29-UI-SPEC §2) — sem persistência obrigatória nesta fase.
 */
export function OcultarValoresProvider({ children }: { children: ReactNode }) {
  const [oculto, setOculto] = useState(false)

  const value = useMemo<OcultarValoresValue>(
    () => ({ oculto, alternar: () => setOculto((v) => !v) }),
    [oculto]
  )

  return (
    <OcultarValoresContext.Provider value={value}>
      {children}
    </OcultarValoresContext.Provider>
  )
}

/**
 * Hook para ler/alternar o estado "ocultar valores". Fora do provider retorna o
 * fallback seguro { oculto: false, alternar: noop } — não lança.
 */
export function useOcultarValores(): OcultarValoresValue {
  return useContext(OcultarValoresContext)
}
