---
phase: 33-relatorio-mensal
plan: 02
subsystem: relatorio
tags: [ui, recharts, client-component, pt-BR, VISFID-05]
requires:
  - "33-01: rotuloMesAno + tipo PontoEvolucao (_lib/evolucao.ts)"
  - "src/lib/format.ts: formatBRL"
provides:
  - "EntradasSaidasChart (bloco 2): barras Entrou × Saiu + saldo (client, recharts)"
  - "EvolucaoMensalChart (bloco 4): Receita vs Despesa por mês (client, recharts)"
affects:
  - "33-03: a página /relatorio monta esses dois componentes com dados do loader"
tech-stack:
  added: []
  patterns:
    - "Recharts em Client Component — padrão do projeto (WeeklyBarChart/VariavelCategoryChart)"
    - "Dados por props; componente só apresentacional (nenhuma query/Prisma)"
    - "Cores semânticas por hex dos tokens (#0F766E positive / #DC2626 destructive); recharts não lê classes Tailwind"
key-files:
  created:
    - "src/app/(authed)/relatorio/_components/EntradasSaidasChart.tsx"
    - "src/app/(authed)/relatorio/_components/EvolucaoMensalChart.tsx"
  modified: []
decisions:
  - "Bloco 4 implementado como BARRAS AGRUPADAS (discrição do builder; UI-SPEC 'Fora do contrato') — leitura mês-a-mês de Receita vs Despesa"
  - "Saldo exibido como entradas − despesa (aritmética de exibição), com cor verde/vermelho + microcópia 'sobrou'/'faltou' (cor nunca é o único canal)"
metrics:
  duration: "~3 min"
  completed: "2026-12-08"
  tasks: 2
  files: 2
status: complete
---

# Phase 33 Plan 02: Gráficos client do Relatório mensal Summary

Dois Client Components recharts do Relatório (bloco 2 e bloco 4), só apresentacionais, com cores semânticas, R$ via formatBRL, rótulo Mês/AA pt-BR e estados vazios tratados — prontos para a página montar em 33-03.

## O que foi feito

- **EntradasSaidasChart (bloco 2):** card Organiza+ (`rounded-card border bg-card p-6`) com `BarChart` de duas barras — "Entrou" verde (`#0F766E`) × "Saiu" vermelho (`#DC2626`) via `<Cell>` por ponto — do mês selecionado. Abaixo, o **saldo** (`entradasCents − despesasCents`) em texto grande mono, verde e "sobrou" quando ≥ 0, vermelho e "faltou" quando < 0. Tooltip com `formatBRL`. Estado vazio pt-BR ("Sem entradas e saídas neste mês.") quando ambos os valores são 0. Props: `{ entradasCents, despesasCents }`.
- **EvolucaoMensalChart (bloco 4):** card Organiza+ com `BarChart` de barras agrupadas — Receita verde × Despesa vermelho — por mês dos últimos N meses. Eixo X com rótulo "Mês/AA" pt-BR via `rotuloMesAno` (helper puro de 33-01, não reimplementado), ordem cronológica preservada (não reordena). `Legend` do recharts (acessível — cor nunca é o único canal). Tooltip `formatBRL` por série. Estado vazio pt-BR ("Ainda não há histórico suficiente...") quando todos os meses são 0/0. Props: `{ pontos: PontoEvolucao[] }`.
- Ambos `'use client'` (recharts), sem query/Prisma, sem token de cor novo, sem cálculo de negócio novo.

## Deviations from Plan

None - plan executado exatamente como escrito. A escolha "barras agrupadas vs linhas" para o bloco 4 era discrição explícita do builder (UI-SPEC "Fora do contrato"); optei por barras agrupadas por consistência visual com os demais gráficos do projeto.

## Verification

- `npm run build` (sem turbopack): verde — compila sem erro de tipo/import; rota `/relatorio` presente.
- `npx vitest run`: verde — 439 testes em 38 arquivos, incluindo os de 33-01 (_lib/evolucao). Nenhum _lib tocado.
- Gates grepáveis: `'use client'` ≥1 em ambos; `BarChart` ≥1 em EntradasSaidas; `rotuloMesAno` em EvolucaoMensal; `formatBRL` em ambos; `ResponsiveContainer` em EvolucaoMensal; cores `0F766E|DC2626` ≥1 em ambos. Linhas: 108 / 88 (≥40).

## Self-Check: PASSED

- FOUND: src/app/(authed)/relatorio/_components/EntradasSaidasChart.tsx
- FOUND: src/app/(authed)/relatorio/_components/EvolucaoMensalChart.tsx
- FOUND commit: 29ef67a
