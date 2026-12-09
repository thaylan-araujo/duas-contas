---
phase: quick-261209-j5u
plan: 01
subsystem: casa-a-pagar
status: complete
tags: [casa, a-pagar, vencimento, marcar-pago, navegacao]
requires:
  - "getTotalSpent (visao-geral/_lib/service)"
  - "MarcarPagoDialog + marcarPagoAction (visao-geral)"
  - "computeComprometido (regra espelhada em somaFaltaPagar)"
  - "MonthSelector (lancamentos)"
provides:
  - "rota /a-pagar (Casa-only)"
  - "loadAPagarData / getFaltaPagarCasa"
  - "somaFaltaPagar / ordenarPorVencimento (funções puras)"
affects:
  - "Sidebar / BottomNav (novo item de menu)"
  - "marcarPagoAction (passa a revalidar /a-pagar)"
tech-stack:
  added: []
  patterns:
    - "Server Component Casa-only (empresaId null) com auth Supabase antes da leitura"
    - "lógica de dinheiro em função pura testável (espelha computeComprometido)"
    - "reuso de MarcarPagoDialog/marcarPagoAction (nunca marca a-definir sem valor)"
key-files:
  created:
    - "src/app/(authed)/a-pagar/_lib/a-pagar.ts"
    - "src/app/(authed)/a-pagar/_lib/a-pagar.test.ts"
    - "src/app/(authed)/a-pagar/_lib/service.ts"
    - "src/app/(authed)/a-pagar/_lib/loader.ts"
    - "src/app/(authed)/a-pagar/page.tsx"
    - "src/app/(authed)/a-pagar/_components/APagarResumo.tsx"
    - "src/app/(authed)/a-pagar/_components/APagarLista.tsx"
  modified:
    - "src/app/(authed)/_components/Sidebar.tsx"
    - "src/app/(authed)/_components/BottomNav.tsx"
    - "src/app/(authed)/visao-geral/_lib/actions.ts"
    - "spec.md"
decisions:
  - "somaFaltaPagar espelha a regra por linha de computeComprometido (a definir usa estimatedCents ?? 0); não duplica a matemática do hero"
  - "getFaltaPagarCasa NÃO filtra por categoria/tipo — 'falta pagar' é TODA saída EM_ABERTO da Casa no mês (diferente de getContasFixasLancamentosMes)"
  - "marcarPagoAction passou a revalidar /a-pagar — a lista some o item após pagar (correção aditiva, Rule 2); por isso a lista não precisa da prop month"
  - "vencido = dueDate (UTC) < hoje (Date.UTC dos componentes locais); vencimento de hoje NÃO é vencido"
metrics:
  tasks: 3
  commits: 3
  files-created: 7
  files-modified: 4
  duration: "~15 min"
  completed: "2026-12-09"
---

# Quick 261209-j5u: Tela "A pagar" (Casa) — pago x a pagar Summary

Nova rota `/a-pagar` (Casa-only) com dois números grandes ("Já paguei" × "Falta pagar neste mês") e a lista do que falta, ordenada por vencimento, com vencido em vermelho e "Marcar pago" por linha reusando o MarcarPagoDialog existente — item de menu no Sidebar e no "Mais" do celular.

## O que foi feito

### Task 1 — Lógica pura + testes (TDD)
`a-pagar.ts`: `somaFaltaPagar` (Σ EM_ABERTO; "a definir" usa `estimatedCents ?? 0`, senão `amountCents` — espelha `computeComprometido`) e `ordenarPorVencimento` (asc por `dueDate` em UTC, `null` por último, sem mutar a entrada). `a-pagar.test.ts` cobre soma com estimativa, entrada vazia, PAGO ignorado, ordenação e imutabilidade. **5 testes verdes.**
- Commit `2b7e753`

### Task 2 — Leitor + loader + página + componentes
- `service.ts` `getFaltaPagarCasa(userId, month)`: `findMany` `{ userId, empresaId: null, type: SAIDA, status: EM_ABERTO, date: janela-do-mês }` (espelha `getEmAbertoCasa`; escopado por userId — IDOR). Mapeia para `LinhaAPagar`.
- `loader.ts` `loadAPagarData`: `Promise.all(getTotalSpent, getFaltaPagarCasa)` → `{ jaPagueiCents, faltaPagarCents, linhas (ordenadas) }`.
- `page.tsx`: Server Component Casa-only, auth Supabase antes da leitura, respeita `?month` (default mês atual), `MonthSelector` preserva o mês.
- `APagarResumo.tsx`: dois cards grandes "Já paguei" (positivo) × "Falta pagar", via `formatBRL`.
- `APagarLista.tsx` (`'use client'`): em-aberto por vencimento, "a definir" com estimativa, `StatusPill`, "Marcar pago" (≥44px) via `MarcarPagoDialog`; vencido com borda/texto `text-destructive` + rótulo "vencido"; estado vazio "Nada a pagar neste mês ✓".
- **545 testes verdes; build verde (sem --turbopack).**
- Commit `0816190`

### Task 3 — Menu + spec
- `Sidebar.tsx`: item "A pagar" (ícone `Wallet`) no grupo CASA.
- `BottomNav.tsx`: mesmo item no sheet "Mais" (paridade desktop/celular).
- `spec.md`: sub-bullet aditivo na seção "1. Visão geral (painel)" (bloco Casa).
- Commit `9152f49`

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 2 - Missing critical functionality] marcarPagoAction não revalidava /a-pagar**
- **Found during:** Task 2
- **Issue:** `marcarPagoAction` revalidava `/visao-geral`, `/planejamento`, `/lancamentos` — mas não a nova rota. Marcar pago em `/a-pagar` não removeria o item da lista.
- **Fix:** adicionado `revalidatePath('/a-pagar')` na action existente (aditivo; não afeta os outros callers).
- **Files modified:** src/app/(authed)/visao-geral/_lib/actions.ts
- **Commit:** 0816190

**2. [Rule 3 - Blocking build] prop `month` da lista ficaria sem uso**
- **Found during:** Task 2
- **Issue:** O plano sugeria passar `month` à `APagarLista` "para o MarcarPagoDialog revalidar", mas o `MarcarPagoDialog` não recebe `month` — a revalidação é por caminho (via action), não por mês. Uma prop sem uso quebraria o build (no-unused-vars).
- **Fix:** revalidação resolvida na action (deviation 1); a prop `month` foi removida da lista. A página continua respeitando `?month` (leitura via loader) e o `MonthSelector` preserva o mês.
- **Files modified:** src/app/(authed)/a-pagar/_components/APagarLista.tsx
- **Commit:** 0816190

## Verificação
- `npx vitest run` — 46 arquivos, 545 testes, todos verdes (inclui `a-pagar.test.ts`).
- `npx prisma generate && rm -rf .next && npx next build` — verde, SEM `--turbopack`; rota `/a-pagar` listada (5.92 kB).

## Como testar (manual)
1. Abrir `/a-pagar` — ver "Já paguei" × "Falta pagar" e a lista de em-aberto por vencimento.
2. Um lançamento com vencimento anterior a hoje aparece em vermelho com "vencido".
3. "Marcar pago" em valor certo confirma direto; em "a definir" pede o valor (nunca paga com 0); após pagar, o item some da lista.
4. Trocar o mês preserva o contexto na URL (`?month=YYYY-MM`).
5. Item "A pagar" visível no menu lateral (CASA) e no "Mais" do celular.

## Known Stubs
Nenhum.

## Self-Check: PASSED
- Arquivos criados: todos os 7 presentes no disco.
- Commits: 2b7e753, 0816190, 9152f49 presentes no git log.
