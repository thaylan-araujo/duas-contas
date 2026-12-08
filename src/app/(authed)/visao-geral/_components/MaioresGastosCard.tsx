'use client'
// src/app/(authed)/visao-geral/_components/MaioresGastosCard.tsx
// Card "Maiores gastos" (29-UI-SPEC §5), fiel ao print 93: uma ROSCA (donut) recharts
// PieChart (innerRadius > 0) + uma LISTA das top categorias — ponto colorido + nome +
// valor (R$ mono, mascarável) + % (pequeno cinza). Cor por categoria. É SÓ APRESENTAÇÃO:
// a fonte é `categorySpending` (de getCategorySpending), que chega pronto e ordenado desc
// do loader; o único "cálculo" é o % parte/total feito em memória só p/ exibição
// (prepararMaioresGastos). Recharts em Client Component — padrão do projeto
// (ver VariavelCategoryChart). Reusa CardColapsavel (29-01) e ValorMascaravel (29-02).
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts'
import Link from 'next/link'
import { formatBRL } from '@/lib/format'
import { CardColapsavel } from './CardColapsavel'
import { ValorMascaravel } from './ValorMascaravel'
import {
  prepararMaioresGastos,
  type GastoCategoria,
} from './maiores-gastos'

interface MaioresGastosCardProps {
  /** `categorySpending` do loader: já filtrado por userId/empresaId/PAGO e ordenado desc. */
  categorias: GastoCategoria[]
  /**
   * Mostra o link interno "Ver relatório completo" (default true — preserva o uso
   * na Visão Geral). Dentro do Relatório (33-03) passa `false` para ocultá-lo, já
   * que a própria tela de relatório não precisa apontar para outra. NÃO muda o
   * cálculo nem o layout da rosca/lista.
   */
  mostrarLink?: boolean
}

export function MaioresGastosCard({
  categorias,
  mostrarLink = true,
}: MaioresGastosCardProps) {
  // Preparo PURO (em memória, só p/ exibição): cor estável + % parte/total + cauda "Outros".
  const linhas = prepararMaioresGastos(categorias)

  // Link discreto "Ver relatório completo" → /planejamento (discrição do builder).
  // Oculto no Relatório (mostrarLink=false): sem `acao` passada ao CardColapsavel.
  const acao = mostrarLink ? (
    <Link
      href="/planejamento"
      className="flex min-h-[44px] items-center whitespace-nowrap text-sm text-casa"
    >
      Ver relatório completo
    </Link>
  ) : undefined

  return (
    <CardColapsavel titulo="Maiores gastos" acao={acao}>
      {linhas.length === 0 ? (
        <p className="py-4 text-sm text-text-secondary">
          Nenhum gasto neste mês ainda.
        </p>
      ) : (
        <div className="flex flex-col gap-4">
          {/* A ROSCA (donut) — innerRadius > 0 garante o buraco, fiel ao print 93. */}
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie
                data={linhas}
                dataKey="totalCents"
                nameKey="name"
                innerRadius={60}
                outerRadius={90}
                paddingAngle={1}
                stroke="none"
              >
                {linhas.map((linha) => (
                  <Cell key={linha.categoryId} fill={linha.cor} />
                ))}
              </Pie>
              <Tooltip
                formatter={(v) => formatBRL(Number(v ?? 0))}
                contentStyle={{ fontFamily: 'var(--font-mono)' }}
              />
            </PieChart>
          </ResponsiveContainer>

          {/* A LISTA — ponto colorido + nome + valor (R$ mono, mascarável) + % cinza.
              Cor nunca é o único canal: o nome e o valor acompanham o ponto (acessível). */}
          <ul className="flex flex-col gap-2">
            {linhas.map((linha) => (
              <li
                key={linha.categoryId}
                className="flex items-center justify-between gap-2"
              >
                <span className="flex min-w-0 items-center gap-2">
                  <span
                    aria-hidden
                    className="inline-block h-2.5 w-2.5 shrink-0 rounded-full"
                    style={{ backgroundColor: linha.cor }}
                  />
                  <span className="truncate text-sm text-text-primary">
                    {linha.name}
                  </span>
                </span>
                <span className="flex shrink-0 items-baseline gap-2">
                  <ValorMascaravel
                    cents={linha.totalCents}
                    className="font-mono text-sm text-text-primary"
                  />
                  <span className="text-xs text-text-secondary">
                    {linha.pct}%
                  </span>
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </CardColapsavel>
  )
}
