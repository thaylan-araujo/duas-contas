---
phase: quick-261209-mjo
plan: 01
subsystem: relatorio
tags: [relatorio, comparacao, casa, tdd, ui]
requires:
  - getTotalEntradas/getTotalSpent/getCategorySpending (visao-geral/_lib/service.ts)
  - montarMesesAte/rotuloMesAno (relatorio/_lib/evolucao.ts)
provides:
  - compararValores + corVariacao (relatorio/_lib/comparativo.ts)
  - ComparativoMesAnteriorCard (bloco "Comparado a <mês anterior>")
affects:
  - src/app/(authed)/relatorio/page.tsx
tech-stack:
  added: []
  patterns:
    - "função pura testável + card de apresentação (espelha evolucao.ts/EvolucaoMensalChart)"
    - "reuso das funções de dados com outro mês no mesmo Promise.all (sem agregação nova)"
    - "cor semântica via tokens var(--color-*), seta + texto como canais redundantes"
key-files:
  created:
    - src/app/(authed)/relatorio/_lib/comparativo.ts
    - src/app/(authed)/relatorio/_lib/comparativo.test.ts
    - src/app/(authed)/relatorio/_components/ComparativoMesAnteriorCard.tsx
  modified:
    - src/app/(authed)/relatorio/page.tsx
decisions:
  - "Rótulo do mês anterior via rotuloMesAno (padrão curto do projeto, ex.: nov/26) para não introduzir uma segunda convenção de data"
  - "Categorias com delta 0 filtradas da lista de maiores variações (só mostra quem mudou)"
metrics:
  duration: ~4min
  completed: 2026-12-09
  tasks: 3
  files: 4
status: complete
---

# Phase quick-261209-mjo Plan 01: Relatório — bloco de comparação mês atual × anterior Summary

Adicionado ao Relatório mensal (Casa) o bloco "Comparado a <mês anterior>": Receita, Despesa e Saldo do mês selecionado com a variação (R$ e %) vs o mês anterior, colorida por BOM/RUIM (gastar menos = verde) e acompanhada de seta + texto, mais as top 4 categorias por maior variação — tudo reusando as funções de dados existentes, sem query de agregação nova e sem tocar no schema.

## O que foi feito

- **compararValores + corVariacao** (`comparativo.ts`, TypeScript puro, TDD): delta/pct/direção com guarda contra divisão por zero (anterior 0 → pct null) e cor por significado (despesa menor = bom; receita/saldo maior = bom; 0 = neutro). 16 testes vitest verdes.
- **ComparativoMesAnteriorCard** (Server Component): 3 linhas com valor atual (font-mono) + variação (seta ↑/↓/— + formatBRL(|delta|) + %), cor via tokens `var(--color-positive/--color-destructive/--color-text-secondary)`. Estado "sem dados do mês anterior" quando o mês anterior é vazio (omite % e a seção de categorias). Lista de maiores variações por categoria com cor de despesa.
- **page.tsx**: calcula `mesAnterior = montarMesesAte(currentMonth, 2)[0]` e busca os 3 dados do mês anterior no MESMO `Promise.all` (reuso de getTotalEntradas/getTotalSpent/getCategorySpending). Full-join das categorias (atual × anterior) por categoryId, delta, ordena por |delta| desc, top 4. Card renderizado no grid logo após o Resumo.

## Como testar

1. Abra `/relatorio` e observe o novo bloco "Comparado a <mês anterior>" (ex.: "Comparado a nov/26") logo após o Resumo do mês.
2. Em um mês com dados no mês anterior: cada linha mostra seta + R$ + %; despesa que caiu aparece verde, despesa que subiu vermelho; receita/saldo maior = verde.
3. Navegue para um mês cujo anterior esteja vazio: as 3 linhas mostram "sem dados do mês anterior" (sem % quebrado) e a lista de categorias some.
4. Confira as top 4 categorias de maior variação (nome + seta + R$), com cor de despesa.

## How to Verify (automated)

- `npx vitest run` — 573 testes passam (inclui comparativo.test.ts com 16 novos).
- `prisma generate && rm -rf .next && next build` — compila sem erros, sem --turbopack.

## Deviations from Plan

None - plan executado exatamente como escrito.

## Self-Check: PASSED

- FOUND: src/app/(authed)/relatorio/_lib/comparativo.ts
- FOUND: src/app/(authed)/relatorio/_lib/comparativo.test.ts
- FOUND: src/app/(authed)/relatorio/_components/ComparativoMesAnteriorCard.tsx
- FOUND: src/app/(authed)/relatorio/page.tsx (modificado)
- Commits: 2cf8f36 (test RED), 38057fc (feat comparativo), 01caa65 (feat card), d062d88 (feat loader)
