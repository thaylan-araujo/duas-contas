---
phase: 36-metas-reserva
plan: 01
subsystem: metas-reserva
status: complete
tags: [metas, reserva, server-actions, prisma, zod, idor, tdd]
requires:
  - "prisma: Goal.savedCents, Goal.icon, GoalMovement, enum GoalMovementTipo (migração a6ad730)"
  - "src/app/(authed)/contas-fixas/_lib/service.ts: computeGoalMonthly, prisma, guard {id,userId}"
  - "src/app/(authed)/contas-fixas/_lib/actions.ts: getUserId(), ActionResult, GENERIC_ERROR"
provides:
  - "goalMovementSchema + GoalMovementFormData (schema.ts)"
  - "aportarMeta, retirarMeta, getGoalMovements (service.ts, Prisma, ownership-guarded)"
  - "computeReservaTotal, podeRetirar (service.ts, puras, testadas)"
  - "aportarMetaAction, retirarMetaAction (actions.ts, Server Actions)"
affects:
  - "36-02 (UI de /metas: card reserva total, botões Aportar/Retirar, histórico)"
tech-stack:
  added: []
  patterns:
    - "prisma.$transaction([...]) para movimento + saldo atômicos (nunca um sem o outro)"
    - "savedCents via { increment } / { decrement } (sem ler-e-escrever)"
    - "podeRetirar como guard de domínio antes do $transaction (saldo nunca negativa)"
    - "userId sempre da sessão (getUserId); guard de posse findFirst({id,userId})"
    - "date 'yyyy-MM-dd' → Date via date-fns parse (sem drift de fuso)"
key-files:
  created: []
  modified:
    - "src/app/(authed)/contas-fixas/_lib/schema.ts"
    - "src/app/(authed)/contas-fixas/_lib/service.ts"
    - "src/app/(authed)/contas-fixas/_lib/actions.ts"
    - "src/app/(authed)/contas-fixas/_lib/service.test.ts"
decisions:
  - "note vazia ('') é normalizada para null no service (coluna nullable)"
  - "revalidatePath('/metas') + '/visao-geral' direto nas actions de meta (não o revalidate() de contas-fixas, que cobre /contas-fixas e /planejamento)"
  - "tipo (APORTE/RETIRADA) NÃO entra no goalMovementSchema — é fixado pela action, nunca pelo input do cliente"
metrics:
  duration_sec: 204
  tasks: 3
  files_changed: 4
  completed: 2026-12-09
---

# Phase 36 Plan 01: Metas & Reserva — camada de dados/actions Summary

Server Actions `aportarMetaAction`/`retirarMetaAction` gravam GoalMovement + atualizam `Goal.savedCents` atomicamente (`prisma.$transaction`), escopadas por `userId` da sessão; retirada acima do saldo é bloqueada com erro pt-BR e os helpers puros `computeReservaTotal`/`podeRetirar` ficam testados sem Prisma.

## What Was Built

- **Task 1 (TDD):** `computeReservaTotal(goals[])` → `{ guardadoCents, metaCents, pct }` (Σ simples, `Math.min(100, Math.round(...))`, guarda `metaCents === 0 → pct 0`) e `podeRetirar(amountCents, savedCents)` → `amountCents > 0 && amountCents <= savedCents`. 8 testes vitest (node, sem Prisma): lista vazia, meta zero, pct > 100 clampado, valor igual/acima/abaixo/não-positivo.
- **Task 2:** `goalMovementSchema` (zod: `goalId`, `amountCents` int positivo, `date` `yyyy-MM-dd`, `note?`) + `GoalMovementFormData`. Service: `getGoalMovements(goalId, userId)` (ordenado `date desc, createdAt desc`), `aportarMeta`/`retirarMeta` — cada um confirma posse por `{id, userId}`, cria o `GoalMovement` e faz `goal.update({ savedCents: { increment|decrement } })` dentro de um único `prisma.$transaction`. `retirarMeta` valida `podeRetirar` antes → lança `'Valor maior que o saldo da meta.'`. `date` convertida com `date-fns parse('yyyy-MM-dd')`.
- **Task 3:** `aportarMetaAction`/`retirarMetaAction` — `safeParse`, `userId` da sessão via `getUserId()`, `revalidatePath('/metas')` + `revalidatePath('/visao-geral')`. `retirarMetaAction` faz passthrough de `'Valor maior que o saldo da meta.'` e `'Meta não encontrada.'`; demais erros → `GENERIC_ERROR`.

## How to Test

- `npm run build` (sem turbopack) → verde.
- `npx vitest run` → 504/504 verdes (inclui os 8 novos de `computeReservaTotal`/`podeRetirar`).
- Esta fatia é só dados/actions — sem UI ainda. A verificação visual vem na 36-02.

## Must-Haves Verification

- aportarMeta cria APORTE + `increment savedCents` em um `$transaction` — sim.
- retirarMeta cria RETIRADA + `decrement savedCents` em um `$transaction` — sim.
- Retirada > saldo rejeitada com erro pt-BR, saldo nunca negativa (`podeRetirar` antes do `$transaction`) — sim.
- Toda action/query escopada por `userId` da sessão; meta de outro usuário → `'Meta não encontrada.'` (guard `findFirst({id,userId})`) — sim.
- Aportes/retiradas NÃO criam `Transaction` (grep `.transaction.create` em service → none) — sim.
- computeReservaTotal (Σ + % geral, 0 sem meta) e podeRetirar (positivo e ≤ saldo) — sim, testados.

## Deviations from Plan

None - plano executado exatamente como escrito. (Detalhe de implementação: `note` vazia normalizada para `null`, dentro do comportamento esperado da coluna nullable.)

## Threat Mitigations

- **T-36-01 (IDOR):** `userId` sempre de `getUserId()`; service confirma posse com `findFirst({ where: { id: goalId, userId } })`.
- **T-36-02 (Tampering saldo):** `podeRetirar` valida `> 0` e `≤ savedCents` antes do `$transaction`; saldo nunca negativa.
- **T-36-03 (Atomicidade):** movimento + update de `savedCents` numa única `prisma.$transaction`.

## Self-Check: PASSED

- Arquivos modificados presentes: schema.ts, service.ts, actions.ts, service.test.ts.
- Commits: cdcbf00 (Task 1), 74daaeb (Task 2), 805ac6a (Task 3) — verificados em git log.
- Build verde; vitest 504/504.
