// src/app/(authed)/a-pagar/_components/APagarResumo.tsx
// Topo da tela "A pagar" (Casa): dois números grandes lado a lado — "Já paguei" x
// "Falta pagar" neste mês. Apresentacional (pode ser Server). Quick 261209-j5u.
// Toda formatação via format.ts; rótulos pt-BR.
import { formatBRL } from '@/lib/format'

interface APagarResumoProps {
  jaPagueiCents: number
  faltaPagarCents: number
}

export function APagarResumo({ jaPagueiCents, faltaPagarCents }: APagarResumoProps) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      <div className="rounded-card border border-border bg-card p-6">
        <p className="text-sm text-text-secondary">Já paguei</p>
        <p className="mt-1 text-3xl font-semibold font-mono text-positive">
          {formatBRL(jaPagueiCents)}
        </p>
      </div>
      <div className="rounded-card border border-border bg-card p-6">
        <p className="text-sm text-text-secondary">Falta pagar</p>
        <p className="mt-1 text-3xl font-semibold font-mono text-text-primary">
          {formatBRL(faltaPagarCents)}
        </p>
      </div>
    </div>
  )
}
