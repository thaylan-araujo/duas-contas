// src/app/(authed)/visao-geral/_components/AvisoLimites.tsx
// Server Component (só leitura/apresentação) — card "Atenção aos limites" no
// topo da Casa. Resume as categorias VARIAVEL em alerta (>=80%) ou estouro
// (>=100%) reusando o dado `variavelCategorias` que o loader JÁ entrega (sem
// query nova) e a MESMA faixa da lista de Limites (faixaLimite). É SÓ aviso —
// nunca bloqueia um lançamento. Quando nenhuma categoria está em alerta,
// retorna null (o bloco não aparece — não ocupa espaço).
import { faixaLimite } from '@/app/(authed)/planejamento/_lib/acompanhamento'
import type { CategoriaAcompanhamento } from '@/app/(authed)/planejamento/_lib/loader'

interface AvisoLimitesProps {
  categorias: CategoriaAcompanhamento[]
}

export function AvisoLimites({ categorias }: AvisoLimitesProps) {
  // Mantém só as categorias em alerta/estouro, com a faixa já resolvida.
  const emAlerta = categorias
    .map((cat) => ({ cat, faixa: faixaLimite(cat.status) }))
    .filter(({ faixa }) => faixa === 'alerta' || faixa === 'estourou')
    // Mais crítico primeiro (maior pct no topo).
    .sort((a, b) => (b.cat.status.pct ?? 0) - (a.cat.status.pct ?? 0))

  // Nenhuma categoria em alerta → o bloco não aparece (não ocupa espaço).
  if (emAlerta.length === 0) return null

  return (
    <section className="rounded-card border border-border bg-card p-6">
      <h2 className="mb-4 text-base font-semibold text-text-primary">
        Atenção aos limites
      </h2>
      <ul className="flex flex-col gap-2">
        {emAlerta.map(({ cat, faixa }) => {
          const cor =
            faixa === 'estourou' ? 'text-destructive' : 'text-warning'
          return (
            <li
              key={cat.categoryId}
              className="flex items-center justify-between gap-2 text-sm"
            >
              <span className="text-text-primary">{cat.name}</span>
              <span className={`font-mono font-medium ${cor}`}>
                {cat.status.pct}%
                {faixa === 'estourou' && ' · estourou'}
              </span>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
