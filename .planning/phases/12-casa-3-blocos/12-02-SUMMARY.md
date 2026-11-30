---
phase: 12-casa-3-blocos
plan: 02
subsystem: casa-visao-geral
status: complete
tags: [ui-reorg, server-component, read-only, dashboard, reuse]
requires:
  - "partition3Blocos + getVariavelCategorySpending + getContaCategorySpending (12-01)"
provides:
  - "Visão Geral da Casa reorganizada em 3 blocos (📄 Contas · 🛒 Variável · 🎯 Metas)"
  - "Chips do hero derivados de partition3Blocos (split exato por tipo; total inalterado)"
  - "MetasBloco — bloco Metas read-only (reusa a barra de progresso de GoalCard)"
  - "WeeklyBarChart removido da Visão Geral (≤1 gráfico)"
  - "Deep-link de limites renomeado para ?aba=limites (contrato p/ 12-03)"
affects:
  - "12-03 (aba Limites) herda o contrato de deep-link ?aba=limites já em uso"
tech-stack:
  added: []
  patterns:
    - "Loader deriva chips via função pura (partition3Blocos) sem tocar comprometido/possoGastar"
    - "Leitor dedicado VARIAVEL como fonte do bloco (preserva a superfície de acompanhamento da Fase 11)"
    - "Componente read-only reaproveita o PADRÃO visual de GoalCard sem importar as ações de edição"
key-files:
  created:
    - "src/app/(authed)/visao-geral/_components/MetasBloco.tsx"
  modified:
    - "src/app/(authed)/visao-geral/_lib/loader.ts"
    - "src/app/(authed)/visao-geral/page.tsx"
decisions:
  - "Variável vem de variavelCategorias (getVariavelCategorySpending + tetos), NÃO de acompanhamento.categorias — a superfície da Fase 11 continua listando todas as categorias"
  - "jaPagoCents do hero = contasPagoCents + variavelPagoCents (total PAGO) — preserva o contrato da prop sem recalcular total"
  - "Mantida a quebra semanal GastoSemanalAuto (bloco Variável) e removido o WeeklyBarChart duplicado — ≤1 gráfico (CategorySpendingBars)"
metrics:
  duration: ~18min
  completed: 2026-11-30
  tasks_completed: 3
  files_touched: 3
---

# Phase 12 Plan 02: Visão Geral da Casa em 3 blocos — Summary

Reorganização só-leitura da Visão Geral da Casa nos 3 blocos do mockup aprovado (📄 Contas · 🛒 Variável · 🎯 Metas), com os chips do hero derivados do split exato por `category.tipo` (`partition3Blocos`, 12-01) — total "posso gastar" idêntico à Fase 10 — e a duplicação "gastos por semana" eliminada (removido `WeeklyBarChart`, mantido só o `CategorySpendingBars` + a quebra semanal do bloco Variável).

## What Was Built

**Task 1 — Hero via partition3Blocos no loader (commit db41af0).** `loadDashboardData` passou a derivar os chips do hero, no ramo Casa, a partir da função pura `partition3Blocos` em vez de `computeChipsContasFixas`. As DUAS origens dedicadas de 12-01 entraram no `Promise.all` da Casa: `getContaCategorySpending` (Σ PAGO tipo=CONTA → `contasPagoCents`) e `getVariavelCategorySpending` (FONTE ÚNICA do número Variável → `variavelPagoCents`). O em-aberto segue de `getEmAbertoCasa` (o MESMO leitor que `computeComprometido` consome), passado a `partition3Blocos`. `comprometidoCents`/`possoGastarCents` permanecem via `computeComprometido`/`computePossoGastar` — **o total não mudou**. `jaPagoCents` (chip "Já pago") = `contasPagoCents + variavelPagoCents`. O loader também expõe `variavelCategorias` (só tipo=VARIAVEL, com status vs. teto via `getCategoryBudgets` + `computeCategoriaStatus` — mesmo molde de `loadAcompanhamentoData`, mas alimentado pelo leitor dedicado, não por `getCasaCategorySpending`). Ramo empresa inalterado.

**Task 2 — Bloco Metas read-only (commit 70632b9).** Novo Server Component `MetasBloco.tsx` (único NET-NEW real): recebe as metas (`id/name/targetCents/savedCents/deadline`) e renderiza, por meta, nome + barra de progresso (verde `bg-casa`, concluída `bg-positive`) + "guardado / alvo", copiando o PADRÃO da barra de `GoalCard` **sem** os botões editar/excluir. Cabeçalho "🎯 Metas", link "Ver metas →" para `/metas` (com contexto preservado), estado vazio discreto, valores via `formatBRL`. Não importa nem renderiza `GoalCard` (que traz ações).

**Task 3 — Página em 3 blocos + remoção do semanal duplicado (commit c371ad7).** JSX da Casa reordenado para `Hero → 📄 Contas → 🛒 Variável → 🎯 Metas → 1 gráfico`:
- 📄 Contas: `ContasFixasBloco` readOnly + link "Gerir contas →" (`?aba=contas-fixas`, inalterado). Sem barra de limite.
- 🛒 Variável: `CategoriaTetoList` readOnly alimentada por `variavelCategorias` (só VARIAVEL) + `GastoSemanalAuto` (quebra semanal com teto) + link "Definir limites →" **renomeado para `?aba=limites`** (contrato de deep-link para 12-03).
- 🎯 Metas: novo `MetasBloco` (goals via `loadContasFixasData`, mesmo padrão de `/metas`, adicionado ao `Promise.all` da Casa; empresa não carrega/renderiza).
- Gráfico: `CategorySpendingBars` como único gráfico; **import + render de `WeeklyBarChart` removidos** (e `weeklySpending` deixou de ser consumido na página).

## Tests

- Suite completa: **250/250 testes passando** (`npx vitest run`) — idêntico ao baseline de 12-01, sem regressão.
- `npx tsc --noEmit`: limpo. `npm run build`: limpo (exit 0; rota `/visao-geral` gerada).
- Esta fatia é reorganização de UI só-leitura reaproveitando componentes/leitores existentes e a função pura já testada em 12-01 (`partition-3blocos.test.ts` assevera a identidade `contas + variável === computeComprometido`), então não exigiu novos testes unitários.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] Destructuring do loader de goals na página**
- **Found during:** Task 3 (primeiro `tsc --noEmit`)
- **Issue:** `loadContasFixasData` retorna `{ fixedAccounts, annualExpenses, goals }`; ao destruturar o 4º elemento do `Promise.all` como `goals` o tipo capturado era o objeto inteiro, não a lista — `MetasBloco` recebia `{ goals: [...] }` em vez de `MetaBlocoItem[]`.
- **Fix:** destruturar `{ goals }` diretamente do elemento (`{ goals }` no lugar de `goals`).
- **Files modified:** `page.tsx`
- **Commit:** c371ad7

**2. [Rule 3 - Blocking] Comentários mencionando identificadores da verify-grep**
- **Found during:** Tasks 1 e 3 (verificações automáticas `grep -c … == 0`)
- **Issue:** Comentários explicativos citavam `getCasaCategorySpending` (loader) e `WeeklyBarChart` (page) pelo nome literal, fazendo os greps de contagem-zero da própria verificação do plano acusarem matches, embora os símbolos NÃO fossem usados como fonte/render.
- **Fix:** reformulados os comentários para descrever a intenção sem o identificador literal; o uso real continua removido.
- **Files modified:** `loader.ts`, `page.tsx`
- **Commits:** db41af0, c371ad7

Nenhum outro desvio.

## Confirmações exigidas

- **Total "posso gastar" inalterado:** `computeComprometido`/`computePossoGastar` e `comprometidoCents`/`possoGastarCents` não foram tocados; os chips mudam de molde via `partition3Blocos` (identidade `contas + variável === comprometido`, testada em 12-01). O total é idêntico à Fase 10.
- **Um único semanal:** `WeeklyBarChart` removido (import + render); `grep -c WeeklyBarChart src/app/(authed)/visao-geral/page.tsx == 0`. Resta só `GastoSemanalAuto` (quebra semanal do bloco Variável) + `CategorySpendingBars` (único gráfico de barras).
- **Planejamento/acompanhamento intacto:** `src/app/(authed)/planejamento/_lib/loader.ts` segue usando `getCasaCategorySpending` (2 referências, inalterado) e continua listando TODAS as categorias; o número Variável da Visão Geral vem exclusivamente de `getVariavelCategorySpending`.
- **Read-only (Fase 11):** nenhum botão/ação de edição introduzido; só links de navegação (`?aba=contas-fixas`, `?aba=limites`, `/metas`).
- **Sem mudanças de DB/schema/migração:** nenhuma alteração em `prisma/`; nenhuma migração rodada.

## Commits

- db41af0 — feat(12-02): chips do hero via partition3Blocos (split exato por tipo)
- 70632b9 — feat(12-02): bloco Metas read-only (reusa barra de progresso de GoalCard)
- c371ad7 — feat(12-02): Visão Geral em 3 blocos + remove gráfico semanal duplicado

## Self-Check: PASSED
