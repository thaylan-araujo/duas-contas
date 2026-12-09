---
phase: quick-261209-ju7
verified: 2026-12-09T15:32:00Z
status: passed
score: 5/5 must-haves verified
behavior_unverified: 0
overrides_applied: 0
---

# Quick 261209-ju7: Projeção de fechamento do mês (card na Visão Geral) Verification Report

**Task Goal:** Função pura `projetarFechamento` (gasto variável futuro só no mês atual e diasDecorridos>0; gastoProjetado = jaPago + faltaPagar + futuroVariável; projecao = dinheiroMes − gastoProjetado) com testes; card "Projeção do mês" na coluna Casa da Visão Geral (sinal/cor por valor, nota de instabilidade quando dias<3, texto adaptado p/ mês não-atual, Casa-only); ingredientes reaproveitados do loader + getFaltaPagarCasa (sem query de gasto nova); "hoje" LOCAL; spec.md aditivo; cores via tokens.
**Verified:** 2026-12-09T15:32:00Z
**Status:** passed
**Re-verification:** No — initial verification

## Goal Achievement

### Observable Truths

| #   | Truth | Status | Evidence |
| --- | ----- | ------ | -------- |
| 1 | Na Visão Geral da Casa aparece card "Projeção do mês" estimando o fechamento | ✓ VERIFIED | `page.tsx:205-214` renderiza `<ProjecaoFechamentoCard>` dentro de `{projecao && ...}`, abaixo do "Posso gastar"; card com título "Projeção do mês" (`ProjecaoFechamentoCard.tsx:47`) |
| 2 | No mês corrente/meio do mês, a projeção inclui gasto variável futuro pela média diária | ✓ VERIFIED | Fórmula `projecao-fechamento.ts:61-64` (`mesEhAtual && diasDecorridos>0 ? Math.round(variavelPago/diasDecorridos * (diasNoMes-diasDecorridos)) : 0`); teste "meio do mês" passa (futuro=600_00) |
| 3 | Mês passado/futuro mostra fechamento sem projeção futura (sem "nesse ritmo") | ✓ VERIFIED | `projecao-fechamento.ts:61-64` futuro=0 quando `!mesEhAtual`; teste "mês NÃO atual" passa; card usa frase "{Mês} deve fechar em …" sem "nesse ritmo" (`ProjecaoFechamentoCard.tsx:40-42`) |
| 4 | Projeção >= 0 verde (positive); < 0 vermelho (destructive) | ✓ VERIFIED | `ProjecaoFechamentoCard.tsx:34,38` `corValor = positivo ? 'text-positive' : 'text-destructive'`; sinal à frente do valor absoluto (`:35-37`); nenhum hex no arquivo |
| 5 | diasDecorridos < 3 no mês corrente → nota de estabilidade | ✓ VERIFIED | `ProjecaoFechamentoCard.tsx:44,54-58` `mostrarNotaEstabilidade = mesEhAtual && diasDecorridos < 3` → "A estimativa fica mais precisa com o passar dos dias." |

**Score:** 5/5 truths verified (0 present, behavior-unverified)

### Required Artifacts

| Artifact | Expected | Status | Details |
| -------- | -------- | ------ | ------- |
| `visao-geral/_lib/projecao-fechamento.ts` | Função pura `projetarFechamento` | ✓ VERIFIED | Exporta `projetarFechamento` + `EntradaProjecao`/`ResultadoProjecao`; TS puro (sem Prisma/React); importado e usado no loader (`loader.ts:40-42,195-204`) |
| `visao-geral/_lib/projecao-fechamento.test.ts` | Testes vitest da fórmula | ✓ VERIFIED | 7 testes (meio/início/não-atual/negativo/zero/dias=0/arredondamento); 7/7 PASS |
| `visao-geral/_components/ProjecaoFechamentoCard.tsx` | Card de apresentação | ✓ VERIFIED | Client Component; importado e renderizado em `page.tsx:34,207` |

### Key Link Verification

| From | To | Via | Status | Details |
| ---- | -- | --- | ------ | ------- |
| `loader.ts` | `a-pagar/_lib/service` + `a-pagar` | `getFaltaPagarCasa` + `somaFaltaPagar` | ✓ WIRED | `loader.ts:37-38` importa; `:107` adiciona `getFaltaPagarCasa(userId, month)` ao Promise.all do ramo Casa; `:200` `somaFaltaPagar(faltaPagarLinhas)` — nenhuma query de gasto nova |
| `loader.ts` | `projecao-fechamento.ts` | `projetarFechamento` | ✓ WIRED | `loader.ts:195-204` monta ingredientes e chama `projetarFechamento`; retorna `projecao`/`mesEhAtual`/`diasDecorridos` |
| `page.tsx` | `ProjecaoFechamentoCard.tsx` | render na coluna Casa | ✓ WIRED | `page.tsx:205-214` — render condicionado a `projecao` (Casa-only) |

### Critical Correctness Checks

| Check | Status | Evidence |
| ----- | ------ | -------- |
| Sem double counting (jaPago PAGO vs faltaPagar EM_ABERTO disjuntos) | ✓ VERIFIED | `getTotalSpent` → `status:'PAGO'` (service.ts:70); `getFaltaPagarCasa`/`somaFaltaPagar` → `status:'EM_ABERTO'` (a-pagar/service.ts:33, a-pagar.ts:38). Conjuntos disjuntos. `variavelPagoCents` entra só como TAXA para dias restantes, não re-somado como gasto passado |
| "hoje" LOCAL (não @db.Date UTC) | ✓ VERIFIED | `loader.ts:190-194` usa `new Date()` + `getFullYear/getMonth/getDate` locais; nenhum `getUTC*` nem leitura de data de lançamento |
| Cores via tokens | ✓ VERIFIED | `text-positive`/`text-destructive`/`text-text-secondary`; grep de hex retorna vazio |
| Sign/verde-vermelho correto | ✓ VERIFIED | `positivo = projecaoFechamentoCents >= 0` → verde; `< 0` → vermelho; sinal `+`/`−` à frente do valor absoluto |
| Casa-only | ✓ VERIFIED | `loader.ts:195` `isCasa ? projetarFechamento(...) : null`; ramo empresa devolve `[]`/`null`; `page.tsx:205` `{projecao && ...}` |
| spec.md aditivo | ✓ VERIFIED | `spec.md:156` bullet "Projeção de fechamento (Casa)" (count=1), sem remover conteúdo existente |

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
| -------- | ------- | ------ | ------ |
| Testes da função pura | `npx vitest run projecao-fechamento.test.ts` | 7/7 passed | ✓ PASS |
| Suite completa | `npx vitest run` | 47 files, 557/557 passed | ✓ PASS |
| Build de produção | `npm run build` | exit 0, rota /visao-geral compilada | ✓ PASS |
| Commits existem | `git log --oneline` | 1512e03, a2ca877, 55a5327 presentes | ✓ PASS |

### Anti-Patterns Found

Nenhum. Arquivos tocados sem TBD/FIXME/XXX/TODO/HACK/PLACEHOLDER. Sem stubs, sem query redundante, sem migration.

### Requirements Coverage

| Requirement | Source Plan | Status | Evidence |
| ----------- | ----------- | ------ | -------- |
| QUICK-261209-ju7 | 261209-ju7-PLAN | ✓ SATISFIED | Função pura + testes + card + loader + spec, todos verificados acima |

### Gaps Summary

Nenhum gap. Todos os 5 must-haves observáveis estão verificados com evidência no código; os 3 artefatos existem, são substantivos e estão conectados; os 3 key links estão wired; a disjunção PAGO/EM_ABERTO evita double counting; "hoje" usa relógio local; cores por tokens; build e 557 testes verdes — batendo exatamente a alegação do SUMMARY.

---

_Verified: 2026-12-09T15:32:00Z_
_Verifier: Claude (gsd-verifier)_
