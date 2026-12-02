---
phase: 16-componentes-microinteracoes
plan: 01
subsystem: ui
tags: [nextjs, tailwind-v4, lucide, vitest, lancamentos]

# Dependency graph
requires:
  - phase: 15-tokens-shell
    provides: tokens de forma (rounded-card/control/item), bg-card/border/text-*, paleta --color-empresa-*(-light)
provides:
  - "lista-visual.ts: funções puras testadas (agruparPorData, ehHoje, calcularTotais, corDaCategoria)"
  - "CategoriaIcone: ícone redondo colorido por categoria (hash determinístico do categoryId)"
  - "Lista de Lançamentos em cartão único: cabeçalho + grupos por data (Hoje destacado) + rodapé Saldo×Previsto"
affects: [17-filtros-busca, lancamentos]

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "Funções puras testadas (ambiente node) para agrupamento/totais/hash de cor, derivadas só dos dados já carregados"
    - "Hash determinístico categoryId→cor com classes Tailwind ESTÁTICAS (nunca interpoladas), espelhando empresa-cores.ts"
    - "Rodapé/agrupamento isolados para a Fase 17 só acrescentar filtros acima, sem reestruturar"

key-files:
  created:
    - "src/app/(authed)/lancamentos/_lib/lista-visual.ts"
    - "src/app/(authed)/lancamentos/_lib/lista-visual.test.ts"
    - "src/app/(authed)/lancamentos/_components/CategoriaIcone.tsx"
  modified:
    - "src/app/(authed)/lancamentos/_components/TransactionList.tsx"
    - "src/app/(authed)/lancamentos/_components/TransactionRow.tsx"

key-decisions:
  - "Hash = soma de char codes mod 5 → paleta fixa (verde/roxo/rosa/ambar/cinza); classes estáticas completas"
  - "Glifo lucide genérico Tag para todas as categorias (ícone aria-hidden; nome fica em texto)"
  - "Agrupamento por dia LOCAL (getFullYear/Month/Date), não UTC, para casar com o fuso do usuário"
  - "Rodapé renderizado como seção isolada (rodapeTotais) + 'Hoje' derivado de ehHoje no cliente"

patterns-established:
  - "lista-visual.ts: lib pura por tela em _lib/ com teste node espelhando selo.test.ts"
  - "CategoriaIcone reutiliza corDaCategoria — fonte única da cor da categoria"

requirements-completed: [VIS-03]

# Metrics
duration: 4min
completed: 2026-12-02
status: complete
---

# Phase 16 Plan 01: Lista em cartão único — grupos por data, ícone de categoria e rodapé Saldo×Previsto

**Lista de Lançamentos transformada em cartão único com subcabeçalhos por data ("Hoje" destacado), ícone redondo colorido por categoria e rodapé Saldo (Σ pago) × Previsto (Σ tudo), tudo derivado de funções puras testadas sobre os lançamentos já carregados — sem query, schema ou cor nova.**

## Performance

- **Duration:** ~4 min
- **Started:** 2026-12-02T10:39:17Z
- **Completed:** 2026-12-02T10:43:02Z
- **Tasks:** 3
- **Files modified:** 5 (3 criados, 2 alterados)

## Accomplishments
- `lista-visual.ts` com 4 funções puras (`agruparPorData`, `ehHoje`, `calcularTotais`, `corDaCategoria`) e 15 testes Vitest (determinismo, ordem, totais, lista vazia, só-paleta).
- `CategoriaIcone` — círculo `rounded-full` 36px, fundo tinta-clara + glifo lucide na cor, derivados de `corDaCategoria`; classes estáticas da paleta existente; decorativo (`aria-hidden`).
- `TransactionList` reestruturado em cartão único (mobile stacked + desktop table, ambos preservados) com cabeçalho do mês, subcabeçalho fino por dia ("Hoje" em destaque), e rodapé Saldo×Previsto em R$ (fonte mono via `formatBRL`).
- `TransactionRow` agora mostra o ícone de categoria no início (mobile) e na célula Categoria (desktop); toda a lógica existente (selo "A pagar/A receber", "Marcar pago", edição/exclusão, `min-h-[44px]`, pílula Casa/Empresa, cores de valor) intacta.

## Task Commits

1. **Task 1 (RED): testes das funções puras** — `b290f90` (test)
2. **Task 1 (GREEN): implementação de lista-visual** — `6669666` (feat)
3. **Task 2: CategoriaIcone** — `a08c3f6` (feat)
4. **Task 3: lista em cartão único (grupos/ícone/rodapé)** — `311f339` (feat)

_TDD na Task 1: commit de teste (RED) separado do de implementação (GREEN); sem refactor necessário._

## Files Created/Modified
- `src/app/(authed)/lancamentos/_lib/lista-visual.ts` — funções puras: agrupamento por data, totais Saldo×Previsto, hash categoryId→cor.
- `src/app/(authed)/lancamentos/_lib/lista-visual.test.ts` — 15 testes Vitest (ambiente node).
- `src/app/(authed)/lancamentos/_components/CategoriaIcone.tsx` — ícone redondo colorido por categoria.
- `src/app/(authed)/lancamentos/_components/TransactionList.tsx` — cartão único + grupos por data + rodapé de totais.
- `src/app/(authed)/lancamentos/_components/TransactionRow.tsx` — ícone de categoria por linha (mobile + desktop).

## Decisions Made
- **Hash id→cor:** soma de char codes `% 5` indexando paleta fixa; classes completas e estáticas (JIT-safe no Tailwind v4), espelhando `empresa-cores.ts`.
- **Glifo único `Tag`:** o guia dá discrição; usei um glifo genérico decorativo — informação de categoria permanece no texto da linha (acessibilidade: não depende só da cor).
- **Dia local, não UTC:** `agruparPorData`/`ehHoje` comparam ano/mês/dia local para casar com o fuso do usuário (consistente com `formatDate` sem drift).
- **Rodapé isolado (`rodapeTotais`):** mantido como seção própria para a Fase 17 só acrescentar a barra de filtros/busca acima, sem reestruturar a lista.

## Deviations from Plan
None - plan executed exactly as written.

## Issues Encountered
- A Fatia 2 (16-02) rodou em paralelo e tocou `.planning/*` e criou `16-02-SUMMARY.md`. Para não invadir escopo, os commits desta fatia staram apenas os 5 arquivos do plano (nenhum arquivo `ui/*` tocado), conforme a restrição.

## Known Stubs
Nenhum. Saldo e Previsto do rodapé derivam dos lançamentos reais já carregados via `calcularTotais`; o ícone deriva do `categoryId` real. Sem valores hardcoded/placeholder.

## User Setup Required
None - nenhuma configuração de serviço externo.

## Next Phase Readiness
- Fronteira com a Fase 17 respeitada: cartão único, agrupamento por data, ícones e rodapé prontos; a 17 só adiciona filtros/busca acima e refina a semântica do "Hoje".
- `npm run build` e `npx vitest run` (319 testes: 304 existentes + 15 novos) verdes.
- Sem filtros, busca, seleção em lote ou lançamento rápido (Fases 17–19), conforme escopo.

## Self-Check: PASSED

- 5/5 arquivos presentes em disco (3 criados, 2 modificados).
- 4/4 commits presentes no histórico: `b290f90` (test), `6669666` (feat), `a08c3f6` (feat), `311f339` (feat).
- `npm run build` ✓ compila; `npx vitest run` ✓ 319 testes (28 arquivos).

---
*Phase: 16-componentes-microinteracoes*
*Completed: 2026-12-02*
