---
phase: 35-ux-lancamento
plan: 02
subsystem: lancamentos
tags: [ux, transaction-sheet, salvar-e-criar-outra, toast, tdd]
requires:
  - 35-01 (sonner/toast instalado e import disponível no TransactionSheet)
provides:
  - "helper puro valoresReinicioSheet (reinício parcial do TransactionSheet preservando type+date, zerando descrição/valor/categoria/tags/notes/dueDate; status default PAGO; empresaId injetável)"
  - "fluxo 'Salvar e criar outra' no modo criar do TransactionSheet (modal permanece aberto, reset parcial, foco na descrição, toast)"
affects:
  - src/app/(authed)/lancamentos/_components/TransactionSheet.tsx
tech-stack:
  added: []
  patterns:
    - "helper puro testável (node env, sem DOM) para invariante de reinício — espelha quick-add-reset.ts"
    - "ref de intenção (criarOutraRef) lido pelo onSubmit para bifurcar o ramo de criação sem re-render"
    - "react-hook-form setFocus dentro de requestAnimationFrame após reset"
key-files:
  created:
    - src/app/(authed)/lancamentos/_lib/sheet-reset.ts
    - src/app/(authed)/lancamentos/_lib/sheet-reset.test.ts
  modified:
    - src/app/(authed)/lancamentos/_components/TransactionSheet.tsx
decisions:
  - "Helper separado (valoresReinicioSheet) em vez de reusar valoresReinicioRapido — contrato difere: o Sheet tem tags (tagIds precisa zerar) e empresaId injetável; o QuickAdd não"
  - "Sinalizador de intenção via useRef (não useState) — lido no mesmo tick do submit, sem re-render e sem risco de stale closure"
  - "Foco na descrição via setFocus do RHF dentro de requestAnimationFrame — espera o DOM refletir o reset antes de focar"
metrics:
  duration: ~8min
  completed: 2026-12-08
  tasks: 2
  files: 3
status: complete
---

# Phase 35 Plan 02: "Salvar e criar outra" Summary

Botão secundário "Salvar e criar outra" no TransactionSheet (só modo criar) que reusa todo o salvar existente (zod/categoria inline/tags), mantém o modal aberto no sucesso, reinicia o form preservando tipo+data (helper puro testado, zerando inclusive categoria e tags), foca a descrição e dispara o toast "Lançamento adicionado". Implementa UXL-02.

## O que foi construído

### Task 1 — Helper puro de reinício (TDD)
`src/app/(authed)/lancamentos/_lib/sheet-reset.ts` exporta `valoresReinicioSheet({ date, type, empresaId? })`:
- preserva `date` e `type` do lançamento anterior;
- zera `description`, `amountCents`, `categoryId`, `notes`, `dueDate`;
- zera `tagIds: []` (invariante anti-regressão Organizze — tags nunca herdadas; diferença-chave vs o helper do QuickAdd, que não tem tags);
- `empresaId` injetável (default `null` = Casa), preservado como passado;
- `status` volta ao default `PAGO`.

Fluxo TDD: teste escrito primeiro e verificado FALHANDO (RED — módulo ausente), depois implementado (GREEN — 11 testes verdes). `sheet-reset.test.ts` cobre cada item do contrato, incluindo as duas invariantes (`categoryId=''` e `tagIds=[]`) e o empresaId injetável.

### Task 2 — Botão + handler no TransactionSheet (só modo criar)
- `criarOutraRef` (useRef) sinaliza a intenção; `handleSalvarECriarOutra()` seta o ref e dispara o MESMO `handleSubmit(onSubmit)`.
- No `onSubmit`, ramo de criação com `result.success`: se a intenção estiver marcada, NÃO chama `onClose()` nem `router.push(...?novo=)`; chama `reset(valoresReinicioSheet(...))`, limpa os estados locais de UI (inline categoria/tag), e foca a descrição via `setFocus('description')` dentro de `requestAnimationFrame`. Toast "Lançamento adicionado" disparado (como já era).
- Erro: comporta-se como o salvar normal (mantém aberto, `setError('root', ...)`); o ref é zerado para não vazar a intenção para o próximo submit.
- Botão secundário (`Button variant="outline"`, `min-h-[44px]`, pt-BR) renderizado no rodapé ao lado do confirmar circular SOMENTE quando `!isEditing && !isProLabore`.
- Ramo de edição e pró-labore inalterados; schema/actions/serviço intactos.

## Verificação

- `npx vitest run src/app/(authed)/lancamentos/_lib/sheet-reset.test.ts` → 11/11 verdes.
- `npm run build` (script = `prisma generate && rm -rf .next && next build`, sem turbopack) → sucesso.
- `npx vitest run` (suíte completa) → 484/484 verdes (41 arquivos).
- grep confirma `valoresReinicioSheet` e `Salvar e criar outra` presentes no TransactionSheet.

## Deviations from Plan

None — plano executado exatamente como escrito.

## Threat Flags

Nenhuma nova superfície. Mesmo caminho/validação do salvar normal (`createTransactionAction` inalterada). O reinício parcial usa o helper puro testado garantindo que categoria/tags nunca sejam herdadas (mitiga T-35-02).

## Known Stubs

Nenhum.

## Self-Check: PASSED
- FOUND: src/app/(authed)/lancamentos/_lib/sheet-reset.ts
- FOUND: src/app/(authed)/lancamentos/_lib/sheet-reset.test.ts
- FOUND (modified): src/app/(authed)/lancamentos/_components/TransactionSheet.tsx
- FOUND: commit 815ec38
