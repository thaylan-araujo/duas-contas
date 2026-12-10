---
phase: quick-261209-tzf
verified: 2026-12-09T00:00:00Z
status: passed
score: 7/7 must-haves verified
behavior_unverified: 0
overrides_applied: 0
---

# Quick Task 261209-tzf: Receitas recorrentes junto com Contas fixas — Verification Report

**Task Goal:** Permitir cadastrar RECEITAS recorrentes (Casa) junto com as Contas fixas via migração aditiva (campo `direcao` DESPESA/RECEITA), geração mensal que cria ENTRADA PAGO idempotente para receitas, form com toggle Despesa/Receita, tela em duas seções, e spec.md aditivo — sem quebrar despesas/parcelamento.
**Verified:** 2026-12-09
**Status:** passed
**Re-verification:** No — initial verification

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | Toda conta fixa já existente continua sendo DESPESA após a migração (zero quebra) | ✓ VERIFIED | `migration.sql`: `ADD COLUMN "direcao" "DirecaoFixa" NOT NULL DEFAULT 'DESPESA'` — aditivo, sem DROP/TRUNCATE. `schema.prisma:227` campo `direcao DirecaoFixa @default(DESPESA)`. |
| 2 | Usuário cadastra uma 'Receita recorrente' escolhendo o tipo Receita | ✓ VERIFIED | `FixedAccountSheet.tsx:257-278` controle segmentado via `Controller name="direcao"` com botões DESPESA/RECEITA; zod `schema.ts:22` `z.enum(['DESPESA','RECEITA']).default('DESPESA')`. |
| 3 | Ao gerar as contas do mês, cada receita vira Transaction ENTRADA status PAGO no dia escolhido | ✓ VERIFIED | `geracao-mensal.ts:300` `montarLinhaPorDirecao(conta.direcao)` → RECEITA retorna `{type:'ENTRADA', status:'PAGO'}` (l.169-172); `transaction.create` usa `type/status` derivados, `date=dueDate=vencimento` (l.344-345). |
| 4 | A receita entra no 'dinheiro do mês' (soma ENTRADA) e aparece em Lançamentos | ✓ VERIFIED | Gera uma Transaction `type:'ENTRADA'` real (Casa, `empresaId:null`), categoria via `conta.categoryId ?? categoria.id` (l.349). ENTRADA é somada no dinheiro do mês e listada como qualquer lançamento (nenhum filtro a exclui). |
| 5 | A receita NÃO aparece em 'A pagar', bloco 'Contas fixas' nem calendário (todos filtram SAIDA) | ✓ VERIFIED | `a-pagar/_lib/service.ts:32` `type:'SAIDA'`; `calendario/_lib/service.ts:41` `type:'SAIDA'`; bloco: `getEmAbertoCasa` (service.ts:331) e `getContasFixasLancamentosMes` (service.ts:395) ambos `type:'SAIDA'`. ENTRADA não vaza. |
| 6 | Re-gerar o mês não duplica a receita (@@unique fixedAccountId+dueDate) | ✓ VERIFIED | `schema.prisma:152` `@@unique([fixedAccountId, dueDate])` intacto; receita grava `dueDate=vencimento` mesmo sendo PAGO (l.345); double-tap cai no `catch` P2002 → `continue` (l.356-364). |
| 7 | A tela Contas fixas mostra duas seções: Contas fixas e Receitas recorrentes | ✓ VERIFIED | `ContasFixasTabContent.tsx:44-45` separa `despesas`/`receitas` por `direcao`; renderiza duas seções (l.70 despesas, l.81 título "Receitas recorrentes", l.87-92 tabela+botão com `direcao="RECEITA"`). |

**Score:** 7/7 truths verified (0 present, behavior-unverified)

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `prisma/schema.prisma` | Enum DirecaoFixa + campo direcao default DESPESA | ✓ VERIFIED | enum `DirecaoFixa {DESPESA,RECEITA}` (l.213), campo l.227, `@@unique` l.152. |
| `prisma/migrations/20261210004315_.../migration.sql` | Migração aditiva | ✓ VERIFIED | CREATE TYPE + ADD COLUMN DEFAULT, sem DROP/data loss. |
| `visao-geral/_lib/geracao-mensal.ts` | ENTRADA/PAGO para RECEITA | ✓ VERIFIED | `montarLinhaPorDirecao` + ramo receita byte-separado; despesa/parcelamento intactos. |
| `visao-geral/_lib/geracao-mensal.test.ts` | Testes puros da direção | ✓ VERIFIED | 3 casos (DESPESA, RECEITA, default seguro) l.270-293. |
| `contas-fixas/_lib/schema.ts` | direcao no zod default DESPESA | ✓ VERIFIED | l.22. |
| `contas-fixas/_components/FixedAccountSheet.tsx` | Toggle + esconde parcelamento/a-definir | ✓ VERIFIED | toggle l.257; `ehReceita` esconde parcelado/a-definir; força FIXA+isVariableAmount=false l.178-182. |
| `contas-fixas/_components/FixedAccountTable.tsx` | Serve despesa e receita | ✓ VERIFIED | prop `direcao`, "Recebe dia X" l.63, sem selo débito l.65, empty state próprio l.37. |
| `contas-fixas/_components/NewEntityButtons.tsx` | Botão com direção | ✓ VERIFIED | prop `direcao`, rótulo "Nova receita recorrente" l.26. |
| `lancamentos/_components/ContasFixasTabContent.tsx` | Duas seções | ✓ VERIFIED | l.44-95. |
| `spec.md` | Item aditivo Receitas recorrentes | ✓ VERIFIED | l.107 descreve receitas recorrentes, sem remoção. |

### Key Link Verification

| From | To | Via | Status |
|------|----|----|--------|
| FixedAccountSheet | schema.ts | form submete `direcao` validado | ✓ WIRED |
| geracao-mensal.ts | schema.prisma | lê `FixedAccount.direcao`, cria ENTRADA/PAGO | ✓ WIRED |
| ContasFixasTabContent | FixedAccountTable | separa por `direcao`, duas tabelas | ✓ WIRED |

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| Testes verdes (inclui montarLinhaPorDirecao) | `npx vitest run` | 600/600 passed (50 files) | ✓ PASS |
| Build sem --turbopack compila | `npx prisma generate && rm -rf .next && npx next build` | build limpo, sem erro de tipo | ✓ PASS |
| Migração aditiva (sem data loss) | leitura do migration.sql | CREATE TYPE + ADD COLUMN DEFAULT, 0 DROP | ✓ PASS |

### Requirements Coverage

| Requirement | Source Plan | Status | Evidence |
|-------------|-------------|--------|----------|
| FIXA-01 | 261209-tzf-PLAN | ✓ SATISFIED | Receita recorrente cadastrável junto das contas fixas, geração ENTRADA/PAGO idempotente, duas seções — todas as truths verificadas. |

### Anti-Patterns Found

Nenhum. Sem markers TBD/FIXME/XXX/TODO introduzidos; nenhum stub/placeholder; ramo receita produz dados reais (Transaction ENTRADA no banco).

### Human Verification Required

Nenhum item bloqueante. O teste manual descrito no SUMMARY (cadastrar receita → gerar mês → conferir em Lançamentos / ausência em A pagar / não duplica ao re-gerar) é confirmação de UX opcional — toda a lógica subjacente está verificada automaticamente (geração ENTRADA/PAGO, idempotência via @@unique+P2002, filtros SAIDA nos leitores).

### Gaps Summary

Nenhum gap. Os sete must-haves estão verificados no código: migração aditiva confirmada no SQL (sem perda de dados), geração mensal cria ENTRADA/PAGO com date=dueDate para idempotência e categoryId com fallback, função pura testada, form com toggle escondendo parcelamento/a-definir, tela em duas seções, spec.md aditivo. Isolamento da ENTRADA garantido por leitura: a-pagar, calendário e ambos os leitores do bloco Contas fixas filtram `type:'SAIDA'`. 600/600 testes e build (sem --turbopack) verdes.

---

_Verified: 2026-12-09_
_Verifier: Claude (gsd-verifier)_
