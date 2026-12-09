---
phase: 36-metas-reserva
plan: 03
subsystem: metas-reserva
tags: [metas, historico, server-action, idor, pt-br]
requires:
  - getGoalMovements (36-01, service.ts)
  - MovimentoMetaDialog (36-02)
  - formatBRL (src/lib/format.ts)
provides:
  - listarMovimentosMetaAction (actions.ts)
  - HistoricoMeta (HistoricoMeta.tsx)
affects:
  - MovimentoMetaDialog.tsx (seção Histórico montada)
tech-stack:
  added: []
  patterns:
    - "Server Action de leitura escopada por userId (wrapper fino sobre service)"
    - "Date @db.Date -> string ISO 'yyyy-MM-dd' na fronteira server->client"
key-files:
  created:
    - src/app/(authed)/contas-fixas/_components/HistoricoMeta.tsx
  modified:
    - src/app/(authed)/contas-fixas/_lib/actions.ts
    - src/app/(authed)/contas-fixas/_components/MovimentoMetaDialog.tsx
decisions:
  - "Histórico montado DENTRO do MovimentoMetaDialog (local à discrição do UI-SPEC §4), reaproveitando o contexto da meta já aberta"
  - "Carrega ao abrir via useEffect([goalId]); reflete novos movimentos ao reabrir — sem realtime (aceitável pelo plano)"
  - "date serializada com toISOString().slice(0,10) — seguro porque @db.Date não tem componente de hora"
metrics:
  duration_min: 2
  completed: 2026-12-09
  tasks: 2
  files: 3
status: complete
requirements: [META-01]
---

# Phase 36 Plan 03: Histórico de movimentos Summary

Histórico de aportes/retiradas por meta: lista serializável (tipo/valor/data/nota, recente→antigo) alimentada por `getGoalMovements` via `listarMovimentosMetaAction` escopada por userId, renderizada pelo novo `HistoricoMeta` dentro do `MovimentoMetaDialog`.

## O que foi feito

### Task 1 — listarMovimentosMetaAction (wrapper escopado por userId)
- Adicionada `listarMovimentosMetaAction(goalId)` em `actions.ts` ('use server').
- Lê `userId` da sessão via `getUserId()`, chama `getGoalMovements(goalId, userId)` (que já valida posse por `{id, userId}`).
- Retorna `{ success: true, movimentos }` com movimentos serializáveis `{ id, tipo, amountCents, date, note }`, onde `date` (Date `@db.Date` do Prisma) vira string ISO `'yyyy-MM-dd'` via `toISOString().slice(0,10)`.
- Erro de posse `'Meta não encontrada.'` → `{ success: false, error: 'Meta não encontrada.' }`; demais erros → `GENERIC_ERROR`.
- Tipo de retorno explícito (`MovimentoMetaView` exportado + union `ListarMovimentosResult`).
- Commit: `1e7db54`

### Task 2 — HistoricoMeta + montagem no dialog
- Novo `HistoricoMeta.tsx` ('use client'), prop `{ goalId }`.
- `useEffect([goalId])` dispara `listarMovimentosMetaAction` dentro de `startTransition` (estado de loading).
- Cada item: rótulo "Aporte" (verde/`text-positive`) ou "Retirada" (vermelho/`text-destructive`), valor com sinal via `formatBRL(amountCents)`, data em dd/mm/aaaa (parse `'yyyy-MM-dd'` → `Date` → `format` date-fns ptBR), nota opcional em `text-text-secondary`.
- Ordem recente→antigo preservada (vem do service).
- Estado vazio pt-BR: "Nenhum movimento ainda."; loading: "Carregando…"; erro inline com `role="alert"`.
- Montado em `MovimentoMetaDialog` numa `<section>` "Histórico" abaixo do formulário; `DialogContent` tornado rolável (`max-h-[90vh] overflow-y-auto`).
- Commit: `6350689`

## Deviations from Plan

None - plan executed exactly as written.

## Verificação

- `npm run build` (sem turbopack): verde (exit 0).
- `npx vitest run`: 42 arquivos, 504 testes, todos verdes.
- grep: `listarMovimentosMetaAction` em actions.ts (1 definição) chamando `getGoalMovements`; `HistoricoMeta` importado e montado no `MovimentoMetaDialog`; `HistoricoMeta` consome `listarMovimentosMetaAction`.

## Known Stubs

Nenhum.

## Checkpoint visual — o que conferir

- Abrir `/metas`, clicar em "Aportar" ou "Retirar" numa meta → o dialog agora mostra uma seção "Histórico" abaixo do formulário.
- Meta sem movimentos: deve aparecer "Nenhum movimento ainda.".
- Após registrar um aporte/retirada e reabrir o dialog: o novo movimento aparece no topo (recente→antigo), com "Aporte" em verde / "Retirada" em vermelho, valor em R$ 1.234,56 (com sinal +/−), data em dd/mm/aaaa e a nota quando houver.
- Dialog deve rolar se o histórico for longo (sem cortar o rodapé de botões).

## Self-Check: PASSED
