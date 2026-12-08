---
phase: 19-sele-o-em-massa-drawer-de-detalhes
plan: 01
subsystem: lancamentos
tags: [selecao-em-massa, lote, idor, tdd, server-actions]
requires:
  - "src/app/(authed)/lancamentos/_lib/service.ts (services existentes)"
  - "src/app/(authed)/lancamentos/_lib/actions.ts (getUserId da sessão)"
  - "@/lib/prisma"
provides:
  - "somaSelecionados (pura) + toggleSelecionado/selecionarTodos"
  - "marcarPagoLoteService / recategorizarLoteService / excluirLoteService"
  - "marcarPagoLoteAction / recategorizarLoteAction / excluirLoteAction"
affects:
  - "/lancamentos (revalidação)"
  - "/visao-geral (revalidação)"
tech-stack:
  added: []
  patterns:
    - "função pura testável (sem React/Prisma) igual lista-visual.ts"
    - "service de lote escopado por userId em todo where (IDOR)"
    - "action fina: valida input → userId da sessão → service → revalidatePath"
key-files:
  created:
    - "src/app/(authed)/lancamentos/_lib/selecao.ts"
    - "src/app/(authed)/lancamentos/_lib/selecao.test.ts"
    - "src/app/(authed)/lancamentos/_lib/service-lote.test.ts"
  modified:
    - "src/app/(authed)/lancamentos/_lib/service.ts"
    - "src/app/(authed)/lancamentos/_lib/actions.ts"
decisions:
  - "Edge 'a definir' (marcarPago): fixa isVariableAmount EM_ABERTO é EXCLUÍDA do lote (nunca PAGO com valor 0)"
  - "Edge par de pró-labore (excluir): pairId != null é PULADO (nunca meio-apaga o par) — caminho seguro"
  - "somaSelecionados reusa a regra de sinal de calcularTotais (sinal local, módulos desacoplados)"
metrics:
  duration: "~4 min"
  completed: "2026-12-08"
  tasks: 3
  files: 5
status: complete
---

# Phase 19 Plan 01: Seleção em massa — fundação pura + servidor Summary

Soma pura dos selecionados (`somaSelecionados`, ENTRADA soma / SAIDA subtrai) e três Server Actions de lote (`marcarPago`/`recategorizar`/`excluir`) escopadas por `userId` (IDOR), revalidando `/lancamentos` e `/visao-geral` — sem UI. USO-04.

## O que foi construído

### Task 1 — `selecao.ts` (pura, TDD RED→GREEN)
- `somaSelecionados(lista, selecionados)`: aceita `Set<string>` ou array; soma só os selecionados com sinal por tipo (ENTRADA +, SAIDA −). Vazio → 0; ids inexistentes ignorados.
- `toggleSelecionado(set, id)` e `selecionarTodos(idsVisiveis, setAtual)`: imutáveis (novo Set).
- 14 testes em `selecao.test.ts`.

### Task 2 — services de lote em `service.ts` (TDD RED→GREEN)
- `marcarPagoLoteService(ids, userId)`: `findMany` escopado → filtra elegíveis (EM_ABERTO e NÃO "a definir") → `updateMany status=PAGO` só sobre eles. Devolve `{ marcadas, puladas }`.
- `recategorizarLoteService(ids, categoryId, userId)`: valida categoria do usuário (`findFirst {id, userId}`) antes; `updateMany categoryId`. Devolve `{ recategorizadas }`.
- `excluirLoteService(ids, userId)`: lê `{id, pairId}` do usuário; `deleteMany` só avulsos (pairId null); pareados pulados. Devolve `{ excluidas, puladas }`.
- Todos: `ids` vazio retorna cedo (zeros, sem tocar o banco); todo where inclui `userId`.
- 13 testes em `service-lote.test.ts`.

### Task 3 — actions finas em `actions.ts`
- `marcarPagoLoteAction(ids)` / `recategorizarLoteAction(ids, categoryId)` / `excluirLoteAction(ids)`.
- Validam input não vazio; `userId` sempre da sessão (`getUserId`); reusam os services; revalidam `/lancamentos` + `/visao-geral`. `recategorizar` trata `'Categoria não encontrada.'`; catch genérico pt-BR nas demais.

## Deviations from Plan

None — plano executado exatamente como escrito.

## Threat mitigations aplicadas
- **T-19-01 (IDOR):** grep confirma `userId` em todo where de `findMany`/`updateMany`/`deleteMany` dos novos services.
- **T-19-02 ("a definir"):** fixa `isVariableAmount` EM_ABERTO excluída do marcar-pago (nunca PAGO com valor 0).
- **T-19-03 (par pró-labore):** `pairId != null` pulado no excluir (par nunca meio-apagado).
- **T-19-04 (categoria):** `categoryId` validado como do usuário antes do `updateMany`.

## Verification
- `npx vitest run` → **389 testes passam** (33 arquivos), sem regressão; selecao.test.ts (14) + service-lote.test.ts (13) verdes.
- `npm run build` → **Compiled successfully** (único warning é `clearErrors` não usado em outro arquivo, pré-existente, fora de escopo).

## Known Stubs
Nenhum. Esta fatia é fundação pura + servidor; a UI (barra de lote / drawer) é das Fatias 2 e 3.

## Self-Check: PASSED
- FOUND: src/app/(authed)/lancamentos/_lib/selecao.ts
- FOUND: src/app/(authed)/lancamentos/_lib/selecao.test.ts
- FOUND: src/app/(authed)/lancamentos/_lib/service-lote.test.ts
- FOUND commit 236a09b (Task 1), 4205a38 (Task 2), 12929ff (Task 3)
