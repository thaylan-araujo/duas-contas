'use client'
// src/app/(authed)/contas-fixas/_components/GerarContasMesButton.tsx
// Botão standalone "Gerar contas do mês" (quick 261208-fbi). Extraído do
// handleGerar do ContasFixasBloco: a aba "Contas fixas" virou só cadastro, então
// o gatilho de gerar as contas do mês vive aqui, sozinho. A LISTA do mês (a pagar)
// fica só na Visão Geral (leitura) e em Lançamentos (com marcar pago). Idempotente:
// chama a MESMA gerarContasDoMesAction, sem mudar lógica/dado/schema.
import { useState, useTransition } from 'react'
import { Button } from '@/components/ui/button'
import { gerarContasDoMesAction } from '@/app/(authed)/visao-geral/_lib/actions'

interface GerarContasMesButtonProps {
  month: string
}

export function GerarContasMesButton({ month }: GerarContasMesButtonProps) {
  const [isGerando, startGerar] = useTransition()
  const [gerarErro, setGerarErro] = useState('')

  function handleGerar() {
    setGerarErro('')
    startGerar(async () => {
      const result = await gerarContasDoMesAction(month)
      if (!result.success) {
        setGerarErro(result.error ?? 'Não foi possível gerar as contas do mês.')
      }
    })
  }

  return (
    <div>
      <Button
        variant="outline"
        onClick={handleGerar}
        disabled={isGerando}
        aria-busy={isGerando}
        className="min-h-[44px]"
      >
        {isGerando ? 'Gerando…' : 'Gerar contas do mês'}
      </Button>
      {gerarErro && (
        <p className="mt-2 text-sm text-destructive" role="alert">
          {gerarErro}
        </p>
      )}
    </div>
  )
}
