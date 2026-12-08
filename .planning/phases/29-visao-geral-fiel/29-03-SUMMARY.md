---
phase: 29-visao-geral-fiel
plan: 03
subsystem: visao-geral (dashboard)
tags: [ui, recharts, dashboard, apresentacao, pt-BR]
requires:
  - "29-01: CardColapsavel (wrapper card colapsável)"
  - "29-02: ValorMascaravel + OcultarValoresContext (ocultar valores)"
  - "getCategorySpending / loadDashboardData (categorySpending, já desc)"
provides:
  - "MaioresGastosCard (client): card 'Maiores gastos' com donut recharts + lista valor/%/cor"
  - "maiores-gastos.ts: preparo PURO (cor estável, % parte/total, cauda 'Outros')"
affects:
  - "29-04 (recomposição da página /visao-geral) montará este card"
tech-stack:
  added: []
  patterns:
    - "recharts em Client Component (PieChart/Pie/Cell/Tooltip) — padrão do projeto"
    - "lógica de apresentação pura extraída p/ .test.ts (ambiente node), React fica no .tsx"
    - "paleta de cores como array local de hex (sem token novo no CSS) — igual PACE_FILL"
key-files:
  created:
    - "src/app/(authed)/visao-geral/_components/MaioresGastosCard.tsx"
    - "src/app/(authed)/visao-geral/_components/maiores-gastos.ts"
    - "src/app/(authed)/visao-geral/_components/maiores-gastos.test.ts"
  modified: []
decisions:
  - "TDD feito sobre a lógica PURA de preparo (prepararMaioresGastos/percentual/Outros) em ambiente node — o projeto não tem jsdom/testing-library e vitest.config é node-only por decisão de validação; introduzir DOM seria mudança arquitetural fora de escopo."
  - "Paleta local de 6 hex derivada dos tokens da marca (azul + neutros) + cinza p/ 'Outros'; cor estável por índice (paleta[i % len]). Nenhum token de cor novo no globals.css."
  - "Agrupamento da cauda em 'Outros' ligado (top 6), preservando a soma = total (a linha 'Outros' carrega o resto). maxVisiveis<=0 desliga."
  - "Link discreto 'Ver relatório completo' → /planejamento via acao do CardColapsavel."
metrics:
  duration: "~6min"
  completed: "2026-12-08"
  tasks: 1
  files: 3
status: complete
---

# Phase 29 Plan 03: Maiores gastos (rosca + lista) Summary

Card **"Maiores gastos"** (`MaioresGastosCard`) fiel ao print 93: rosca (donut) recharts `PieChart` com `innerRadius` + lista das top categorias (ponto colorido + nome + valor R$ mono mascarável + % cinza), com cor estável por categoria. SÓ apresentação — `categorySpending` chega pronto e ordenado desc do loader; o único "cálculo" é o % parte/total feito em memória para exibição.

## O que foi construído

- **`maiores-gastos.ts`** — preparo PURO (em memória, só p/ exibição), testável no ambiente `node`:
  - `somaTotalCents`, `percentual` (parte/total inteiro, total 0 → 0).
  - `prepararMaioresGastos(categorias, maxVisiveis=6)` — mantém a ordem desc que já vem do loader, atribui cor estável por índice (`PALETA_MAIORES_GASTOS[i % len]`), calcula o %, e agrupa a cauda em **"Outros"** quando passa de `maxVisiveis` (a soma das linhas exibidas continua igual ao total; `maxVisiveis<=0` desliga). NÃO recalcula gasto.
  - `PALETA_MAIORES_GASTOS` (6 hex: azul da marca + neutros), `COR_OUTROS` (#5B6675), `ROTULO_OUTROS`, `ID_OUTROS` — array local, nenhum token novo no CSS.
- **`MaioresGastosCard.tsx`** (`'use client'`) — consome `prepararMaioresGastos` e renderiza:
  - dentro de `CardColapsavel titulo="Maiores gastos"` com `acao` = link discreto "Ver relatório completo" → `/planejamento` (≥44px);
  - a rosca: `ResponsiveContainer` → `PieChart` → `Pie` (`innerRadius={60}`, `outerRadius={90}`, `paddingAngle={1}`) com um `Cell` por linha (cor da paleta) + `Tooltip` (`formatBRL`);
  - a lista (`<ul>`): por linha, ponto colorido (`aria-hidden`) + nome (`truncate`) + valor via `ValorMascaravel` (font-mono, respeita o olho) + `%` (xs cinza);
  - estado vazio: `Nenhum gasto neste mês ainda.` (pt-BR) sem a rosca.
- **`maiores-gastos.test.ts`** — 10 testes (soma, percentual, ordem/cor/%, total intacto, vazio, agrupamento "Outros" preservando total, desligar agrupamento).

Recebe os dados por prop (`categorias: categorySpending`) — NÃO busca dado próprio. A montagem na página é a fatia 29-04. `page.tsx` NÃO foi tocado.

## Verificação

- **`npm run build`**: verde. `/visao-geral` compila (146 kB) com o novo client component; sem erro de tipo/import.
- **`npx vitest run`**: verde — **430/430 testes, 37 arquivos** (inclui os 10 novos de `maiores-gastos.test.ts`). Nenhum teste de `_lib` tocado.
- **Gates grepáveis** (em `MaioresGastosCard.tsx`): `PieChart` ✓, `innerRadius` ✓, `CardColapsavel` ✓, `ValorMascaravel` ✓, `'use client'` ✓. Arquivo com 104 linhas (≥40, contém `PieChart`).

## Deviations from Plan

**1. [Rule 3 - Blocking issue] TDD de apresentação via lógica pura em ambiente node**
- **Encontrado durante:** Task 1 (a task é `tdd="true"`).
- **Situação:** O projeto não tem jsdom/happy-dom nem @testing-library/react, e `vitest.config.ts` é `environment: 'node'` com `include: ['src/**/*.test.ts']` — por decisão de validação (03-VALIDATION.md). Testar o render React exigiria introduzir DOM/testing-library, o que é mudança arquitetural (Rule 4) e está fora de escopo ("SÓ apresentação; não mudar schema/config").
- **Decisão:** Extraí o preparo de apresentação (cor estável, % parte/total, cauda "Outros") para `maiores-gastos.ts` e cobri com `maiores-gastos.test.ts` (node, no mesmo espírito de `mascara.test.ts`). O ciclo RED/GREEN cobriu a lógica; o `.tsx` consome essa lógica e é validado pelo `npm run build`. Nenhuma dependência nova.
- **Arquivos:** `maiores-gastos.ts`, `maiores-gastos.test.ts`.
- **Commit:** 1c26daa.

Nenhuma outra deviação — o restante do plano foi executado como escrito.

## Known Stubs

Nenhum. O card recebe `categorySpending` real por prop (a wiring na página é 29-04, conforme o plano). Não há dado mock nem placeholder embutido.

## TDD Gate Compliance

A task é `tdd="true"`. O ciclo foi aplicado à lógica pura de apresentação (ambiente node, única forma testável sem mudança arquitetural): teste escrito + implementação da lógica pura, verificado verde (10/10). O componente React é verificado por `npm run build`. Observação: por ser uma task única commitada atomicamente (plano pede commit único `feat(29-03)`), o teste e a implementação estão no mesmo commit `feat`, não em commits `test`/`feat` separados.

## Self-Check: PASSED

- FOUND: src/app/(authed)/visao-geral/_components/MaioresGastosCard.tsx
- FOUND: src/app/(authed)/visao-geral/_components/maiores-gastos.ts
- FOUND: src/app/(authed)/visao-geral/_components/maiores-gastos.test.ts
- FOUND: commit 1c26daa
