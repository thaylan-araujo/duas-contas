---
phase: 13-parcelamentos
plan: 01
subsystem: visao-geral / geração mensal
tags: [parcelamento, geracao-mensal, prisma, tdd, pure-helpers]
requires:
  - prisma/schema.prisma (FixedAccount.recorrencia/totalParcelas/parcelaInicioMonth/local)
provides:
  - "helpers puros: mesesEntre / parcelaNumero / mesFinal / formatarMesAno"
  - "decidirLinhaDoMes (gate FIXA/PARCELADA + STOP + rótulo N/total)"
  - "branch PARCELADA em gerarContasDoMesService"
affects:
  - "geração mensal das contas fixas (visao-geral)"
tech-stack:
  added: []
  patterns:
    - "date-fns parse('yyyy-MM') + differenceInCalendarMonths/addMonths (sem aritmética manual de mês)"
    - "decisão pura isolada do Prisma, testada via Vitest (mesmo estilo de fixasFaltandoGerar/valorLinhaGerada)"
key-files:
  created: []
  modified:
    - src/app/(authed)/visao-geral/_lib/geracao-mensal.ts
    - src/app/(authed)/visao-geral/_lib/geracao-mensal.test.ts
decisions:
  - "Branch PARCELADA extraída como decisão PURA decidirLinhaDoMes — permite provar o STOP sem tocar Prisma, e mantém o loop do service fino"
  - "Decisão tomada ANTES do trabalho no banco (estimativa/categoria) — uma PARCELADA fora de faixa dá continue sem nenhuma query"
metrics:
  duration: ~8min
  completed: 2026-11-30
status: complete
---

# Phase 13 Plan 01: Fatia 1 — Motor de geração PARCELADA Summary

Enum TipoRecorrencia + 4 campos em FixedAccount (migração aditiva, Task 1 pelo orchestrator) mais 4 helpers puros testados e a branch PARCELADA em `gerarContasDoMesService` que gera a parcela "N/total" só dentro de [1..totalParcelas] e PARA após a última — reusando a idempotência existente, com a branch FIXA byte-idêntica.

## O que foi entregue

- **Task 1 (migração aditiva): feita pelo orchestrator** — enum `TipoRecorrencia { FIXA PARCELADA }` + `recorrencia @default(FIXA)`, `totalParcelas`, `parcelaInicioMonth`, `local` em FixedAccount; migração `add_parcelamento` aplicada e Prisma Client regenerado, commit `80dd34a`. Este executor NÃO rodou migração, NÃO editou `prisma/schema.prisma` e NÃO tocou o banco. Confirmado via `grep` que o schema já contém os campos.
- **Task 2 (helpers puros, TDD):** `mesesEntre`, `parcelaNumero`, `mesFinal`, `formatarMesAno` em `geracao-mensal.ts`, usando date-fns `parse('yyyy-MM')` + `differenceInCalendarMonths`/`addMonths` (sem aritmética manual → virada de ano dez→jan correta). `fixasFaltandoGerar`/`valorLinhaGerada`/`dataVencimentoNoMes` inalterados.
- **Task 3 (branch PARCELADA, TDD):** `decidirLinhaDoMes` (decisão pura FIXA vs PARCELADA, com o STOP e o rótulo `name N/total`) + fiação no loop de `gerarContasDoMesService`. A decisão ocorre ANTES de qualquer query; `continue` quando fora da faixa. Idempotência reusada verbatim (guard + unique(fixedAccountId,dueDate) + catch P2002); `status: EM_ABERTO`, `type: SAIDA`, `empresaId: null`, categoria "Contas fixas" intactos.

## Provas (hard constraints)

- PARCELADA total=6, início '2026-11' → gera "Caldas novas 1/6".."6/6" em 2026-11..2027-04 (n=1..6); **NADA em 2027-05** (n=7) e nada antes de 2026-11. (testes `decidirLinhaDoMes`)
- `parcelaNumero('2026-11','2026-11') === 1` (parcela 1 no mês de início).
- FIXA gera todo mês com `description = conta.name` (teste prova 2026-11 e 2030-07) — branch FIXA byte-idêntica.
- `mesesEntre('2026-12','2027-01') === 1` (virada de ano sem bug); `formatarMesAno('2027-04') === 'abr/2027'`.

## Verificação

- `npx vitest run`: **279 passed** (258 antes + 21 novos; +7 helper-numéricos, +2 formatarMesAno, +5 mesesEntre, +7 gate decidirLinhaDoMes — total de novos distribuídos nas suites do arquivo). Arquivo alvo: 28 tests passed.
- `npx tsc --noEmit`: limpo (exit 0).
- `npm run build`: limpo, sem erros (todas as rotas compilaram; /visao-geral 125 kB).

## Deviations from Plan

**decidirLinhaDoMes (Rule 2 — funcionalidade crítica testável):** O plano manda testar "a função pura de decisão" provando o STOP. Para isso extraí a decisão FIXA/PARCELADA numa função pura exportada `decidirLinhaDoMes` em vez de inlinar a lógica só dentro do service. Isso cumpre literalmente o `<action>` da Task 3 ("adicione um teste de GERAÇÃO para a função pura de decisão") mantendo a decisão testável sem Prisma, e deixa o loop do service fino. A regra de STOP e o rótulo ficam num único lugar puro. Nenhum segundo mecanismo de idempotência foi adicionado; a branch FIXA continua gerando `conta.name` todo mês.

Fora isso: plano executado como escrito.

## Known Stubs

Nenhum. O campo `local` (adicionado pela migração) ainda não é consumido por este motor — é esperado: é entrada para fatias seguintes (exibição/criação da UI de parcelamento), não um stub que impeça o objetivo desta fatia (o motor de geração).

## Self-Check: PASSED

- src/app/(authed)/visao-geral/_lib/geracao-mensal.ts — FOUND
- src/app/(authed)/visao-geral/_lib/geracao-mensal.test.ts — FOUND
- Commit f5ba2aa (test helpers RED) — FOUND
- Commit 863eb55 (feat helpers GREEN) — FOUND
- Commit 2eb1cfc (test branch RED) — FOUND
- Commit 34d93a2 (feat branch GREEN) — FOUND
