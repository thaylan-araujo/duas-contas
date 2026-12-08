---
quick_id: 261208-8bg
type: quick
status: complete
subsystem: lancamentos / shell (authed)
tags: [fab, lancamento-rapido, layout, casa]
key-files:
  modified:
    - src/app/(authed)/layout.tsx
    - src/app/(authed)/lancamentos/page.tsx
decisions:
  - FAB montado no (authed)/layout.tsx para ficar global em todas as telas autenticadas
  - Casa-only mantido via filtro empresaId === null sobre getCategories
  - Import cross-feature do QuickAddFab/loader aceito (sem mover componente)
metrics:
  tasks: 2
  files: 2
  completed: 2026-12-08
---

# Quick 261208-8bg: FAB de lançamento rápido global no shell — Summary

FAB de lançamento rápido agora é GLOBAL: montado no shell `(authed)/layout.tsx` (Server Component async) e removido de `/lancamentos`, aparecendo em todas as telas autenticadas sem duplicar.

## O que foi feito

### Task 1 — Montar QuickAddFab no layout (shell)
- `AuthedLayout` virou **Server Component async**.
- Obtém o usuário via `createSupabaseServerClient().auth.getUser()` e usa `user!.id` (middleware garante presença).
- Carrega em paralelo (`Promise.all`): **categorias da Casa** (`getCategories(userId)` filtrado por `empresaId === null`) e **histórico** (`getHistoricoCategoriasCasa(userId)`), importados de `./lancamentos/_lib/loader`.
- Renderiza `<QuickAddFab categories={categoriasCasa} historico={historicoCasa} />` fora do `<main>` (irmão do `Sidebar`/`BottomNav`), para flutuar sobre tudo. O próprio `QuickAddFab` posiciona acima do `BottomNav` no mobile (`bottom-20` / `lg:bottom-6`).
- Header-cartão (Fase 15), `Sidebar`, `BottomNav` e `max-w-6xl` do conteúdo intactos.

### Task 2 — Remover montagem duplicada em /lancamentos
- Removido `import { QuickAddFab }` e o `<QuickAddFab ... />` de `/lancamentos/page.tsx`.
- `getHistoricoCategoriasCasa`/`historicoCasa` só serviam ao FAB → removidos do import e do `Promise.all` da página (não carrega mais à toa).
- `categories` preservado (usado por `NewTransactionButton`/`ManageCategoriesButton`); lista, filtros e abas (Lançamentos/Contas fixas/Limites) intactos. Cálculos/posso gastar não tocados.

## Desvios do plano

Nenhum — plano executado como escrito. (Para o "Casa-only" das categorias, o plano já previa a opção de filtrar `empresaId === null` sobre `getCategories`; foi a adotada, confirmada pelo campo `empresaId String? // null = Casa` no schema.)

## Verificação

- `npx vitest run`: **362 passed (31 arquivos)**.
- `npm run build`: **passou** — 18 páginas geradas; rotas autenticadas compiladas com o FAB global.
- `grep`: `QuickAddFab` + `getHistoricoCategoriasCasa` presentes em `layout.tsx`; `QuickAddFab` ausente em `lancamentos/page.tsx`.

### Como confirmar manualmente
1. `npm run dev` e faça login.
2. Visite Visão Geral, Metas, Lançamentos, Calendário, Relatório — o botão flutuante "+" (canto inferior direito) aparece em todas.
3. Em Lançamentos: só UM FAB (sem duplicar). No mobile o FAB fica acima da barra inferior.

## Commits

- `4639b3a` — feat(261208-8bg): FAB de lançamento rápido global no shell (authed)

## Self-Check: PASSED
- src/app/(authed)/layout.tsx — FOUND
- src/app/(authed)/lancamentos/page.tsx — FOUND
- commit 4639b3a — FOUND
