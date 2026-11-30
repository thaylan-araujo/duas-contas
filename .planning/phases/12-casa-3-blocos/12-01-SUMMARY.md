---
phase: 12-casa-3-blocos
plan: 01
subsystem: casa-visao-geral
status: complete
tags: [schema-migration, pure-function, prisma-reader, category-crud, tdd]
requires:
  - "Category.tipo (enum CategoriaTipo) aplicado no schema + migração aditiva (commit 8bc8f49, orquestrador)"
provides:
  - "partition3Blocos — função pura de split exato Contas vs Variável por category.tipo"
  - "getVariavelCategorySpending — leitor dedicado Σ PAGO tipo=VARIAVEL (Casa)"
  - "getContaCategorySpending — Σ PAGO tipo=CONTA (Casa) p/ contasPagoCents"
  - "CRUD de categoria carregando tipo (schema/service/action)"
  - "seed grava tipo nas 5 categorias da Casa"
affects:
  - "12-02 (Visão Geral em 3 blocos) consome partition3Blocos + os dois leitores"
  - "12-03 (aba Limites) usa o tipo reclassificável no CRUD"
tech-stack:
  added: []
  patterns:
    - "Função pura (sem Prisma) assertada contra computeComprometido — identidade por construção"
    - "Leitor Prisma dedicado em vez de filtrar leitor existente (preserva superfície da Fase 11)"
    - "z.input vs z.infer para manter campo com .default() opcional ao caller da Server Action"
key-files:
  created:
    - "src/app/(authed)/visao-geral/_lib/partition-3blocos.test.ts"
  modified:
    - "prisma/seed.ts"
    - "src/app/(authed)/visao-geral/_lib/contas-fixas-bloco.ts"
    - "src/app/(authed)/visao-geral/_lib/service.ts"
    - "src/app/(authed)/visao-geral/_lib/service.test.ts"
    - "src/app/(authed)/lancamentos/_lib/schema.ts"
    - "src/app/(authed)/lancamentos/_lib/service.ts"
    - "src/app/(authed)/lancamentos/_lib/actions.ts"
    - "src/app/(authed)/lancamentos/_components/TransactionSheet.tsx"
decisions:
  - "partition3Blocos: fixedAccountId fora da matemática do chip (split 100% por tipo) — garante contasCents + variavelCents = computeComprometido sem dupla contagem"
  - "updateCategoryService: guard isDefault passa a valer só sobre renomeação; reclassificar o tipo de uma categoria padrão é permitido"
  - "Action usa CategoryCreateInput (z.input) para que o tipo com .default() seja opcional ao caller"
metrics:
  duration: ~12min
  completed: 2026-11-30
  tasks_completed: 2
  files_touched: 9
---

# Phase 12 Plan 01: Núcleo (migração-primeiro) — Category.tipo + partição 3 blocos — Summary

Split exato Contas vs Variável por `category.tipo` via função pura `partition3Blocos` (fixedAccountId fora da matemática → total idêntico à Fase 10), leitor dedicado `getVariavelCategorySpending` sem tocar `getCasaCategorySpending`, e `tipo` plumado no CRUD de categoria — sobre a migração aditiva já aplicada pelo orquestrador.

## What Was Built

**Task 1 (checkpoint de backup) e a migração do schema (parte da Task 2) foram feitas pelo orquestrador** antes desta execução: migração aditiva `20261130092449_add_category_tipo` (enum `CategoriaTipo` + `Category.tipo @default(VARIAVEL)` + backfill de 'Contas fixas'/'Cartão'/'Parcelas' → CONTA), Prisma Client regenerado, commit `8bc8f49`. Esta execução **não rodou nenhuma migração, não editou `prisma/schema.prisma` e não tocou o banco**.

Escopo entregue aqui:

- **Seed consistente (remanescente da Task 2):** `prisma/seed.ts` passa a semear as 5 categorias da Casa como `{ name, tipo }` com os MESMOS nomes do backfill ('Contas fixas' → CONTA; as demais → VARIAVEL), gravando `tipo` explícito no `create`. Idempotência findFirst+create preservada. Um seed novo nasce classificado sem depender do default.
- **partition3Blocos (função pura, Task 3):** adicionada a `contas-fixas-bloco.ts` ao lado de `computeChipsContasFixas`. Split EXATO por tipo: `contasCents = contasPagoCents + Σ em-aberto` (mesma regra de `computeComprometido`), `variavelCents = variavelPagoCents`. `fixedAccountId` NÃO entra na matemática; Metas fica fora. Identidade por construção: `contasCents + variavelCents === computeComprometido(totalSpentPago, emAberto)`.
- **Leitores dedicados:** `getVariavelCategorySpending` (groupBy Σ PAGO Casa tipo=VARIAVEL, mesmo shape de `getCategorySpending`) e `getContaCategorySpending` (aggregate Σ PAGO Casa tipo=CONTA → `contasPagoCents`). `getCasaCategorySpending` (Fase 11) e os leitores R-1 (`getTotalSpent`/`getWeeklySpending`/semanal) ficaram intactos (sem filtro de tipo).
- **CRUD de categoria carrega tipo:** `categoryCreateSchema` ganha `tipo: z.enum(['CONTA','VARIAVEL']).default('VARIAVEL')`; `categoryUpdateSchema` ganha `tipo` opcional. `createCategoryService` grava `tipo ?? 'VARIAVEL'`; `updateCategoryService` aceita/grava `tipo` opcional, com o guard isDefault reduzido à renomeação. `updateCategoryAction` repassa `tipo`.

## Tests

TDD seguido na Task 3: RED (`test(12-01)` commit d26281f — 5 testes falhando, função inexistente) → GREEN (`feat(12-01)` commit 2d9bf74).

- `partition-3blocos.test.ts` (5 testes): caso crítico BLOCKER 1 (PAGO com fixedAccountId em categoria VARIAVEL conta em `variavelCents`), em-aberto "a definir" vs valor certo, estimativa null → 0, teto ROADMAP-P12-C5, cenário vazio — todos assertam contra `computeComprometido`, nunca contra número à mão.
- `service.test.ts`: +4 testes para `getVariavelCategorySpending` (where com `category: { is: { tipo: 'VARIAVEL' } }` + shape ordenado) e `getContaCategorySpending` (where tipo=CONTA + agregado).
- Suite completa: **250/250 testes passando** (`npx vitest run`).
- `npx tsc --noEmit`: limpo. `npm run build`: limpo.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] tsc quebrado pela coluna Category.tipo agora obrigatória no client gerado**
- **Found during:** Task 3 (primeiro `tsc --noEmit` após a migração do orquestrador)
- **Issue:** O client Prisma regenerado (commit 8bc8f49) tornou `tipo` obrigatório no tipo `Category`. Dois pontos construíam objetos `Category` otimistas / argumentos de `createCategoryAction` sem `tipo`, quebrando o typecheck: `TransactionSheet.tsx:250` e `EmpresaCategoriesSection.tsx:107` (via o input type do schema).
- **Fix:** `TransactionSheet` passa `tipo: 'VARIAVEL'` no objeto otimista; `createCategoryAction` passou a aceitar `CategoryCreateInput` (`z.input`, com `tipo` opcional por causa do `.default()`), de modo que callers que não enviam `tipo` seguem válidos e o parse aplica o default. `EmpresaCategoriesSection` deixou de precisar de mudança (o input type tornou `tipo` opcional).
- **Files modified:** `TransactionSheet.tsx`, `lancamentos/_lib/schema.ts` (novo `CategoryCreateInput`), `lancamentos/_lib/actions.ts`
- **Commit:** 2d9bf74

Nenhuma outra desvio. `getCasaCategorySpending` e os leitores R-1 não foram tocados; `montarLinhasContasFixas`/`computeChipsContasFixas` intactos.

## Schema / DB Confirmation

- **Schema (`prisma/schema.prisma`) NÃO foi editado** por esta execução; nenhuma migração rodou; o banco não foi tocado. A migração e o `prisma generate` são do orquestrador (8bc8f49).
- **Partição com total idêntico:** por construção e por teste, `contasCents + variavelCents === computeComprometido(totalSpentPago, emAberto)` — o total "posso gastar" é idêntico ao da Fase 10 (só reparticiona os chips).

## Commits

- a465e22 — feat(12-01): seed grava Category.tipo nas categorias da Casa
- d26281f — test(12-01): add failing tests for partition3Blocos (RED)
- 2d9bf74 — feat(12-01): partition3Blocos + leitor VARIAVEL dedicado + tipo no CRUD (GREEN)
- (8bc8f49 — migração aditiva Category.tipo + backfill — **aplicada pelo orquestrador**, fora do escopo desta execução)

## Self-Check: PASSED

- partition-3blocos.test.ts: FOUND
- Commits a465e22, d26281f, 2d9bf74: FOUND
- getVariavelCategorySpending em service.ts: FOUND
- tsc limpo + build limpo + 250/250 testes: confirmado
