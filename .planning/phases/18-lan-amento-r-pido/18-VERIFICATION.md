---
phase: 18-lan-amento-r-pido
verified: 2026-12-08T06:10:00Z
status: passed
score: 4/4 must-haves verified
behavior_unverified: 0
overrides_applied: 0
re_verification:
  previous_status: null
  note: "Initial verification"
human_checkpoint:
  status: approved
  scope: "Verificação visual/interativa em produção, incluindo o FAB global em todas as telas autenticadas"
  note: "Aprovado pelo usuário antes desta verificação (registrado por instrução direta)"
---

# Phase 18: Lançamento rápido — Verification Report

**Phase Goal:** Usuário registra um lançamento em segundos — abre pelo FAB, digita só o valor e a categoria, aproveita defaults inteligentes e pode encadear vários com "salvar e criar outra".
**Verified:** 2026-12-08T06:10:00Z
**Status:** passed
**Re-verification:** No — initial verification
**Requirement:** USO-03

## Goal Achievement

### Observable Truths (ROADMAP Success Criteria)

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | Usuário abre o lançamento rápido por um FAB, o foco já está no valor e só valor + categoria são obrigatórios | ✓ VERIFIED | `QuickAddFab.tsx` renderiza botão flutuante "+" (`fixed bottom-20 right-4`, `bg-casa`, `rounded-full`, h-14/w-14 ≥44px) que abre `QuickAddSheet`. Foco no Valor via `valorRef.current.focus()` no `useEffect`/`requestAnimationFrame` ao abrir (QuickAddSheet.tsx:118-130). Validação só de `amountCents` + `categoryId` via `transactionSchema` (Zod resolver). |
| 2 | Formulário vem com defaults: data = hoje, última conta/contexto e categoria provável pelo histórico (sem IA) | ✓ VERIFIED | `valoresIniciaisRapido(hojeISO())` → date=hoje, type=SAIDA, empresaId=null (Casa é a única conta → "última conta" trivialmente satisfeito), status=PAGO (quick-add-reset.ts:42-54). Categoria provável: `handleDescricaoChange` chama `categoriaProvavel(texto, historicoMap)` sobre o histórico leve de `getHistoricoCategoriasCasa` (loader.ts:51). Sem IA — só contagem de frequência (categoria-provavel.ts). |
| 3 | "Salvar e criar outra" lança vários seguidos sem fechar; a categoria não é herdada indevidamente | ✓ VERIFIED | `onSalvarECriarOutra` NÃO chama `onClose()` (sheet permanece aberto), chama `valoresReinicioRapido({date, type})` que força `categoryId: ''` e limpa valor+descrição, mantendo data+tipo (quick-add-reset.ts:21-35). Invariante anti-Organizze coberta por teste explícito: `'INVARIANTE: categoria NUNCA herdada — categoryId sempre vazio'` (quick-add-reset.test.ts:32-37, passa). |
| 4 | No desktop, usuário dispara o lançamento rápido e navega os campos por atalhos de teclado | ✓ VERIFIED | Tecla `n` abre o rápido via listener global, com guarda contra campo editável (`ehCampoEditavel`) e contra modificadores Cmd/Ctrl/Alt (QuickAddFab.tsx:56-74). `Enter` = Salvar, `Shift+Enter` = Salvar e criar outra, via `handleFormKeyDown`, ignorando textarea/combobox/button e estado `isPending` (QuickAddSheet.tsx:219-237). |

**Score:** 4/4 truths verified (0 present, behavior-unverified)

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `src/app/(authed)/lancamentos/_components/QuickAddFab.tsx` | FAB flutuante + atalho `n` | ✓ VERIFIED | Existe, substantivo (102 linhas), wired (importado e montado em layout.tsx). |
| `src/app/(authed)/lancamentos/_components/QuickAddSheet.tsx` | Sheet enxuto (foco valor, defaults, sugestão, 2 botões) | ✓ VERIFIED | Existe, 445 linhas, wired (importado por QuickAddFab). Reusa createTransactionAction, transactionSchema, parseBRLInput. |
| `src/app/(authed)/lancamentos/_lib/quick-add-reset.ts` | Lógica pura de reset (invariante categoria) | ✓ VERIFIED | Existe, puro, wired (consumido por QuickAddSheet) + coberto por 9 testes. |
| `src/app/(authed)/lancamentos/_lib/categoria-provavel.ts` | Memória por estabelecimento sem IA | ✓ VERIFIED | Existe, puro, wired (QuickAddFab/Sheet) + 14 testes. |
| `src/app/(authed)/lancamentos/_lib/valor.ts` (parseBRLInput) | Máscara pt-BR compartilhável | ✓ VERIFIED | Existe, importado por QuickAddSheet e TransactionSheet (deduplicado) + 8 testes. |
| `src/app/(authed)/lancamentos/_lib/loader.ts` (getHistoricoCategoriasCasa) | Leitura leve do histórico Casa | ✓ VERIFIED | Existe (linha 51), `select` só de {description, categoryId}, empresaId null, janela 6 meses. Wired em layout.tsx. |
| `src/app/(authed)/layout.tsx` | Montagem GLOBAL do FAB | ✓ VERIFIED | Monta `<QuickAddFab>` no shell authed (linha 54) com categorias+histórico carregados em paralelo. |

### Key Link Verification

| From | To | Via | Status | Details |
|------|-----|-----|--------|---------|
| layout.tsx | QuickAddFab | import + render com props | ✓ WIRED | Única montagem; FAB global em todas as telas authed. |
| QuickAddFab | QuickAddSheet | render com open/categories/historico | ✓ WIRED | Props repassadas; open-state gerenciado no FAB. |
| QuickAddSheet | createTransactionAction | `await createTransactionAction(null, data)` | ✓ WIRED | Chamado em onSalvar e onSalvarECriarOutra; resposta tratada (success/error). |
| QuickAddSheet | categoriaProvavel | handleDescricaoChange → setValue('categoryId') | ✓ WIRED | Sugestão aplicada ao form; respeita escolha manual. |
| QuickAddSheet | quick-add-reset | valoresIniciaisRapido / valoresReinicioRapido | ✓ WIRED | Reset no abrir e no "criar outra". |
| layout.tsx | getHistoricoCategoriasCasa | Promise.all no server | ✓ WIRED | Histórico carregado e repassado ao FAB. |

### Non-Duplication Check

| Check | Status | Evidence |
|-------|--------|----------|
| FAB montado só no shell global, sem duplicar em /lancamentos | ✓ VERIFIED | `grep QuickAddFab\|QuickAddSheet` em src/app só retorna layout.tsx (montagem) + os próprios arquivos de definição. Nenhuma montagem em lancamentos/page.tsx. |

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| Invariante "categoria nunca herdada" | `vitest` quick-add-reset.test.ts | 9/9 passam (inclui o teste explícito da invariante) | ✓ PASS |
| Memória por estabelecimento (sem IA) | `vitest` categoria-provavel.test.ts | 14/14 passam | ✓ PASS |
| Máscara pt-BR parseBRLInput | `vitest` valor.test.ts | 8/8 passam | ✓ PASS |
| Suite completa | `npx vitest run` | 362/362 (31 arquivos) | ✓ PASS |
| Build de produção | `npm run build` | Sucesso; todas as rotas compiladas (incl. /lancamentos) | ✓ PASS |

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|-------------|-------------|-------------|--------|----------|
| USO-03 | 18-01/18-02/18-03 | Lançamento rápido: FAB, foco no valor, defaults, categoria provável, "salvar e criar outra", atalhos | ✓ SATISFIED | SC-1…SC-4 todos VERIFIED acima. |

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| — | — | Nenhum TBD/FIXME/XXX/TODO/stub nos arquivos da Fase 18 | — | Nenhum |

### Observação (não é gap desta fase)

- `npx tsc --noEmit` reporta 5 erros TS2345 — **todos** em `src/app/(authed)/lancamentos/_lib/lista-visual.test.ts** (helper `linha()` sem `date`), introduzidos na **Fase 17** (commit `5b6af8f`), em arquivo que a Fase 18 não tocou. `vitest run` passa (TS não bloqueia a execução dos testes) e `npm run build` exclui `*.test.ts` do bundle — não quebra testes nem build. Confirmado: nenhum erro de tipo fora desse arquivo. Registrado também em `deferred-items.md`. **Não é gap da Fase 18.**

### Human Verification

Checkpoint humano (verificação visual/interativa em produção, incluindo o FAB global em todas as telas autenticadas) **JÁ APROVADO pelo usuário** antes desta verificação. Registrado no frontmatter (`human_checkpoint.status: approved`). Nenhum item humano pendente.

### Gaps Summary

Nenhum gap. Os 4 critérios de sucesso do ROADMAP estão observáveis no código e cobertos por testes puros + gate verde (vitest 362/362, build OK). O goal "registrar um lançamento em segundos — FAB, foco no valor, defaults, salvar e criar outra, atalhos" está atingido. O checkpoint humano foi aprovado.

---

_Verified: 2026-12-08T06:10:00Z_
_Verifier: Claude (gsd-verifier)_

> **Aprovação humana (08/12/2026):** Thaylan aprovou o lançamento rápido em produção (FAB global, foco no valor, sugestão de categoria, salvar e criar outra sem herdar). Checkpoint fechado.
