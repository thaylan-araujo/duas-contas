---
phase: 19-sele-o-em-massa-drawer-de-detalhes
verified: 2026-12-08T09:00:00Z
status: passed
score: 4/4 must-haves verified
behavior_unverified: 0
overrides_applied: 0
human_checkpoint:
  status: approved
  by: usuário
  note: "Verificação visual/interativa em produção (drawer com parcela 67/100 e barra de lote) já aprovada pelo usuário antes desta verificação goal-backward."
---

# Phase 19: Seleção em massa + drawer de detalhes — Verification Report

**Phase Goal:** Usuário gerencia muitos lançamentos de uma vez (ações em lote) e inspeciona um lançamento em um painel lateral — incluindo o navegador de parcelas — sem trocar de página. (Casa-only, milestone v2.0)
**Verified:** 2026-12-08
**Status:** passed
**Re-verification:** No — initial verification

## Goal Achievement

### Observable Truths

| # | Truth (ROADMAP Success Criteria) | Status | Evidence |
|---|----------------------------------|--------|----------|
| 1 | Usuário pode selecionar vários lançamentos e uma barra flutuante aparece mostrando a soma dos selecionados (USO-04) | ✓ VERIFIED | `TransactionList.tsx` levanta `modoSelecao`+`selecionados:Set`; botão "Selecionar"/"Cancelar" (L273-291), "Selecionar todos (N)" (L301-311). `TransactionRow.tsx` renderiza `Checkbox` (mobile L160-174, desktop L265-279) com gate de clique (L113-119). `BatchActionBar.tsx` = pílula escura `bg-[var(--color-text-primary)]` texto branco (L54), selo "N selecionado(s)" + soma `formatBRL(somaCents)` mono (L57-62). `somaSelecionados` pura (selecao.ts) com 14 testes verdes. |
| 2 | Pela barra de lote, usuário pode marcar pago, recategorizar e excluir vários (USO-04) | ✓ VERIFIED | 3 services escopados por `userId` em TODO where (service.ts L347-433: `marcarPagoLoteService`/`recategorizarLoteService`/`excluirLoteService`); 3 actions finas (actions.ts L250-317) com `getUserId()` da sessão + `revalidatePath('/lancamentos','/visao-geral')`. Edge "a definir": `isVariableAmount EM_ABERTO` excluída (nunca PAGO c/ valor 0) L362-364. Edge pró-labore: `pairId!=null` pulado no excluir (par nunca meio-apagado) L421-422. Categoria validada do usuário antes do updateMany L389-394. Excluir com confirmação (BatchActionBar L111-150, padrão DeleteDialog). 13 testes de service-lote verdes. |
| 3 | Usuário abre um painel lateral (drawer) de detalhes em vez de trocar de página; clique na linha abre (mobile e desktop) (USO-05) | ✓ VERIFIED | `TransactionDrawer.tsx` = `Sheet side="right"` em leitura (tipo, descrição, valor grande, status/vencimento, categoria c/ ícone, data, conta Casa). `TransactionRow.handleRowClick` (L113-119): fora do modo-seleção → `setDrawerOpen(true)` em AMBOS os layouts (mobile `onClick` L150; desktop `<tr onClick>` L253 — fix 261208-c7i confirmado). No modo-seleção o clique marca o checkbox. Rodapé reusa Marcar pago (+ MarcarPagoDialog p/ "a definir") / Editar (TransactionSheet) / Excluir (DeleteDialog, trata pairId). |
| 4 | Quando parcelado, o drawer mostra navegador de parcelas (parcela atual, faltam X de N, quando termina) (USO-05) | ✓ VERIFIED | `derivarParcela` pura (parcela-navegador.ts) reusa `parcelaNumero`/`mesFinal`/`formatarMesAno` (geracao-mensal, confirmados L90/98/120); só `recorrencia==='PARCELADA'` dentro de `[1..total]`, senão `null`. Drawer renderiza bloco "Parcela N de total · faltam X · termina em MMM/yyyy" só quando `parcela≠null` (L162-174); mês da linha via `format(date,'yyyy-MM')` (evita drift UTC). Loader traz `recorrencia/totalParcelas/parcelaInicioMonth` em select leve (loader.ts L36-42, sem schema novo). 10 testes de parcela-navegador verdes (meio/1ª/última/FIXA→null/sem total/fora da faixa/virada de ano/parcela única). |

**Score:** 4/4 truths verified (0 present, behavior-unverified)

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `_lib/selecao.ts` | soma pura + helpers de Set | ✓ VERIFIED | `somaSelecionados`/`toggleSelecionado`/`selecionarTodos`; importados e usados na TransactionList |
| `_lib/parcela-navegador.ts` | `derivarParcela` pura | ✓ VERIFIED | compõe puros da Fase 13; usada no TransactionDrawer |
| `_lib/service.ts` (lote) | 3 services userId-scoped | ✓ VERIFIED | where inclui `userId` em todo findMany/updateMany/deleteMany |
| `_lib/actions.ts` (lote) | 3 actions finas | ✓ VERIFIED | userId da sessão, revalidatePath, retornam puladas/recategorizadas |
| `_lib/loader.ts` | select leve da fixa | ✓ VERIFIED | +recorrencia/totalParcelas/parcelaInicioMonth; where/orderBy inalterados; Casa `empresaId:null` |
| `_components/BatchActionBar.tsx` | pílula escura flutuante | ✓ VERIFIED | contador + soma + 4 ações ≥44px + confirmação de exclusão |
| `_components/RecategorizarDialog.tsx` | seletor categoria Casa | ✓ VERIFIED | `categories.filter(empresaId===null)`; zera escolha a cada abertura |
| `_components/TransactionDrawer.tsx` | drawer de leitura | ✓ VERIFIED | Sheet side=right; navegador de parcelas; rodapé reusa fluxos |
| `_components/TransactionList.tsx` | estado + wiring | ✓ VERIFIED (mod) | levanta seleção; liga as 3 actions via useTransition; avisos pt-BR de puladas |
| `_components/TransactionRow.tsx` | checkbox + gate + drawer | ✓ VERIFIED (mod) | checkbox mobile/desktop; clique→drawer fora do modo; ≥44px |

### Key Link Verification

| From | To | Via | Status |
|------|----|----|--------|
| TransactionList | actions (*LoteAction) | `useTransition` + `Array.from(selecionados)` | ✓ WIRED |
| actions (lote) | services (lote) | `getUserId()` → service(ids, userId) | ✓ WIRED |
| services (lote) | Prisma | updateMany/deleteMany/findMany com `userId` no where | ✓ WIRED (IDOR) |
| TransactionRow clique | TransactionDrawer | `handleRowClick` → `setDrawerOpen(true)` (mobile+desktop) | ✓ WIRED |
| TransactionDrawer | derivarParcela | `derivarParcela(fixedAccount, format(date,'yyyy-MM'))` | ✓ WIRED |
| loader | drawer/row (campos fixa) | select leve flui via `fixedAccount` no shape | ✓ WIRED |
| Drawer rodapé | fluxos Fase 10/CRUD | marcarPagoAction / MarcarPagoDialog / TransactionSheet / DeleteDialog | ✓ WIRED |

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| Puros de seleção/parcela/lote-service | `vitest run` (3 arquivos de teste da fase) | 37 testes passam (14+13+10) | ✓ PASS |
| Build de produção | `npm run build` | Compiled successfully 5.8s; /lancamentos 53.6 kB | ✓ PASS |

### Requirements Coverage

| Requirement | Source Plan | Status | Evidence |
|-------------|-------------|--------|----------|
| USO-04 (seleção em massa + lote) | 19-01, 19-02 | ✓ SATISFIED | Truths 1-2 verificados ponta a ponta |
| USO-05 (drawer + navegador de parcelas) | 19-03 | ✓ SATISFIED | Truths 3-4 verificados ponta a ponta |

### Anti-Patterns Found

Nenhum. Nenhum marcador de débito (TODO/FIXME/XXX/TBD) nos arquivos da fase. Único warning do build (`clearErrors` não usado) é pré-existente e fora de escopo.

### Restrições (Step: regras da fase)

| Restrição | Status | Evidência |
|-----------|--------|-----------|
| Sem schema novo (loader só select leve) | ✓ OK | loader.ts estende só o `select` da fixa; where/orderBy/intervalo inalterados |
| Não mexe em "posso gastar"/cálculos/filtros Fase 17 | ✓ OK | nenhuma mudança em lista-visual/calcularTotais; filtrarLancamentos reusado |
| ≥44px + pt-BR | ✓ OK | todos os botões `min-h-[44px]`; textos/avisos em pt-BR, R$ via formatBRL |
| build + vitest verdes | ✓ OK | build compiled successfully; 37 testes da fase verdes |

### Human Verification — JÁ APROVADO

O checkpoint humano (verificação visual/interativa em produção — incluindo drawer com parcela 67/100 e barra de lote flutuante) **já foi aprovado pelo usuário** antes desta verificação goal-backward. Registrado no frontmatter (`human_checkpoint.status: approved`). Nenhum item de verificação humana pendente.

### Gaps Summary

Nenhum gap. Os 4 critérios de sucesso da Fase 19 estão implementados, conectados e testados no código real; USO-04 e USO-05 satisfeitos; restrições (sem schema, Fase 17 intacta, ≥44px, pt-BR) respeitadas; build + vitest verdes. O erro TS2345 pré-existente em `lista-visual.test.ts` (Fase 17) está fora de escopo e não é gap desta fase.

---

*Verified: 2026-12-08*
*Verifier: Claude (gsd-verifier)*

> **Aprovação humana (08/12/2026):** Thaylan aprovou em produção — seleção em lote (barra flutuante com soma), drawer de detalhes e navegador de parcelas (Chácara 67/100 → faltam 33 · termina set/2029). Checkpoint fechado.
