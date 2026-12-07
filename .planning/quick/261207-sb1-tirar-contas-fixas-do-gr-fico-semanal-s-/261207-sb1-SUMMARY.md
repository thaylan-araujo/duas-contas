---
quick_id: 261207-sb1
type: quick
status: complete
subsystem: visao-geral (Casa)
tags: [visao-geral, gasto-semanal, categorias, tipo-variavel]
key-files:
  modified:
    - src/app/(authed)/visao-geral/_lib/service.ts
    - src/app/(authed)/visao-geral/_lib/service.test.ts
    - spec.md
decisions:
  - Gráfico semanal da Casa passa a contar só categorias tipo=VARIAVEL; contas fixas (tipo=CONTA) saem do semanal.
metrics:
  tasks: 3
  files: 3
  completed: 2026-12-07
---

# Quick 261207-sb1: Tirar contas fixas do gráfico semanal Summary

Gráfico semanal da Visão Geral da Casa agora mostra só o gasto variável — uma linha de filtro (`category: { is: { tipo: 'VARIAVEL' } }`) adicionada ao `where` de `getWeeklySpending`, espelhando `getVariavelCategorySpending`.

## O que foi feito

- **Task 1 (feat):** `getWeeklySpending` (service.ts) ganhou `category: { is: { tipo: 'VARIAVEL' } }` no `where` do `findMany`, mantendo todos os filtros existentes (userId, empresaId, type SAIDA, status PAGO, date range) e os buckets semanais. JSDoc atualizado explicando que o semanal é só gasto variável.
- **Task 2 (test):** novo describe em service.test.ts asserta que o `where` do `findMany` inclui `category: { is: { tipo: 'VARIAVEL' } }` (além de SAIDA + PAGO), espelhando o teste de `getVariavelCategorySpending`.
- **Task 3 (docs):** spec.md registra a regra — gráfico semanal = só gasto variável; contas fixas (tipo Conta) não entram no semanal, aparecem no bloco Contas e no total do mês.

Nenhuma outra função foi tocada (getTotalSpent, getCategorySpending, getContaCategorySpending, partition/hero inalterados). Hero "Já pago" e card "Gasto até hoje" continuam somando o total do mês.

## Deviations from Plan

None - plan executado exatamente como escrito.

## Verificação

- `npm run build` — verde.
- `npx vitest run` — verde (28 arquivos, 330 testes).

## Commits

- `af493ae` feat(261207-sb1): getWeeklySpending conta só categorias tipo=VARIAVEL
- `bc300e1` test(261207-sb1): getWeeklySpending filtra tipo=VARIAVEL no where
- `e67b347` docs(261207-sb1): registra regra do gráfico semanal (só gasto variável)

## Self-Check: PASSED

- src/app/(authed)/visao-geral/_lib/service.ts — FOUND (filtro tipo=VARIAVEL presente)
- src/app/(authed)/visao-geral/_lib/service.test.ts — FOUND (novo teste presente)
- spec.md — FOUND (regra registrada)
- Commits af493ae / bc300e1 / e67b347 — FOUND no git log
