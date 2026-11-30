---
phase: 12
plan: 12-04
subsystem: visao-geral (Casa)
tags: [ui, charts, recharts, uat-refinement]
status: complete
requires:
  - 12-02 (Visão Geral em 3 blocos)
  - 12-03 (aba Limites + tipo VARIAVEL)
provides:
  - VariavelCategoryChart (gráfico de barras por categoria VARIAVEL)
  - WeeklyBarChart reintegrado como único semanal da Visão Geral
affects:
  - src/app/(authed)/visao-geral/page.tsx
tech-stack:
  patterns: [recharts-client-component, pure-classifier-helper]
key-files:
  created:
    - src/app/(authed)/visao-geral/_lib/variavel-pace.ts
    - src/app/(authed)/visao-geral/_lib/variavel-pace.test.ts
    - src/app/(authed)/visao-geral/_components/VariavelCategoryChart.tsx
  modified:
    - src/app/(authed)/visao-geral/page.tsx
    - src/app/(authed)/visao-geral/_components/MetasBloco.tsx
  deleted:
    - src/app/(authed)/visao-geral/_components/CategorySpendingBars.tsx
decisions:
  - Limiar âmbar = 80% do gasto/limite; vermelho = gasto > limite (estourou)
  - Removido o CategorySpendingBars do rodapé (UI-SPEC §5 — no máx. 1 gráfico por categoria)
  - WeeklyBarChart é a ÚNICA representação semanal (sem semanal duplicado)
  - GastoSemanalAuto/CategoriaTetoList preservados em /planejamento para os Lançamentos
metrics:
  tasks: 3
  tests_before: 250
  tests_after: 258
  completed: 2026-11-30
---

# Phase 12 Plan 04: Casa Visão Geral — blocos visuais (gráficos) Summary

Refinamento de UAT da Fase 12: os blocos só-leitura da Visão Geral da Casa
deixaram de ser listas de texto e viraram **gráficos**, reusando os componentes
Recharts que já existiam. Também corrigiu o erro apontado no UAT — o semanal
voltou a ser o **gráfico de barras** (WeeklyBarChart), não os cards de texto
semana-a-semana.

## O que virou gráfico

1. **🛒 Variável — "Por categoria"** → novo `VariavelCategoryChart`: gráfico de
   **barras horizontais**, uma barra por categoria VARIAVEL, ordenada por gasto
   (desc, como já vem do loader), valor rotulado à direita. Cor por **ritmo**
   (`classifyVariavelPace`): **verde** (tranquilo) / **âmbar** (≥80% do limite) /
   **vermelho** (estourou). O limite entra como **linha de referência tracejada**
   e cada linha da legenda textual mostra **"gasto / limite"** (categoria sem
   limite mostra só o gasto + "sem limite"). Mobile-first, pt-BR, R$ via
   `src/lib/format.ts`. Substituiu a lista de texto `CategoriaTetoList`.

2. **📊 Gastos por semana (CORREÇÃO)** → `WeeklyBarChart` (4 semanas). Os cards
   de texto `GastoSemanalAuto` foram removidos da Visão Geral; o gráfico de
   barras do semanal voltou. É a **única** representação semanal da tela.

3. **🎯 Metas** → barras de progresso mais **prominentes** (`h-2` → `h-3`, com
   `overflow-hidden` para o preenchimento respeitar as bordas arredondadas).
   Mantém o estado de **barra vazia tracejada** para metas "sem alvo" (não é
   barra quebrada) e o link **"Ver metas →"**.

4. **📄 Contas** → mantido como **lista** (status + vencimento), conforme pedido.
   Nenhuma alteração.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] Tipagem dos formatters do Recharts**
- **Found during:** Task 2 (build)
- **Issue:** Anotar `(v: number | string)` no `Tooltip.formatter` e `(v: number)`
  no `LabelList.formatter` conflitava com os tipos do Recharts (`ValueType`
  pode ser `undefined`; `LabelFormatter` recebe `RenderableText`).
- **Fix:** Deixei a inferência do Recharts (igual ao padrão do WeeklyBarChart) e
  fiz o cast com `Number(v ?? 0)` dentro do corpo.
- **Files modified:** `VariavelCategoryChart.tsx`
- **Commit:** b1b80a4

**2. [Rule 3 - Blocking] `categorySpending` sem uso**
- **Found during:** Task 2
- **Issue:** Ao remover o `CategorySpendingBars` do rodapé, a variável
  `categorySpending` ficou desestruturada mas sem uso → erro de lint/build.
- **Fix:** Removi `categorySpending` do destructuring do loader na page.
- **Commit:** b1b80a4

**3. [cleanup] Componente órfão removido**
- `CategorySpendingBars.tsx` ficou sem nenhum import após a remoção do rodapé.
  Deletei o arquivo para não deixar código morto (nada mais o referenciava além
  de comentários em outros componentes).

## Hard constraints — conferência

- **Só-leitura:** a page não tem nenhum controle mutante (nenhum form/action/
  onClick/editor inline) — só `Link` de navegação ("Gerir contas", "Definir
  limites", "Ver metas"). Confirmado por grep.
- **"Posso gastar" inalterado:** `possoGastarCents` continua vindo do loader e
  indo direto pro `HeroPossoGastar`. `computeComprometido`/`computePossoGastar`/
  `partition3Blocos` e os leitores R-1 não foram tocados — mudança 100%
  presentacional.
- **Exatamente UM semanal:** só o `WeeklyBarChart` renderiza; `GastoSemanalAuto`
  aparece apenas em comentários. Sem semanal duplicado.
- **Sem nova lib de gráfico:** reusa o Recharts já no `package.json`.
- **Testes + build:** `npx vitest run` = **258/258** (250 base + 8 novos do
  `classifyVariavelPace`). `npm run build` limpo, com apenas os **2 warnings
  pré-existentes** em `TransactionSheet.tsx` (`cn`/`clearErrors` não usados —
  não relacionados a este plano).

## Commits

- `a40415e` feat(12-04): add pure pace classifier for Variável category chart
- `b1b80a4` feat(12-04): turn Casa Visão Geral blocks into charts
- `338691b` feat(12-04): make Metas progress bars more prominent

## Self-Check: PASSED

- FOUND: src/app/(authed)/visao-geral/_lib/variavel-pace.ts
- FOUND: src/app/(authed)/visao-geral/_components/VariavelCategoryChart.tsx
- FOUND commit a40415e, b1b80a4, 338691b
- DELETED (as intended): CategorySpendingBars.tsx
