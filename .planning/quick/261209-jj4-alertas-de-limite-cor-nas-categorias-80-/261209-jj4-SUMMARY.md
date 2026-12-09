---
phase: quick-261209-jj4
plan: 01
subsystem: planejamento / visao-geral (Casa)
status: complete
tags: [alertas, limites, cor-por-faixa, tdd, pt-br]
requires:
  - computeCategoriaStatus (pct já capado em 100)
  - variavelCategorias entregue pelo loader da Visão Geral
provides:
  - faixaLimite(status) + LIMIAR_ALERTA (função pura)
  - cor por faixa (ok/alerta/estouro) na lista de Limites e no bloco Variável
  - card "Atenção aos limites" na Visão Geral da Casa
affects:
  - src/app/(authed)/planejamento/_lib/acompanhamento.ts
  - src/app/(authed)/planejamento/_components/CategoriaTetoList.tsx
  - src/app/(authed)/visao-geral/_components/VariavelCategoryChart.tsx
  - src/app/(authed)/visao-geral/_components/AvisoLimites.tsx
  - src/app/(authed)/visao-geral/page.tsx
  - spec.md
tech-stack:
  added: []
  patterns:
    - Função pura testável (vitest) como fonte única da faixa de cor
    - Cores só via tokens do tema (casa/warning/destructive), nada de hex novo
    - Server Component que retorna null quando não há conteúdo (não ocupa espaço)
key-files:
  created:
    - src/app/(authed)/visao-geral/_components/AvisoLimites.tsx
  modified:
    - src/app/(authed)/planejamento/_lib/acompanhamento.ts
    - src/app/(authed)/planejamento/_lib/acompanhamento.test.ts
    - src/app/(authed)/planejamento/_components/CategoriaTetoList.tsx
    - src/app/(authed)/visao-geral/_components/VariavelCategoryChart.tsx
    - src/app/(authed)/visao-geral/page.tsx
    - spec.md
decisions:
  - faixaLimite reaproveita o pct de computeCategoriaStatus (não recalcula)
  - LIMIAR_ALERTA=80 inclusivo; pct>=100 = estourou (gasto igual ao teto já conta como estouro, conforme requisito escrito)
  - VariavelCategoryChart passa a usar faixaLimite como fonte única da faixa (classifyVariavelPace/variavel-pace preservados, só não usados mais aqui)
  - AvisoLimites retorna null quando não há alerta → some sozinho, sem condicional na page
metrics:
  duration: ~6 min
  completed: 2026-12-09
  tasks: 3
  files: 6
---

# Phase quick-261209-jj4 Plan 01: Alertas de limite (cor nas categorias ≥80%) Summary

Transforma o "% do teto já gasto" em aviso visível na Casa: a categoria variável fica **amarela ao passar de 80%** e **vermelha ao estourar (≥100%)** na lista de Limites e no bloco Variável, e a Visão Geral ganha um card **"Atenção aos limites"** no topo que lista só as categorias em alerta/estouro (some quando não há nenhuma). Tudo via função pura `faixaLimite` reusando o `pct` já calculado — nenhum cálculo novo, nenhum bloqueio de lançamento.

## O que foi feito

### Task 1 — `faixaLimite` (TDD RED→GREEN)
- `acompanhamento.test.ts`: novo bloco `describe('faixaLimite (alertas de limite)')` com os 5 casos (sem teto, tranquilo, limiar 80% inclusivo, perto do teto, estourou com restante zero e negativo). Objetos `CategoriaStatus` construídos à mão — não acopla o teste à derivação do pct. Testes pré-existentes intocados.
- `acompanhamento.ts` (seção D-03, após `computeCategoriaStatus`): exporta `type FaixaLimite = 'ok' | 'alerta' | 'estourou'`, `LIMIAR_ALERTA = 80` e `faixaLimite(status)`. Regra: sem teto/pct null → `ok`; pct ≥ 100 → `estourou`; pct ≥ 80 → `alerta`; senão `ok`. Função pura, JSDoc deixa claro que é só referência e reusa o pct (já capado em 100).

### Task 2 — Cor por faixa nos dois componentes
- `CategoriaTetoList.tsx` (Server Component): importa `faixaLimite`, calcula `faixa = faixaLimite(status)` por categoria. Substitui a lógica binária (`estourou → text-warning`) por três faixas — valor "gastei X de Y": `text-text-primary`/`text-warning`/`text-destructive`; barra: `bg-casa`/`bg-warning`/`bg-destructive`. `width: status.pct%` e tudo o mais (editor inline, readOnly, ordenação) inalterado.
- `VariavelCategoryChart.tsx` (Client/Recharts): troca `classifyVariavelPace` por `faixaLimite(cat.status)` como fonte única da faixa; `FAIXA_FILL` mapeia `ok→casa / alerta→warning / estouro→destructive`. Fill usado no `<Cell>` e no ponto da legenda textual. Eixos, ReferenceLine, LabelList, rótulo "gasto / limite" e tooltip mantidos. `variavel-pace.ts` e seu teste preservados (só não são mais importados aqui).

### Task 3 — Card `AvisoLimites` + spec.md
- `AvisoLimites.tsx` (novo, Server Component): recebe `categorias: CategoriaAcompanhamento[]`, filtra as de faixa `alerta`/`estouro`, ordena por pct desc. Lista vazia → `return null` (não ocupa espaço). Senão, `<section>` padrão de card com título "Atenção aos limites" e `<ul>` "Nome pct%", com `· estourou` e `text-destructive` no estouro, `text-warning` no alerta.
- `page.tsx`: importa e renderiza `AvisoLimites` como 1º item da coluna Casa (dentro de `div.mb-6.break-inside-avoid`), antes do "Posso gastar", passando `variavelCategorias`. Sem condicional extra (o null resolve). Ramo empresa intocado.
- `spec.md`: bullet aditivo "Alertas de limite (atualizado 09/12/2026)" logo após o bullet do teto mensal, na seção "### 3. Planejamento e semanas (Casa)". Nenhuma seção reescrita.

## Deviations from Plan

None - plan executed exactly as written.

## Verification

- `npx vitest run` → 550 testes verdes (46 arquivos), incluindo os 5 novos de `faixaLimite`.
- `npx prisma generate && rm -rf .next && npx next build` → build de produção passou (sem `--turbopack`).
- Cores só via tokens do tema (`casa`/`warning`/`destructive`), legíveis no claro e no escuro (pares em globals.css); nenhum hex novo.
- "Posso gastar"/hero, limites salvos e ausência de bloqueio de lançamento intactos — nada neles foi editado. Sem migration, sem apagar dados. `variavel-pace.ts` e seu teste preservados.

## Self-Check: PASSED

Arquivos (7/7) e commits (4/4) confirmados:
- test 3e6d9dd · feat e023d54 · feat b84aef3 · feat 74d7430
