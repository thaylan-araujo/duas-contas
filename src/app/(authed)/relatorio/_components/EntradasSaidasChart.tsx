'use client'

// src/app/(authed)/relatorio/_components/EntradasSaidasChart.tsx
// Bloco 2 do Relatório mensal (UI-SPEC §2 / VISFID-05). Mostra, num card
// Organiza+, duas barras — "Entrou" (verde) × "Saiu" (vermelho) do mês
// selecionado — e, abaixo, o SALDO (entradas − despesa) em texto: verde e
// "sobrou" quando ≥ 0, vermelho e "faltou" quando < 0. É SÓ APRESENTAÇÃO:
// todos os números chegam prontos por prop (loader da página, 33-03); o saldo é
// aritmética de exibição, não cálculo de negócio novo. Recharts em client
// component — padrão do projeto (WeeklyBarChart/VariavelCategoryChart).
import {
  BarChart,
  Bar,
  Cell,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from 'recharts'
import { formatBRL } from '@/lib/format'

// Cores semânticas por hex (recharts não lê classes Tailwind) — tokens do
// globals.css, nenhum token de cor novo.
const VERDE = 'var(--color-positive)' // entrou (adapta claro/escuro)
const VERMELHO = 'var(--color-destructive)' // saiu

interface EntradasSaidasChartProps {
  entradasCents: number
  despesasCents: number
}

export function EntradasSaidasChart({
  entradasCents,
  despesasCents,
}: EntradasSaidasChartProps) {
  const vazio = entradasCents === 0 && despesasCents === 0

  // Dois pontos de barra montados em memória, só para exibição.
  const dados = [
    { nome: 'Entrou', valor: entradasCents, cor: VERDE },
    { nome: 'Saiu', valor: despesasCents, cor: VERMELHO },
  ]

  const saldoCents = entradasCents - despesasCents
  const positivo = saldoCents >= 0

  return (
    <section className="rounded-card border border-border bg-card p-6">
      <h2 className="mb-4 text-base font-semibold text-text-primary">
        Entradas × Saídas
      </h2>

      {vazio ? (
        <p className="py-4 text-sm font-sans text-text-secondary">
          Sem entradas e saídas neste mês.
        </p>
      ) : (
        <>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={dados} margin={{ top: 4, right: 8, bottom: 4, left: 8 }}>
              <XAxis
                dataKey="nome"
                tick={{ fontFamily: 'var(--font-sans)', fontSize: 12, fill: 'var(--color-text-secondary)' }}
                tickLine={false}
                axisLine={false}
              />
              <YAxis
                tickFormatter={(v: number) => formatBRL(v)}
                tick={{ fontFamily: 'var(--font-sans)', fontSize: 11, fill: 'var(--color-text-secondary)' }}
                width={90}
              />
              <Tooltip
                cursor={{ fill: 'var(--color-casa-light)' }}
                formatter={(v) => [formatBRL(Number(v ?? 0)), '']}
                contentStyle={{
                  fontFamily: 'var(--font-mono)',
                  background: 'var(--color-card)',
                  border: '1px solid var(--color-border)',
                  color: 'var(--color-text-primary)',
                }}
              />
              <Bar dataKey="valor" radius={[4, 4, 0, 0]}>
                {dados.map((d) => (
                  <Cell key={d.nome} fill={d.cor} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>

          {/* Saldo em texto — cor nunca é o único canal: o rótulo
              "sobrou"/"faltou" e o sinal do valor acompanham a cor. */}
          <div className="mt-4 flex items-baseline justify-between gap-2">
            <span className="text-sm font-sans text-text-secondary">Saldo</span>
            <span className="flex items-baseline gap-2">
              <span
                className="font-mono text-2xl font-semibold"
                style={{ color: positivo ? VERDE : VERMELHO }}
              >
                {formatBRL(saldoCents)}
              </span>
              <span
                className="text-sm font-sans"
                style={{ color: positivo ? VERDE : VERMELHO }}
              >
                {positivo ? 'sobrou' : 'faltou'}
              </span>
            </span>
          </div>
        </>
      )}
    </section>
  )
}
