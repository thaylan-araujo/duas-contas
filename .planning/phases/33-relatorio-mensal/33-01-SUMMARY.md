---
phase: 33-relatorio-mensal
plan: 01
subsystem: database
tags: [relatorio, evolucao-mensal, date-fns, prisma, vitest, pt-BR]

# Dependency graph
requires:
  - phase: visao-geral
    provides: getTotalEntradas / getTotalSpent (janela de mês + filtros Casa ENTRADA / SAIDA+PAGO, por userId)
  - phase: consolidado
    provides: precedente de aritmética de mês pura com date-fns (projecao.ts/.test.ts)
provides:
  - "Helpers puros montarMesesAte (janela dos últimos N meses até o âncora) + rotuloMesAno ('Mês/AA' pt-BR) em relatorio/_lib/evolucao.ts, testados (vitest node)"
  - "getEvolucaoMensal(userId, nMeses, mesAncora) em relatorio/_lib/service.ts — evolução mensal da Casa { month, entradasCents, despesasCents }[], reusando getTotalEntradas/getTotalSpent"
  - "Tipo PontoEvolucao reaproveitável pelo gráfico (33-02) e página (33-03)"
affects: [33-02, 33-03, relatorio-mensal, grafico-evolucao]

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "Lógica pura de calendário/rótulo isolada em _lib/evolucao.ts, testada no ambiente node (espelha consolidado/_lib/projecao.ts)"
    - "Consulta nova reusa funções já validadas (getTotalEntradas/getTotalSpent) em vez de reimplementar o where — menos risco de divergir da lógica validada"

key-files:
  created:
    - src/app/(authed)/relatorio/_lib/evolucao.ts
    - src/app/(authed)/relatorio/_lib/evolucao.test.ts
    - src/app/(authed)/relatorio/_lib/service.ts
  modified: []

key-decisions:
  - "Rota de MÁXIMO reuso: getEvolucaoMensal chama getTotalEntradas/getTotalSpent uma vez por mês (Promise.all) em vez de 1 query agregada — evita reimplementar janela/filtros já testados"
  - "date-fns format('MMM/yy', ptBR) já devolve 'dez/26' sem ponto; mantido .replace('.', '') como normalização defensiva"
  - "montarMesesAte valida mesAncora com o mesmo monthRegex das funções existentes e lança 'Formato de mês inválido' (T-33-02)"

patterns-established:
  - "Helpers de calendário/rótulo do Relatório vivem em relatorio/_lib/evolucao.ts (puros, testados); service.ts só orquestra Prisma/reuso"

requirements-completed: [VISFID-05]

# Metrics
duration: 8min
completed: 2026-12-08
status: complete
---

# Phase 33 Plan 01: Relatório mensal — camada de dados Summary

**getEvolucaoMensal (evolução mensal da Casa dos últimos N meses, reusando getTotalEntradas/getTotalSpent) + helpers puros testados de janela de meses e rótulo "Mês/AA" pt-BR via date-fns**

## Performance

- **Duration:** ~8 min
- **Tasks:** 2
- **Files created:** 3

## Accomplishments
- `montarMesesAte(mesAncora, nMeses)` — lista cronológica dos últimos N meses até o âncora (mais antigo → âncora), virada de ano via date-fns, 'YYYY-MM' zero-padded, clamp N≥1, mês inválido lança erro.
- `rotuloMesAno(month)` — rótulo "Mês/AA" pt-BR (ex.: 2026-12 → 'dez/26').
- `getEvolucaoMensal(userId, nMeses=6, mesAncora?)` — `{ month, entradasCents, despesasCents }[]`, Casa-only (empresaId null), receita = ENTRADA, despesa = SAIDA+PAGO, reusando as funções validadas de visao-geral e escopado por userId (IDOR).
- 9 testes vitest (node) cobrindo ordem/tamanho da janela, virada de ano, zero-padding, rótulo pt-BR e mês inválido.

## Task Commits

1. **Task 1 (RED): testes falhos dos helpers puros** - `41309da` (test)
2. **Task 1 (GREEN): evolucao.ts (montarMesesAte + rotuloMesAno)** - `23ebb1a` (feat)
3. **Task 2: getEvolucaoMensal em service.ts** - `57af981` (feat)

_TDD: Task 1 seguiu RED → GREEN (sem refactor necessário — código já limpo)._

## Files Created/Modified
- `src/app/(authed)/relatorio/_lib/evolucao.ts` - Helpers PUROS da janela de meses + rótulo "Mês/AA" pt-BR; tipo PontoEvolucao.
- `src/app/(authed)/relatorio/_lib/evolucao.test.ts` - Testes vitest (node) dos helpers puros.
- `src/app/(authed)/relatorio/_lib/service.ts` - getEvolucaoMensal (única consulta nova do Relatório; reuso de getTotalEntradas/getTotalSpent).

## Decisions Made
- Rota de máximo reuso (chamadas por mês via Promise.all) em vez de 1 query agregada — espelha exatamente a lógica validada, sem tocar schema.
- `.replace('.', '')` em rotuloMesAno como normalização defensiva (a versão atual do date-fns já devolve 'dez/26' sem ponto).

## Deviations from Plan

None - plan executed exactly as written.

## Issues Encountered
None.

## TDD Gate Compliance
- RED: `41309da` (test) — teste falhou por módulo inexistente antes da implementação.
- GREEN: `23ebb1a` (feat) — 9 testes passaram.
- REFACTOR: não necessário.

## User Setup Required
None - sem configuração de serviço externo; nenhum pacote novo (date-fns/vitest/prisma já são dependências).

## Next Phase Readiness
- Camada de dados pronta: 33-02 (gráfico de evolução) e 33-03 (página) só consomem getEvolucaoMensal + rotuloMesAno/PontoEvolucao.
- Sem componente/página ainda (intencional — fatias 33-02/33-03).

## Self-Check: PASSED
- FOUND: src/app/(authed)/relatorio/_lib/evolucao.ts
- FOUND: src/app/(authed)/relatorio/_lib/evolucao.test.ts
- FOUND: src/app/(authed)/relatorio/_lib/service.ts
- FOUND commit: 41309da (test RED)
- FOUND commit: 23ebb1a (feat GREEN)
- FOUND commit: 57af981 (feat getEvolucaoMensal)
- Build verde; 439/439 testes vitest verdes.

---
*Phase: 33-relatorio-mensal*
*Completed: 2026-12-08*
