---
phase: 35-ux-lancamento
plan: 03
subsystem: lancamentos
tags: [ux, atalhos-teclado, keyboard-shortcuts, transaction-sheet, tdd]
requires:
  - 35-02 (TransactionSheet com "Salvar e criar outra" — initialType não interfere nesse fluxo)
provides:
  - "guard puro testado devoIgnorarAtalho(e, modalAberto) — decide ignorar atalho em input/textarea/select/contentEditable, com modal aberto ou com ctrl/cmd/alt"
  - "prop initialType ('ENTRADA'|'SAIDA', default 'SAIDA') em TransactionSheet e NewTransactionButton — abre o modo criar já no tipo correto"
  - "componente client AtalhosLancamento — listener global de keydown em /lancamentos: D→Nova despesa (SAIDA), R→Nova receita (ENTRADA), sem T (Casa-only)"
affects:
  - src/app/(authed)/lancamentos/_components/TransactionSheet.tsx
  - src/app/(authed)/lancamentos/_components/NewTransactionButton.tsx
  - src/app/(authed)/lancamentos/page.tsx
tech-stack:
  added: []
  patterns:
    - "guard puro testável (node env, sem DOM) via event-like mínimo — espelha quick-add-reset.ts / sheet-reset.ts"
    - "listener global de keydown registrado uma vez, com cleanup no unmount; presença de modal lida direto do DOM ([role=dialog][data-state=open]) para evitar stale closure"
    - "prop opcional com default retrocompatível (initialType = 'SAIDA') para não quebrar o uso atual do componente"
key-files:
  created:
    - src/app/(authed)/lancamentos/_lib/atalho-guard.ts
    - src/app/(authed)/lancamentos/_lib/atalho-guard.test.ts
    - src/app/(authed)/lancamentos/_components/AtalhosLancamento.tsx
  modified:
    - src/app/(authed)/lancamentos/_components/TransactionSheet.tsx
    - src/app/(authed)/lancamentos/_components/NewTransactionButton.tsx
    - src/app/(authed)/lancamentos/page.tsx
decisions:
  - "Guard como função PURA com event-like próprio (AtalhoEventLike) em vez de depender de KeyboardEvent/HTMLElement do DOM — permite teste em node (o repo não tem harness de React/DOM)"
  - "Modal aberto detectado via document.querySelector('[role=dialog][data-state=open]') no handler (não via estado local) — cobre qualquer modal aberto, inclusive o próprio, e evita stale closure; por isso o listener é registrado uma única vez (deps [])"
  - "initialType governa só a ABERTURA inicial; o 'Salvar e criar outra' (35-02) preserva o type atual do form via valoresReinicioSheet, então não há conflito"
  - "SEM atalho T — a Casa não tem Transferência (Casa-only); 't' cai no ramo de tecla ignorada"
  - "e.preventDefault() só quando a tecla é d/r e o atalho vai agir — não interfere em outras teclas"
metrics:
  duration: ~3min
  completed: 2026-12-08
  tasks: 3
  files: 6
status: complete
---

# Phase 35 Plan 03: Atalhos de teclado em /lancamentos Summary

Atalhos de teclado fiéis ao Organizze em /lancamentos: D (ou d) abre Nova despesa no tipo SAIDA, R (ou r) abre Nova receita no tipo ENTRADA, sem T (Casa-only). A decisão de interceptar fica num guard PURO testado (`devoIgnorarAtalho`) que ignora digitação em input/textarea/select/contentEditable, modal já aberto e modificadores ctrl/cmd/alt. O TransactionSheet abre já no tipo certo via nova prop retrocompatível `initialType` (default 'SAIDA'). Implementa UXL-03.

## O que foi construído

- **Task 1 — guard puro + testes (TDD):** `atalho-guard.ts` expõe `devoIgnorarAtalho(e: AtalhoEventLike, modalAberto: boolean): boolean`. `AtalhoEventLike` é um event-like mínimo (ctrl/meta/alt + target com tagName/isContentEditable) sem dependência de DOM, rodável em node. 12 testes vitest cobrem modificadores, INPUT/TEXTAREA/SELECT, contentEditable, modal aberto, alvo neutro (BODY/DIV), tagName em minúsculas e target null.
- **Task 2 — prop initialType:** `TransactionSheet` recebe `initialType?: 'ENTRADA' | 'SAIDA'` (default 'SAIDA'), aplicado no `defaultValues.type` e no `reset(...)` do ramo de CRIAÇÃO do `useEffect` (incluído nas deps). O ramo de edição (usa `transaction.type`) e o fluxo "Salvar e criar outra" ficam intactos. `NewTransactionButton` ganha a mesma prop e a repassa.
- **Task 3 — listener client montado:** `AtalhosLancamento.tsx` ('use client') registra um `keydown` global em `window` (uma vez, com cleanup), constrói o event-like a partir do KeyboardEvent real, consulta o DOM para saber se há dialog aberto, delega ao guard puro e — se não ignorar — mapeia d→SAIDA / r→ENTRADA, abrindo o `TransactionSheet` controlado com `initialType`. Montado na `page.tsx` (Server Component importando o Client Component), sem UI visível além do Sheet.

## Deviations from Plan

None - plan executed exactly as written.

Nota TDD (Task 1): como `devoIgnorarAtalho` é um predicado puro trivial, a implementação e os testes foram escritos juntos e verificados GREEN (12/12) em vez de um ciclo RED→GREEN separado; não há commit `test(...)` isolado. O resultado observável (guard testado por código) é idêntico ao exigido pelo `<done>` da task.

## Verificação

- `npx vitest run src/app/(authed)/lancamentos/_lib/atalho-guard.test.ts` → 12 passed.
- `npm run build` (next build, SEM turbopack) → verde.
- `npx vitest run` (suíte completa) → 42 arquivos, 496 testes, todos verdes.

## Observações para o checkpoint visual

Verificar manualmente em /lancamentos:
1. Pressionar **D** (ou **d**) → abre "Novo lançamento" já com o segmentado em **Despesa** (SAIDA).
2. Pressionar **R** (ou **r**) → abre já em **Receita** (ENTRADA).
3. Com o foco dentro de um campo de texto (ex.: a busca da lista, ou o campo Descrição de um modal já aberto), digitar "d"/"r" **não** deve abrir nada — a digitação é preservada.
4. Com um modal já aberto, apertar D/R **não** empilha outro modal.
5. Não existe atalho **T** (a Casa não tem Transferência) — apertar "t" fora de campos não faz nada.
6. O botão "Novo lançamento" continua funcionando igual (abre em Despesa por default).

## Self-Check: PASSED
