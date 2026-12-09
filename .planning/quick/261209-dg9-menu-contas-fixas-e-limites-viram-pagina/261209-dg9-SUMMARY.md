---
quick_id: 261209-dg9
type: quick
status: complete
subsystem: navigation
tags: [navigation, casa, sidebar, routing, ui]
key-files:
  created:
    - src/app/(authed)/limites/page.tsx
  modified:
    - src/app/(authed)/contas-fixas/page.tsx
    - src/app/(authed)/lancamentos/page.tsx
    - src/app/(authed)/_components/Sidebar.tsx
    - src/app/(authed)/visao-geral/page.tsx
metrics:
  tasks: 4
  files_changed: 5
  completed: 2026-12-09
---

# Quick 261209-dg9: Menu — Contas fixas e Limites viram páginas próprias — Summary

Reorganização só de navegação/apresentação: **Contas fixas** e **Limites** deixaram de ser abas dentro do hub Lançamentos e viraram **páginas próprias** no menu lateral (grupo CASA, junto de Metas). Lançamentos ficou só com a lista. Os componentes `ContasFixasTabContent` e `TetosTabContent` foram **reaproveitados** como corpo das novas páginas — zero mudança de lógica/cálculo/dado/schema. Casa-only.

## O que foi feito

- **Task 1 — Páginas próprias.** `/contas-fixas` deixou de redirecionar e virou Server Component real (título "Contas fixas" + `MonthSelector` à direita + `ContasFixasTabContent`). `/limites` criada com a mesma estrutura (título "Limites" + `MonthSelector` + `TetosTabContent`). Ambas Casa-only (empresaId null), `searchParams: Promise<{ month?: string }>` (Next 15) com `await`, cabeçalho `flex items-center justify-between flex-wrap gap-3` igual à Visão Geral.
- **Task 2 — Lançamentos só com a lista.** Removidos os imports/usos de `LancamentosTabs`, `ContasFixasTabContent`, `TetosTabContent` e o tratamento de `aba`/`abaAtiva`. A página renderiza direto a `TransactionList`. `AtalhosLancamento` e o `<h1>Lançamentos</h1>` mantidos; carregamento de transactions/categories/tags intacto.
- **Task 3 — Menu lateral.** Dois itens novos no grupo CASA, antes de Metas: **Contas fixas** (`/contas-fixas`, ícone `Receipt`) e **Limites** (`/limites`, ícone `Gauge`). Metas mantém `Target`. Ordem final: Contas fixas · Limites · Metas.
- **Task 4 — Deep-links da Visão Geral.** `editarContasFixasHref` → `/contas-fixas`, `definirLimitesHref` → `/limites`, preservando o mês via `?month=`. `contextSuffix` passou a começar com `?` (antes `&`, porque era anexado após `?aba=`); `verMetasHref` ajustado para o novo formato. Sem `?aba=`.

## Verificação

- `npm run build` (sem turbopack): **verde**. `/contas-fixas` (ƒ dynamic, 3.91 kB) e `/limites` (ƒ dynamic, 6.66 kB) aparecem como rotas renderizadas no servidor.
- `npx vitest run`: **verde** — 43 arquivos, 510 testes, 0 falhas.
- Verify de cada task (grep do plano): Task 1 OK, Task 2 OK, Task 3 OK, Task 4 OK.

## Deviations from Plan

None - plano executado exatamente como escrito. Ajuste cosmético: o comentário de topo de `lancamentos/page.tsx` foi reescrito para não citar os nomes das abas removidas (evita dead strings e faz o verify do plano passar literalmente).

## Decisions Made

- `contextSuffix` reescrito para iniciar com `?` em vez de `&`, já que os deep-links agora começam em rotas sem query (`/contas-fixas`, `/limites`, `/metas`) — mesma técnica de preservação de mês, sintaxe ajustada.

## Known Stubs

None.

## Self-Check: PASSED

- src/app/(authed)/limites/page.tsx — FOUND
- src/app/(authed)/contas-fixas/page.tsx (sem redirect, com ContasFixasTabContent) — FOUND
- Commit b5217ed — FOUND
