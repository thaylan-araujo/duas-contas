---
phase: quick-261209-t4t
verified: 2026-12-09T21:12:00Z
status: passed
score: 5/5 must-haves verified
behavior_unverified: 0
overrides_applied: 0
---

# Quick 261209-t4t: Melhorar card de Meta Verification Report

**Task Goal:** Lapidar o GoalCard (Metas, Casa) com 4 melhorias — (1) "Faltam R$ X" + % + 5 estados sem placeholder cru; (2) badge de ritmo (texto + token); (3) histórico no card (último inline + completo nos diálogos); (4) projeção da data de conclusão pelo ritmo real — apoiado em 3 funções puras testadas, com movements + createdAt carregados até o card sem N+1 e escopados por userId.
**Verified:** 2026-12-09T21:12:00Z
**Status:** passed
**Re-verification:** No — initial verification

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
| --- | ----- | ------ | -------- |
| 1 | Card mostra "Faltam R$ X" + percentual | ✓ VERIFIED | `GoalCard.tsx:98` `faltamTexto = \`Faltam ${formatBRL(faltamCents)} (${pct}%)\``; renderizado em `sem_prazo`, `prazo_vencido`, `em_andamento`. `computeFaltaEEstado` (metas-insights.ts:35) calcula faltamCents/pct; teste comprova target 1.200.000 / saved 600.000 → faltamCents 600.000, pct 50 |
| 2 | 5 estados tratados sem "R$ [—]" nem "[mês/ano]" crus | ✓ VERIFIED | `GoalCard.tsx:180-219` ramifica os 5 estados (sem_valor→convite, concluida→"Meta concluída", sem_prazo→falta+convite prazo, prazo_vencido→"Prazo vencido"+falta, em_andamento→falta+guardar/mês). Grep por `R$ [—]` / `[mês/ano]` no arquivo = NONE. `deadlineLabel` cru removido; meta sem valor usa `—` (linha 156), guardado usa `formatBRL` |
| 3 | Badge de ritmo (texto + token, some em 'na') | ✓ VERIFIED | `GoalCard.tsx:117-123` renderiza só quando `ritmo.status !== 'na'`; `RITMO_META` (linha 39-46) mapeia no_ritmo→"No ritmo"/positive, adiantada→"Adiantada"/casa, atrasada→"Atrasada"/warning — label textual sempre presente, cor via token (sem hex). `computeRitmoPrazo` com guardas; 4 testes verdes (adiantada/no_ritmo/atrasada/na) |
| 4 | Histórico acessível a partir do card | ✓ VERIFIED | `GoalCard.tsx:89,229-240` último movimento inline (`goal.movements[0]`, +/− com positive/destructive, data dd/MM em UTC via `formatDiaMesUTC`); histórico completo preservado nos diálogos Aportar/Retirar (`MovimentoMetaDialog` embute HistoricoMeta) |
| 5 | Projeção da data de conclusão pelo ritmo real | ✓ VERIFIED | `GoalCard.tsx:92,222-226` "No seu ritmo, você chega em <mês/ano>" quando `computeProjecaoRitmo != null`. Função (metas-insights.ts:144) janela 6m, líquido mensal, null guards; teste comprova 3 aportes → 2027-04 (reproduzido manualmente, confere) |

**Score:** 5/5 truths verified (0 present, behavior-unverified)

### Required Artifacts

| Artifact | Expected | Status | Details |
| -------- | -------- | ------ | ------- |
| `metas-insights.ts` | 3 funções puras + types GoalEstado/RitmoStatus | ✓ VERIFIED | Exporta computeFaltaEEstado, computeRitmoPrazo, computeProjecaoRitmo + types; zero import de prisma; `now` injetável default; lê @db.Date com getUTC* |
| `metas-insights.test.ts` | Testes vitest (5 estados, 4 ritmos, 4 projeções) | ✓ VERIFIED | 13 testes, todos verdes. Fuso respeitado: now/createdAt/prazo em Date local, movimento em `Date.UTC(...)` |
| `GoalCard.tsx` | Card com faltam/%, estados, badge, histórico, projeção (min 180 linhas) | ✓ VERIFIED | 283 linhas; consome os 3 helpers; 'use client' preservado; botões ≥44px (`min-h-[44px]` Aportar/Retirar, `h-11 w-11` editar/excluir) |

### Key Link Verification

| From | To | Via | Status | Details |
| ---- | --- | --- | ------ | ------- |
| loader.ts → service.ts | getOrSeedGoals retorna goals com include.movements + createdAt (sem N+1) | ✓ WIRED | `service.ts:180-207` `include: { movements: { orderBy: [{date:'desc'},{createdAt:'desc'}] } }` em ambos os ramos (existing + seed re-consulta mesmo include); `where: { userId }` escopa; createdAt nativo do modelo |
| page.tsx → GoalCard.tsx | page passa createdAt + movements ao GoalCard | ✓ WIRED | `page.tsx:53-61` passa `createdAt` + `movements.map()` ao shape mínimo { id, tipo, amountCents, date, note } — userId não cruza |
| GoalCard.tsx → metas-insights.ts | GoalCard chama os 3 helpers | ✓ WIRED | `GoalCard.tsx:10-15` importa e usa computeFaltaEEstado (57), computeRitmoPrazo (78), computeProjecaoRitmo (92) |

### Data-Flow Trace (Level 4)

| Artifact | Data Variable | Source | Produces Real Data | Status |
| -------- | ------------- | ------ | ------------------ | ------ |
| GoalCard | goal.movements / goal.createdAt | getOrSeedGoals (Prisma include) → loader → page → GoalCard | Yes (DB query real `findMany` com include) | ✓ FLOWING |

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
| -------- | ------- | ------ | ------ |
| Projeção calcula 2027-04 | Reprodução manual da lógica (3 aportes, janela, líquido) | mesesEntre 2, janela 3, liq 100000, rest 6 → 2027-04 | ✓ PASS |
| metas-insights testes | `npx vitest run metas-insights.test.ts` | 13 passed | ✓ PASS |
| Suíte completa | `npx vitest run` | 50 arquivos, 597 testes passed | ✓ PASS |
| Build | `prisma generate && rm -rf .next && next build` | sem erro; rota /metas presente | ✓ PASS |

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
| ----------- | ----------- | ----------- | ------ | -------- |
| META-01 | 261209-t4t-PLAN | Card de meta útil e honesto (faltam/%, estados, ritmo, histórico, projeção) | ✓ SATISFIED | Todas as 5 truths verificadas; 3 funções puras testadas; spec.md §"Metas e reserva" atualizado aditivamente (linha 108) |

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
| ---- | ---- | ------- | -------- | ------ |
| — | — | Nenhum debt marker (TODO/FIXME/XXX), hex, ou placeholder cru nos arquivos tocados | ℹ️ Info | N/A |

### Security

- T-t4t-01 (Information Disclosure): mitigado — `include.movements` herda `where: { userId }`; page.tsx mapeia ao shape mínimo, userId nunca cruza para o client. Verificado em `page.tsx:55-61` e `GoalSheet.tsx:25-42` (`MovimentoMetaCard`/`ExistingGoal` sem userId).
- T-t4t-02 (Tampering): aceito — metas-insights.ts é 100% puro (grep prisma = 0).
- Nenhum pacote novo instalado (supply-chain).

### Gaps Summary

Nenhum gap. Todos os 5 observable truths verificados contra o código real, com evidência de wiring ponta-a-ponta (service → loader → page → GoalCard → metas-insights) e fluxo de dados real do Prisma. As 3 funções puras têm testes determinísticos verdes cobrindo os estados/ritmos/projeções exigidos, incluindo os null guards (líquido<=0, sem movimentos, concluída) e a leitura de @db.Date em UTC. Suíte completa (597 testes) e build verdes, confirmando as claims do SUMMARY. spec.md atualizado de forma aditiva. Sem mudança de schema/migrations; aportar/retirar/editar/excluir preservados.

---

_Verified: 2026-12-09T21:12:00Z_
_Verifier: Claude (gsd-verifier)_
