---
phase: 29-visao-geral-fiel
plan: 02
subsystem: ui
tags: [react, context, nextjs, tailwind, lucide-react]

# Dependency graph
requires:
  - phase: 10-visao-geral
    provides: NewTransactionButton/TransactionSheet (reuso do "+ Novo lançamento") e HeroPossoGastar/DashboardCards (padrão de card e formatação R$)
provides:
  - "OcultarValoresContext: provider + hook client (useOcultarValores) para o estado 'ocultar valores' do dashboard (começa visível, fallback seguro fora do provider)"
  - "ValorMascaravel: componente client que exibe R$ (formatBRL) ou •••• conforme o estado do olho"
  - "ResumoMesBar: barra de resumo do topo fiel ao print 92 (Receita/Despesa + olho + + Novo lançamento)"
  - "mascara.ts: helper puro textoValorMascaravel + MASCARA_VALOR (testável em vitest node)"
affects: [29-04 (recomposição da page.tsx que monta o provider embrulhando barra+cards e renderiza ResumoMesBar)]

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "Contexto client com default funcional (não null) → consumidores fora do provider recebem fallback seguro sem lançar"
    - "Valor monetário mascarável: lógica de máscara extraída em helper puro (mascara.ts) para poder ser testada no vitest node (sem jsdom); o componente React só renderiza o resultado"

key-files:
  created:
    - "src/app/(authed)/visao-geral/_components/OcultarValoresContext.tsx"
    - "src/app/(authed)/visao-geral/_components/ValorMascaravel.tsx"
    - "src/app/(authed)/visao-geral/_components/ResumoMesBar.tsx"
    - "src/app/(authed)/visao-geral/_components/mascara.ts"
    - "src/app/(authed)/visao-geral/_components/mascara.test.ts"
  modified: []

key-decisions:
  - "Máscara de valores = string de bullets '••••' (MASCARA_VALOR), consistente em todos os valores."
  - "Sem persistência do estado 'ocultar valores' (discrição permitida pela 29-UI-SPEC §2); começa sempre visível."
  - "TDD adaptado à infra existente: a parte testável (decisão visível/oculto) foi extraída para um helper puro (mascara.ts) e coberta em mascara.test.ts; o render React é verificado por npm run build (vitest é env node, sem jsdom/@testing-library, e proibido adicionar pacotes — threat T-29-SC)."

patterns-established:
  - "Contexto 'ocultar valores' com default funcional como fallback seguro fora do provider"
  - "ValorMascaravel repassa className para preservar tamanho/cor/fonte do valor no contexto onde for usado"

requirements-completed: [VISFID-03]

# Metrics
duration: ~40min
completed: 2026-12-08
status: complete
---

# Phase 29 Plan 02: Barra de resumo do topo + ocultar valores Summary

**ResumoMesBar fiel ao print 92 (Receita/Despesa à esquerda, olho + "+ Novo lançamento" à direita) com mecanismo client de ocultar valores (OcultarValoresContext + ValorMascaravel) que mascara os R$ por `••••`.**

## Performance

- **Duration:** ~40 min (maior parte gasta contornando flakiness do Turbopack/filesystem lento no build)
- **Tasks:** 2
- **Files modified:** 5 criados (3 componentes + helper + teste)

## Accomplishments
- `OcultarValoresContext` (provider + `useOcultarValores`): estado client do olho compartilhado no dashboard; começa **visível**; default funcional serve de **fallback seguro** fora do provider (não lança) — contrato para 29-04.
- `ValorMascaravel`: exibe `formatBRL(cents)` quando visível e `••••` quando oculto, repassando `className` para preservar tamanho/cor/fonte.
- `ResumoMesBar`: cartão branco `rounded-card` largura total, sem sombra — "Receita mensal" (`text-positive`) + "Despesa mensal" (`text-warning`, tinta de alerta) à esquerda; olho (`Eye`/`EyeOff`, ≥44px) + `NewTransactionButton` (reuso do `TransactionSheet`) à direita.
- `mascara.ts` + `mascara.test.ts`: lógica pura da máscara, coberta por teste (3 casos).

## Task Commits

1. **Task 1: Contexto 'ocultar valores' + ValorMascaravel + máscara** — `06f2c13` (feat)
2. **Task 2: Barra de resumo do topo (ResumoMesBar)** — `3b08d36` (feat)

_Nota: nenhum arquivo `page.tsx` foi tocado — a montagem na página é a fatia 29-04._

## Files Created/Modified
- `src/app/(authed)/visao-geral/_components/OcultarValoresContext.tsx` - Provider + hook client do estado "ocultar valores" (default funcional = fallback seguro).
- `src/app/(authed)/visao-geral/_components/ValorMascaravel.tsx` - Exibe R$ ou •••• conforme o estado; repassa className.
- `src/app/(authed)/visao-geral/_components/ResumoMesBar.tsx` - Barra do topo (Receita/Despesa + olho + + Novo lançamento).
- `src/app/(authed)/visao-geral/_components/mascara.ts` - Helper puro `textoValorMascaravel` + `MASCARA_VALOR`.
- `src/app/(authed)/visao-geral/_components/mascara.test.ts` - Testes da lógica de máscara (visível/oculto/bullets).

## Decisions Made
- Máscara = `••••` (`MASCARA_VALOR`), consistente em todos os valores.
- Receita em `text-positive`, Despesa em `text-warning` (tinta de alerta como no print 92) — tokens existentes, nenhuma cor nova.
- Sem persistência do toggle (discrição da 29-UI-SPEC §2); começa visível.
- TDD adaptado: a infra de teste é `vitest` com `environment: node` e include só `*.test.ts` — não há jsdom/@testing-library e adicionar pacotes é proibido (threat T-29-SC). A parte unit-testável (decisão de máscara) foi isolada em `mascara.ts` e coberta por teste puro; o render React é verificado pelo `npm run build` (gate automático da própria Task 2) e pela verificação manual em 29-04.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] TDD sem infra de teste de componente — extração de helper puro**
- **Found during:** Task 1 (planejada como `tdd="true"`)
- **Issue:** As tasks pedem TDD, mas o projeto não tem infraestrutura para testar componentes React (vitest `environment: node`, include só `src/**/*.test.ts`, sem jsdom/@testing-library). Adicionar essas dependências violaria a restrição "nenhum pacote novo" (threat T-29-SC) e o escopo "só apresentação".
- **Fix:** Isolei a única lógica unit-testável sem DOM (a escolha entre valor formatado e máscara) num helper puro `mascara.ts` e escrevi `mascara.test.ts` (RED/GREEN honrado para essa parte). O comportamento de render dos componentes client é verificado pelo `npm run build` verde (gate da Task 2) e será validado manualmente em 29-04.
- **Files modified:** src/app/(authed)/visao-geral/_components/mascara.ts, mascara.test.ts
- **Verification:** `npx vitest run` → 420 passed (417 baseline + 3 novos); `npm run build` → exit 0.
- **Committed in:** 06f2c13 (Task 1 commit)

---

**Total deviations:** 1 auto-fixed (1 blocking/infra)
**Impact on plan:** Adaptação ao ambiente de teste existente; nenhum pacote novo, nenhum desvio de escopo. Todos os `must_haves` e gates grepáveis do plano foram atendidos.

## Issues Encountered
- **Turbopack/filesystem lento:** O `npm run build` falhou duas vezes de forma transitória — primeiro com `ENOENT pages-manifest.json` (artefato `.next` velho) e depois com um panic interno do Turbopack (`inner_of_uppers_lost_follower`) após `rm -rf .next` num filesystem lento (o próprio Next avisa "Slow filesystem detected"). O primeiro build já havia compilado e type-checado com sucesso; um build limpo final passou (exit 0) com a rota `/visao-geral` gerada normalmente. Causa = flakiness de ambiente, não do código. Confirmado adicionalmente por `npx tsc --noEmit` sem erros nos arquivos desta fatia.
- **Erros de tipo pré-existentes (fora de escopo):** `npx tsc --noEmit` reporta erros em `src/app/(authed)/lancamentos/_lib/lista-visual.test.ts` (arquivo de teste não tocado por esta fatia; o build do Next exclui `*.test.ts` do type-check). Registrado como pré-existente, não corrigido (fora de escopo).

## User Setup Required
None - no external service configuration required.

## Next Phase Readiness
- Componentes isolados prontos para a recomposição da página em **29-04**: montar `OcultarValoresProvider` embrulhando barra + cards e renderizar `<ResumoMesBar ... />` com `dinheiroMesCents`/`totalSpentCents`/`categories`/`empresaIdContexto` vindos do loader.
- `ValorMascaravel` é seguro fora do provider, então componentes ainda não migrados não quebram durante a transição.
- Nenhum bloqueador.

## Known Stubs
None - os componentes recebem todos os dados por prop (ligação real em 29-04, conforme o plano). Não há valores hardcoded fluindo para a UI.

## Self-Check: PASSED

Arquivos criados confirmados em disco:
- src/app/(authed)/visao-geral/_components/OcultarValoresContext.tsx
- src/app/(authed)/visao-geral/_components/ValorMascaravel.tsx
- src/app/(authed)/visao-geral/_components/ResumoMesBar.tsx
- src/app/(authed)/visao-geral/_components/mascara.ts
- src/app/(authed)/visao-geral/_components/mascara.test.ts

Commits confirmados: 06f2c13 (Task 1), 3b08d36 (Task 2).

---
*Phase: 29-visao-geral-fiel*
*Completed: 2026-12-08*
