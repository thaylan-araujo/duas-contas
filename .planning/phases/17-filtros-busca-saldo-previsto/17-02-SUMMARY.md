---
phase: 17-filtros-busca-saldo-previsto
plan: 02
subsystem: lancamentos
tags: [filtro, busca, ui, client, saldo-previsto]
requires:
  - "filtrarLancamentos + FiltrosLista (17-01)"
  - "agruparPorData/calcularTotais/ehHoje (Fase 16)"
  - "ui/{select,input,button} (Fase 16)"
provides:
  - "FilterBar — barra de filtros/busca client (Tipo/Categoria/Status/busca/Limpar)"
  - "FILTROS_NEUTROS + temFiltroAtivo — estado neutro e detecção de filtro ativo"
  - "TransactionList com estado de filtro: render e rodapé operando sobre o conjunto FILTRADO"
affects:
  - "Tela de Lançamentos passa a ser navegável/filtrável no cliente"
tech-stack:
  added: []
  patterns:
    - "Estado levantado (lifted state): FilterBar recebe filtros/onChange, a lista é dona do estado"
    - "Filtragem no cliente via função pura sobre dados já carregados — sem query/loader novos"
    - "Barra + estado-vazio replicados nos dois ramos de render (mobile/desktop)"
key-files:
  created:
    - "src/app/(authed)/lancamentos/_components/FilterBar.tsx"
  modified:
    - "src/app/(authed)/lancamentos/_components/TransactionList.tsx"
decisions:
  - "shadcn Select (não chips) para Tipo/Categoria/Status — consistente com TransactionSheet"
  - "Estado só local (não sincronizado na URL) — opcional pelo CONTEXT; preserva ?novo/?month intactos"
  - "Busca só em description (herdado da Fatia 1); input type=search com ícone de lupa"
  - "Estado neutro e temFiltroAtivo exportados do FilterBar e reusados na lista (fonte única)"
metrics:
  duration: "~5 min"
  completed: "2026-12-07"
  tasks: 2
  files: 2
status: complete
---

# Phase 17 Plan 02: Barra de filtros/busca + rodapé filtrado Summary

Barra de filtros + busca + botão "Limpar" acima da lista de Lançamentos, com filtragem instantânea no cliente (via `filtrarLancamentos` da Fatia 1) e o rodapé Saldo×Previsto refletindo o conjunto FILTRADO. Fecha o USO-01 e a parte "rodapé reflete o filtro" do USO-02. Casa-only, pt-BR, controles ≥44px, no padrão de forma das Fases 15/16. A verificação visual (Task 3, checkpoint humano) fica a cargo do usuário.

## O que foi construído

- **Task 1 — `FilterBar.tsx` (novo, client):** campo de busca (`Input type=search` com ícone lucide `Search`, placeholder "Buscar lançamento…"), três `Select` shadcn — Tipo (Todos/Entrada/Saída), Categoria (Todas + categorias da Casa via `empresaId === null`), Status (Todos/Pago/Em aberto) — e botão "Limpar" renderizado só quando há filtro ativo. Estado levantado: props `{ filtros, onChange, categorias }`. Exporta `FILTROS_NEUTROS` e `temFiltroAtivo` para a lista reusar. Todos os controles `min-h-[44px]`. Nenhum seletor de empresa.
- **Task 2 — `TransactionList.tsx` (ligação):** novo estado `filtros` (inicia em `FILTROS_NEUTROS`); `filtradas = filtrarLancamentos(transactions, filtros)`; `agruparPorData` e `calcularTotais` passam a operar sobre `filtradas` (rodapé reflete o filtro). A `FilterBar` é renderizada acima do cartão nos DOIS ramos (mobile e desktop), envolvidos em `space-y-3`. Quando `filtradas.length === 0` (mas há lançamentos no mês) mostra "Nenhum lançamento com esses filtros" com a barra ainda visível; o rodapé vai a R$ 0,00 naturalmente via `calcularTotais([])`. Early-return do mês vazio, `novoId`, deep-links `?novo/?month` e o layout 15/16 preservados.

## Como testar (roteiro visual — Task 3, checkpoint humano)

1. `npm run dev`, abrir Lançamentos num mês com vários lançamentos (entradas e saídas, pagos e em aberto).
2. Digitar um trecho de descrição em "Buscar lançamento…": a lista reduz instantaneamente (case-insensitive, substring); o rodapé Saldo/Previsto muda para o total visível.
3. Tipo → "Saída" (só saídas); Categoria → uma específica (só ela); Status → "Em aberto" (só os em aberto). Combinar dois filtros = E lógico.
4. "Limpar" aparece com filtro ativo e, ao clicar, zera tudo (lista e rodapé voltam ao estado sem filtro, idêntico à Fase 16).
5. Filtro que não casa nada → "Nenhum lançamento com esses filtros", rodapé R$ 0,00, barra continua visível.
6. No celular/viewport estreito: controles ≥44px, empilham/rolam bem; agrupamento por data + "Hoje" seguem sobre o filtrado.

## Deviations from Plan

None - plano executado exatamente como escrito.

## Verificação (gates grepáveis + build/testes)

- `grep -q "Buscar lançamento" FilterBar.tsx` ✓ · `grep -q "Limpar" FilterBar.tsx` ✓
- `grep -q "filtrarLancamentos" TransactionList.tsx` ✓ · `grep -q "FilterBar" TransactionList.tsx` ✓
- `grep -qE "calcularTotais\(\s*filtradas" TransactionList.tsx` ✓
- `grep -q "Nenhum lançamento com esses filtros" TransactionList.tsx` ✓
- Casa-only: única menção não-comentada a "empresa" em FilterBar.tsx é `c.empresaId === null` (filtro de categorias da Casa exigido pelo plano), não um seletor de empresa ✓
- `npm run build` → verde (sem erros de tipo) ✓
- `npx vitest run` → 329 testes verdes (28 arquivos) ✓

## Commits

- `3fedb15` — feat(17-02): barra de filtros + busca + Limpar (FilterBar)
- `be4e680` — feat(17-02): liga filtros na TransactionList (render + rodapé filtrados)

## Checkpoint pendente

Task 3 (`checkpoint:human-verify`, gate blocking) — verificação visual de filtros/busca/"Limpar" e rodapé filtrado. Implementação completa e build/testes verdes; aguardando "aprovado" do usuário.

## Self-Check: PASSED

- FOUND: src/app/(authed)/lancamentos/_components/FilterBar.tsx
- FOUND: src/app/(authed)/lancamentos/_components/TransactionList.tsx
- FOUND: .planning/phases/17-filtros-busca-saldo-previsto/17-02-SUMMARY.md
- FOUND: commit 3fedb15
- FOUND: commit be4e680
