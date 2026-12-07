---
quick_id: 261207-t0c
type: quick
subsystem: planejamento
status: complete
tags: [planejamento, grafico-semanal, filtro, bugfix]
key-files:
  modified:
    - src/app/(authed)/planejamento/_lib/service.ts
    - src/app/(authed)/planejamento/_lib/service.test.ts
decisions:
  - "O gráfico 'Gastos por semana' (WeeklyBarChart) é alimentado por acompanhamento.semanas → loadAcompanhamentoData → getCasaWeeklyTransactions, NÃO por getWeeklySpending (corrigida por engano no quick 261207-sb1)."
  - "Semanal passa a contar só gasto variável: contas fixas (category.tipo=CONTA) saem do gráfico, mesmo filtro de getVariavelCategorySpending."
metrics:
  duration: ~1min
  completed: 2026-12-07
  commits: 2
  tasks: 2
  files: 2
---

# Quick 261207-t0c: Semanal correto (getCasaWeeklyTransactions) Summary

Adicionado o filtro `category: { is: { tipo: 'VARIAVEL' } }` ao `where` do `findMany` em `getCasaWeeklyTransactions`, a função que de fato alimenta o gráfico "Gastos por semana" (WeeklyBarChart via `acompanhamento.semanas`). Com isso as contas fixas (tipo=CONTA — aluguel, água, luz, parcelas, "Despesas mãe", "Cartão de crédito") deixam de aparecer no gráfico semanal.

## O que foi feito

- **Task 1 (feat):** No `where` do `findMany` de `getCasaWeeklyTransactions`, adicionada a linha `category: { is: { tipo: 'VARIAVEL' } }` (mesmo padrão de `getVariavelCategorySpending`). Todos os filtros anteriores mantidos: `userId`, `empresaId: null` (Casa), `type: 'SAIDA'`, `status: 'PAGO'`, `date` range. `select`/`map` inalterados. Comentário da função atualizado explicando que o semanal é só gasto variável.
- **Task 2 (test, TDD):** Novo `describe` com asserção de que o `where` passado ao `findMany` inclui `category: { is: { tipo: 'VARIAVEL' } }`. Reaproveita o mock de Prisma já existente no arquivo (vi.hoisted + vi.mock).

## Escopo respeitado

Nenhuma outra função foi tocada: `groupWeeklyByCategory`, `loadAcompanhamentoData`, `getCasaCategorySpending`, etc. permanecem iguais. Mudança central de uma linha de produção.

## Ciclo TDD

1. **RED** — teste adicionado falhou (findMany sem o filtro): commit `b6474e1`.
2. **GREEN** — filtro adicionado; teste passa, suíte verde: commit `d255ff6`.

## Verificação

- `npm run build`: **verde** (compilou, todas as rotas geradas).
- `npx vitest run`: **verde** — 28 arquivos, 331 testes passando.
- `npx vitest run service.test.ts`: 3 testes passando (incluindo o novo filtro VARIAVEL).
- Verify do plano: `grep -c "tipo: 'VARIAVEL'"` no corpo de `getCasaWeeklyTransactions` → `1`.

## Deviations from Plan

None - plan executado exatamente como escrito. (O arquivo de teste já mockava Prisma e já tinha o describe de `getCasaWeeklyTransactions`, então bastou acrescentar o novo caso.)

## Commits

- `b6474e1` — test(261207-t0c): add failing test — semanal filtra category tipo=VARIAVEL
- `d255ff6` — feat(261207-t0c): semanal filtra category tipo=VARIAVEL em getCasaWeeklyTransactions

## Como confirmar

Abra a Visão Geral / Acompanhamento no mês corrente: o gráfico "Gastos por semana" não deve mais incluir valores de contas fixas (aluguel, água, luz, parcelas, Despesas mãe, Cartão de crédito) — apenas gasto variável pago.

## Self-Check: PASSED
- src/app/(authed)/planejamento/_lib/service.ts — FOUND (filtro presente)
- src/app/(authed)/planejamento/_lib/service.test.ts — FOUND (novo teste presente)
- commit b6474e1 — FOUND
- commit d255ff6 — FOUND
