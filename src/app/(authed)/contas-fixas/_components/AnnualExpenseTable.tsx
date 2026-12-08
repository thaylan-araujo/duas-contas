'use client'
// src/app/(authed)/contas-fixas/_components/AnnualExpenseTable.tsx
// Lista LIMPA (Fase 32, Fatia 2 — D-04): sem cabeçalho de colunas. Cada gasto é
// uma linha com nome (negrito) + valor no ano (R$ mono) à direita e a linha de
// apoio "guardar R$/mês" (via computeAnnualMonthly — cálculo intacto). Editar/
// Excluir discretos no hover, reusando AnnualExpenseSheet/DeleteEntityDialog. Só
// apresentação — nenhuma lógica/cálculo/dado muda. Azul/branco; ≥44px; pt-BR.
import { useState } from 'react'
import { Pencil, Trash2 } from 'lucide-react'
import { formatBRL } from '@/lib/format'
import { computeAnnualMonthly } from '../_lib/service'
import { AnnualExpenseSheet, type ExistingAnnualExpense } from './AnnualExpenseSheet'
import { DeleteEntityDialog } from './DeleteEntityDialog'

interface AnnualExpenseTableProps {
  expenses: ExistingAnnualExpense[]
}

export function AnnualExpenseTable({ expenses }: AnnualExpenseTableProps) {
  const [editing, setEditing] = useState<ExistingAnnualExpense | null>(null)
  const [deleting, setDeleting] = useState<ExistingAnnualExpense | null>(null)

  if (expenses.length === 0) {
    return (
      <div className="rounded-xl border border-border bg-bg/40 p-6 text-center">
        <p className="text-base font-semibold text-text-primary">
          Nenhum gasto anual cadastrado
        </p>
        <p className="mt-1 text-sm text-text-secondary">
          Cadastre IPVA, licenciamento, manutenção do carro e presentes de fim de ano.
        </p>
      </div>
    )
  }

  return (
    <>
      <ul className="divide-y divide-border">
        {expenses.map((exp) => (
          <li
            key={exp.id}
            className="group flex items-center justify-between gap-3 py-3"
          >
            <div className="min-w-0">
              <p className="truncate text-base font-semibold text-text-primary">
                {exp.name}
              </p>
              <p className="mt-0.5 font-mono text-sm text-casa">
                guardar {formatBRL(computeAnnualMonthly(exp.yearlyCents))}/mês
              </p>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              <span className="font-mono text-sm font-semibold text-text-primary">
                {formatBRL(exp.yearlyCents)}
                <span className="ml-1 text-xs font-sans font-normal text-text-secondary">
                  /ano
                </span>
              </span>
              <div className="flex items-center gap-1 opacity-100 transition-opacity lg:opacity-0 lg:group-hover:opacity-100">
                <button
                  type="button"
                  aria-label={`Editar ${exp.name}`}
                  onClick={() => setEditing(exp)}
                  className="flex h-11 w-11 items-center justify-center rounded-lg text-text-secondary hover:bg-bg"
                >
                  <Pencil size={16} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  aria-label={`Excluir ${exp.name}`}
                  onClick={() => setDeleting(exp)}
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
        <AnnualExpenseSheet
          open={!!editing}
          onClose={() => setEditing(null)}
          expense={editing}
        />
      )}
      {deleting && (
        <DeleteEntityDialog
          open={!!deleting}
          onClose={() => setDeleting(null)}
          kind="annualExpense"
          id={deleting.id}
          name={deleting.name}
        />
      )}
    </>
  )
}
