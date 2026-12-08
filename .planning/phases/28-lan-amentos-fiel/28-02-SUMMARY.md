---
phase: 28-lan-amentos-fiel
plan: 02
subsystem: lancamentos-ui
tags: [ui, filtros, chip-bar, fidelidade-visual, casa-only]
requires:
  - "28-01 (controles do topo consolidados)"
  - "Fase 17 (filtrarLancamentos / FiltrosLista — lógica pura)"
provides:
  - "FilterBar re-apresentada como chip bar único (barra rounded em bg-bg)"
  - "FILTROS_NEUTROS e temFiltroAtivo exportados e inalterados (consumidos pela TransactionList)"
affects:
  - "src/app/(authed)/lancamentos/_components/TransactionList.tsx (consome FilterBar/FILTROS_NEUTROS — sem mudança de contrato)"
tech-stack:
  added: []
  patterns:
    - "SelectTrigger estilizado como chip (rounded-full, bg-card) via className; Radix mantém chevron/dropdown"
    - "estado ativo do chip sinalizado por text-casa (sem token de cor novo)"
key-files:
  created: []
  modified:
    - "src/app/(authed)/lancamentos/_components/FilterBar.tsx"
decisions:
  - "Chip bar: barra única rounded-full em bg-bg com Tipo/Categoria/Status à esquerda e busca à direita; Limpar discreto entre chips e busca"
  - "Busca sempre visível (campo discreto rounded-full) em vez de ícone que expande — simplicidade e acessibilidade"
  - "Chip ativo destacado em text-casa (equivalente ao verde do Organizze, na nossa cor)"
  - "overflow-x-auto para rolagem horizontal em telas estreitas mantendo tocáveis ≥44px"
metrics:
  duration: "~2min"
  completed: "2026-12-08"
  tasks: 2
  files: 1
status: complete
---

# Phase 28 Plan 02: Filtros em chip bar único Summary

Transformou a `FilterBar` de Lançamentos numa barra de filtros em chip bar único (fiel aos prints 04/38 do Organizze), mudando apenas a apresentação — a lógica de filtragem da Fase 17 (`filtrarLancamentos`, `FiltrosLista`, `FILTROS_NEUTROS`, `temFiltroAtivo`) permanece intacta.

## What Was Built

- **Chip bar único:** container `flex items-center gap-2 overflow-x-auto rounded-full bg-bg` substituindo as 3 caixas de Select + input soltos.
- **Chips à esquerda:** Tipo · Categoria · Status como `SelectTrigger` estilizados (`rounded-full`, `bg-card`, borda sutil, `text-text-secondary`); chevron já vem do componente Radix. Chip com critério ≠ neutro destaca o texto em `text-casa` (`font-medium`).
- **Busca à direita:** lupa `Search` + `Input type="search"` discreto (`rounded-full`, `bg-card`), empurrada com `ml-auto`, `aria-label="Buscar lançamento"`.
- **Limpar discreto:** botão ghost `rounded-full` que surge só quando `temFiltroAtivo(filtros)`, chamando `onChange(FILTROS_NEUTROS)`.
- Tocáveis `min-h-[44px]`; pt-BR; só azul/branco + tinta-clara (nenhum token de cor novo).

## Preservado (lógica/contrato — NÃO tocado)

- Assinatura de props `{ filtros, onChange, categorias }` inalterada.
- `FILTROS_NEUTROS` e `temFiltroAtivo` exportados com mesma assinatura/semântica (a `TransactionList` faz `import { FilterBar, FILTROS_NEUTROS }`).
- Filtro Casa-only mantido (`c.empresaId === null`).
- Mesmas opções/valores de cada Select (Tipo: Todos/Entrada/Saída; Status: Todos/Pago/Em aberto; Categoria: Todas + categorias da Casa).

## Verification

- `npm run build`: passou (rota `/lancamentos` compila sem erro de tipo/prop).
- `npx vitest run`: 417/417 testes verdes (35 arquivos), incluindo `lista-visual.test.ts` (22 testes — lógica de filtro/soma/agrupamento intacta).
- Gates grepáveis: `rounded-full` = 4 (≥1); `FILTROS_NEUTROS|temFiltroAtivo` = 5 (≥2); `empresaId === null` = 2 (≥1).

## Deviations from Plan

None - plano executado exatamente como escrito.

## Known Stubs

None.

## Threat Flags

None - nenhuma superfície de segurança nova; só apresentação de controles no cliente.

## Commits

- 48152ef: feat(28-02): filtros em chip bar único fiel aos prints 04/38

## Self-Check: PASSED

- FOUND: src/app/(authed)/lancamentos/_components/FilterBar.tsx
- FOUND: commit 48152ef
