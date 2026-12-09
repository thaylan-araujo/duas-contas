---
phase: quick-261209-j5u
verified: 2026-12-09T14:05:00Z
status: passed
score: 7/7 must-haves verified
behavior_unverified: 0
overrides_applied: 0
---

# Quick 261209-j5u: Tela "A pagar" (Casa) Verification Report

**Phase Goal:** Criar a tela "A pagar" (Casa) como página nova no menu — "quanto já paguei × quanto falta pagar neste mês", lista EM_ABERTO por vencimento (vencidos em vermelho), marcar pago por linha (reusando ação existente, sem marcar "a definir" sem valor), item de menu Sidebar (CASA) + BottomNav, testes das funções puras, referência aditiva no spec.md.
**Verified:** 2026-12-09T14:05:00Z
**Status:** passed
**Re-verification:** No — initial verification

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | Rota /a-pagar (Casa-only) acessível pelo menu desktop e barra inferior do celular | ✓ VERIFIED | `page.tsx` existe em `(authed)/a-pagar/`; build lista rota `ƒ /a-pagar` (5.92 kB). Sidebar.tsx L40 `{ label: 'A pagar', href: '/a-pagar', icon: Wallet, group: 'CASA' }`; BottomNav.tsx L41 mesmo item em `sheetItems` |
| 2 | Topo mostra "Já paguei" (Σ saídas PAGO Casa/mês) e "Falta pagar" (Σ EM_ABERTO c/ estimatedCents) | ✓ VERIFIED | `loader.ts` L25-30: `getTotalSpent(userId, month, null)` → jaPagueiCents; `somaFaltaPagar(linhas)` → faltaPagarCents. `getTotalSpent` (service.ts L54-75) filtra Casa/SAIDA/PAGO. `somaFaltaPagar` (a-pagar.ts L36-45) usa `estimatedCents ?? 0` quando isVariableAmount. `APagarResumo.tsx` renderiza os dois via formatBRL |
| 3 | Lista EM_ABERTO Casa/mês ordenada por vencimento asc, null por último | ✓ VERIFIED | `ordenarPorVencimento` (a-pagar.ts L52-58): `[...linhas].sort`, null → Infinity (fim), comparação via `getTime()` UTC. loader.ts L31 aplica. Test cobre ordem `['dia-05','dia-15','sem-data']` e imutabilidade (PASS) |
| 4 | Lançamentos vencidos (dueDate antes de hoje) ganham destaque vermelho | ✓ VERIFIED | `APagarLista.tsx` L25-40: `hojeUtcMs()` = `Date.UTC(getFullYear, getMonth, getDate)` do local; `estaVencida` compara `dueDate.getTime() < hoje` + status EM_ABERTO. Aplica `border-destructive`, `text-destructive`, rótulo "· vencido" (L61,71,74) |
| 5 | Cada linha em aberto tem "Marcar pago" reusando marcarPagoAction; "a definir" sem valor pede valor via MarcarPagoDialog | ✓ VERIFIED | `APagarLista.tsx` L13 importa `MarcarPagoDialog` de visao-geral; L114-125 renderiza com props `{id, descricao, isVariableAmount, estimatedCents}` — shape confere com `MarcarPagoDialogProps`. Dialog chama `marcarPagoAction(id, valorCents)` nas "a definir" (exige valor) e `marcarPagoAction(id)` nas certas |
| 6 | Página respeita ?month=YYYY-MM (default mês atual) e preserva o mês nos links | ✓ VERIFIED | `page.tsx` L17,25: `searchParams.month ?? new Date().toISOString().slice(0,7)`; `MonthSelector currentMonth={currentMonth}` (reusado de lancamentos) preserva o mês na URL |
| 7 | npx vitest run passa; prisma generate && rm -rf .next && next build passa | ✓ VERIFIED | `npx vitest run`: 46 arquivos, 545 testes verdes (inclui a-pagar.test.ts: 5 tests). `npx next build` (sem --turbopack): `✓ Compiled successfully`, 21/21 páginas, `/a-pagar` 5.92 kB |

**Score:** 7/7 truths verified (0 present, behavior-unverified)

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `a-pagar/_lib/a-pagar.ts` | somaFaltaPagar + ordenarPorVencimento (puras) | ✓ VERIFIED | 58 linhas; ambas exportadas; espelha computeComprometido; SEM Prisma |
| `a-pagar/_lib/a-pagar.test.ts` | Testes vitest, datas via Date.UTC | ✓ VERIFIED | 64 linhas; 5 tests; datas `new Date(Date.UTC(...))`; cobre soma c/ estimativa, vazio, PAGO ignorado, ordenação null-last, imutabilidade |
| `a-pagar/_lib/service.ts` | getFaltaPagarCasa escopado por userId | ✓ VERIFIED | Exporta getFaltaPagarCasa; where `{userId, empresaId:null, type:SAIDA, status:EM_ABERTO, date:janela}` — espelha getEmAbertoCasa (mesmo monthRegex/start/end) |
| `a-pagar/_lib/loader.ts` | loadAPagarData orquestra getTotalSpent + getFaltaPagarCasa + cálculo | ✓ VERIFIED | Exporta loadAPagarData; Promise.all; somaFaltaPagar + ordenarPorVencimento |
| `a-pagar/page.tsx` | Server Component Casa-only, respeita ?month | ✓ VERIFIED | auth Supabase antes da leitura (T-j5u-03); userId da sessão; default mês atual |
| `a-pagar/_components/APagarResumo.tsx` | Dois números grandes | ✓ VERIFIED | grid 2-col (empilha mobile); formatBRL; rótulos pt-BR |
| `a-pagar/_components/APagarLista.tsx` | Lista por vencimento + vencido + marcar pago | ✓ VERIFIED | 'use client'; StatusPill + MarcarPagoDialog; botão ≥44px; estado vazio pt-BR |

### Key Link Verification

| From | To | Via | Status |
|------|----|----|--------|
| page.tsx | loader.ts | `import loadAPagarData` + await | ✓ WIRED |
| loader.ts | visao-geral/_lib/service.ts | `getTotalSpent` | ✓ WIRED |
| loader.ts | a-pagar.ts | `somaFaltaPagar` | ✓ WIRED |
| APagarLista.tsx | visao-geral MarcarPagoDialog → marcarPagoAction | `MarcarPagoDialog` (exige valor nas "a definir") | ✓ WIRED |
| Sidebar.tsx | a-pagar/page.tsx | item CASA `/a-pagar` | ✓ WIRED |
| actions.ts | /a-pagar | `revalidatePath('/a-pagar')` L89 (deviation 1) | ✓ WIRED |

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| Funções puras corretas | `vitest run a-pagar.test.ts` | 5 tests passed | ✓ PASS |
| Suíte completa | `vitest run` | 545/545 passed | ✓ PASS |
| Rota compila no build | `next build` | `/a-pagar` 5.92 kB, compiled OK | ✓ PASS |

### Anti-Patterns Found

Nenhum. Scan de `(authed)/a-pagar/` por TODO/FIXME/XXX/TBD/placeholder/not implemented → vazio.

### Gaps Summary

Nenhuma lacuna. Os dois números usam `getTotalSpent` (Casa/PAGO) e `somaFaltaPagar` (EM_ABERTO c/ estimatedCents nas "a definir"); a lista ordena por `dueDate` asc com null por último; vencido via UTC-vs-local; "marcar pago" reusa `MarcarPagoDialog`/`marcarPagoAction` (nunca marca "a definir" sem valor); paridade de menu (Sidebar CASA + BottomNav "Mais"); testes usam Date.UTC; spec.md referencia a tela de forma aditiva. Testes e build verdes conforme alegado.

---

_Verified: 2026-12-09T14:05:00Z_
_Verifier: Claude (gsd-verifier)_
