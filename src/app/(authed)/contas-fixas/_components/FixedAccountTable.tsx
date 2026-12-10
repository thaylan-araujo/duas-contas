'use client'
// src/app/(authed)/contas-fixas/_components/FixedAccountTable.tsx
// Lista LIMPA (Fase 32, Fatia 2 — D-03): sem cabeçalho de colunas. Cada conta é
// uma linha com nome (negrito) + "Vence dia X" (cinza, pt-BR) + valor (R$ mono) à
// direita, e um selo discreto "Débito automático" SÓ quando autoDebit=true (nunca
// o checkbox+texto em toda linha). Editar/Excluir discretos revelados no hover,
// reusando FixedAccountSheet/DeleteEntityDialog. Só apresentação — nenhuma
// lógica/cálculo/dado muda. Azul/branco + tinta-clara; ≥44px; pt-BR.
import { useState } from 'react'
import { Pencil, Trash2 } from 'lucide-react'
import { formatBRL } from '@/lib/format'
import { FixedAccountSheet, type ExistingFixedAccount } from './FixedAccountSheet'
import { DeleteEntityDialog } from './DeleteEntityDialog'
import type { CasaCategory } from '../_lib/loader'

interface FixedAccountTableProps {
  accounts: ExistingFixedAccount[]
  categories: CasaCategory[]
  /** Ajusta rótulos/selos quando a lista é de receitas recorrentes. */
  direcao?: 'DESPESA' | 'RECEITA'
}

export function FixedAccountTable({
  accounts,
  categories,
  direcao = 'DESPESA',
}: FixedAccountTableProps) {
  const ehReceita = direcao === 'RECEITA'
  const [editing, setEditing] = useState<ExistingFixedAccount | null>(null)
  const [deleting, setDeleting] = useState<ExistingFixedAccount | null>(null)

  if (accounts.length === 0) {
    return (
      <div className="rounded-xl border border-border bg-bg/40 p-6 text-center">
        <p className="text-base font-semibold text-text-primary">
          {ehReceita
            ? 'Nenhuma receita recorrente cadastrada'
            : 'Nenhuma conta fixa cadastrada'}
        </p>
        <p className="mt-1 text-sm text-text-secondary">
          {ehReceita
            ? 'Cadastre salário, aluguel que recebe e outras rendas que entram todo mês.'
            : 'Cadastre luz, água, internet e outras contas que se repetem todo mês.'}
        </p>
      </div>
    )
  }

  return (
    <>
      <ul className="divide-y divide-border">
        {accounts.map((acc) => (
          <li
            key={acc.id}
            className="group flex items-center justify-between gap-3 py-3"
          >
            <div className="min-w-0">
              <p className="truncate text-base font-semibold text-text-primary">
                {acc.name}
              </p>
              <div className="mt-0.5 flex flex-wrap items-center gap-2">
                <span className="text-sm text-text-secondary">
                  {ehReceita ? `Recebe dia ${acc.dueDay}` : `Vence dia ${acc.dueDay}`}
                </span>
                {!ehReceita && acc.autoDebit && (
                  <span className="inline-flex items-center rounded-full bg-casa-light px-2 py-0.5 text-xs font-medium text-casa">
                    Débito automático
                  </span>
                )}
              </div>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              <span className="font-mono text-sm font-semibold text-text-primary">
                {formatBRL(acc.amountCents)}
              </span>
              <div className="flex items-center gap-1 opacity-100 transition-opacity lg:opacity-0 lg:group-hover:opacity-100">
                <button
                  type="button"
                  aria-label={`Editar ${acc.name}`}
                  onClick={() => setEditing(acc)}
                  className="flex h-11 w-11 items-center justify-center rounded-lg text-text-secondary hover:bg-bg"
                >
                  <Pencil size={16} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  aria-label={`Excluir ${acc.name}`}
                  onClick={() => setDeleting(acc)}
                  className="flex h-11 w-11 items-center justify-center rounded-lg text-red-600 hover:bg-bg"
                >
                  <Trash2 size={16} aria-hidden="true" />
                </button>
              </div>
            </div>
          </li>
        ))}
      </ul>

      {editing && (
        <FixedAccountSheet
          open={!!editing}
          onClose={() => setEditing(null)}
          account={editing}
          categories={categories}
        />
      )}
      {deleting && (
        <DeleteEntityDialog
          open={!!deleting}
          onClose={() => setDeleting(null)}
          kind="fixedAccount"
          id={deleting.id}
          name={deleting.name}
        />
      )}
    </>
  )
}
