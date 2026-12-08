---
phase: 28-lan-amentos-fiel
plan: 01
subsystem: lancamentos-ui
tags: [ui, apresentacao, organizze, fidelidade-visual, casa]
requires:
  - "TransactionList (Fase 16/17/19)"
  - "MonthSelector, TransactionSheet, ManageCategoriesSheet (reuso)"
  - "dropdown-menu (shadcn/Radix)"
provides:
  - "Linha única de controles no topo de Lançamentos (Novo · Mês · Selecionar · ⋮)"
  - "Gerenciar categorias como item do menu ⋮ (não mais botão solto)"
affects:
  - "src/app/(authed)/lancamentos/_components/TransactionList.tsx"
  - "src/app/(authed)/lancamentos/page.tsx"
tech-stack:
  added: []
  patterns:
    - "DropdownMenu shadcn para menu de ações ⋮"
    - "Linha de controles reutilizada (empty-state + lista) via JSX compartilhado"
key-files:
  created: []
  modified:
    - "src/app/(authed)/lancamentos/_components/TransactionList.tsx"
    - "src/app/(authed)/lancamentos/page.tsx"
decisions:
  - "Botão + Novo lançamento chama handleNewTransaction (não instancia NewTransactionButton) para não duplicar o TransactionSheet/estado"
  - "Gerenciar categorias abre o ManageCategoriesSheet direto via estado local gerenciarOpen, sem o wrapper ManageCategoriesButton"
  - "Layout sm:grid-cols-3 para distribuir esquerda/centro/direita numa linha; empilha no mobile mantendo ≥44px"
metrics:
  duration: "~3 min"
  completed: "2026-12-08"
  tasks: 2
  files: 2
status: complete
---

# Phase 28 Plan 01: Controles do topo numa linha (fiel print 04) Summary

Consolidou os controles do topo da tela de Lançamentos numa única linha fiel ao print 04 do Organizze — "+ Novo lançamento" (esquerda) · MonthSelector (centro) · "Selecionar" + menu ⋮ (direita) — e moveu "Gerenciar categorias" para dentro do ⋮ (DropdownMenu shadcn), removendo as duas linhas de controles empilhadas do page.tsx. Mudança 100% de apresentação, sem tocar em lógica/cálculo/dado/schema.

## What Was Built

- **Task 1 — Linha única dentro da `TransactionList`:** novo bloco `linhaControles` (flex no mobile, `sm:grid-cols-3` em telas maiores) com:
  - Esquerda: `Button` "+ Novo lançamento" que chama o `handleNewTransaction` existente (abre o `TransactionSheet` via `createSheetOpen`).
  - Centro: `<MonthSelector currentMonth={currentMonth} />` (reuso direto).
  - Direita: botão "Selecionar/Cancelar" (liga o modo de seleção em massa da Fase 19, sem regressão) + `DropdownMenu` com trigger `⋮` (`MoreVertical`, `aria-label="Mais ações"`, ≥44px) contendo o item "Gerenciar categorias" (`Settings`) que abre o `ManageCategoriesSheet` via estado `gerenciarOpen`.
  - A linha aparece tanto no estado-vazio quanto na lista preenchida; o `ManageCategoriesSheet` foi adicionado como overlay em ambos os ramos de retorno.
- **Task 2 — Limpeza do `page.tsx`:** removidas as duas `div` de controles empilhadas (ManageCategoriesButton + NewTransactionButton, e o MonthSelector solto) e os três imports órfãos. `lancamentosTab` agora é só `<TransactionList .../>`. Continua Server Component; nenhuma mudança em loaders/dados.

## Verification Results

- `npm run build`: PASSOU (Prisma generate + next build sem erros de tipo/import). Rota `/lancamentos` compilada (58.1 kB).
- `npx vitest run`: PASSOU — 35 arquivos, 417 testes verdes (filtro/soma/seleção/parcela/selo da Fase 17/19 intactos).
- Gates grepáveis:
  - `DropdownMenu` em TransactionList: 12 (≥1 OK).
  - `MonthSelector` em TransactionList: 3 (≥1 OK).
  - `NewTransactionButton|ManageCategoriesButton` em page.tsx: 0 (OK — inclui limpeza de comentário stale que ainda citava os componentes removidos).

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] Comentário stale falhava o gate grepável**
- **Found during:** Task 2 (verificação dos gates)
- **Issue:** Após remover imports/usos, o gate `grep -c "NewTransactionButton\|ManageCategoriesButton" page.tsx == 0` retornava 1 por causa de um comentário antigo ("...NewTransactionButton/ManageCategories...") que não era mais verdadeiro.
- **Fix:** Reescrito o comentário para "consumidos pela TransactionList", mantendo a intenção e zerando o gate.
- **Files modified:** src/app/(authed)/lancamentos/page.tsx
- **Commit:** 6f8619a

## Known Stubs

Nenhum. Todos os handlers/overlays reusam componentes já ligados a dados reais (TransactionSheet, ManageCategoriesSheet, MonthSelector).

## Notes

- Observação de reuso: o `botaoSelecionar` pré-existente ainda é usado no `cabecalhoCartao` da lista; a linha de controles tem seu próprio botão "Selecionar" (mesmos handlers `modoSelecao`/`sairDaSelecao`/`setModoSelecao`). Ambos operam sobre o mesmo estado — sem divergência. Uma consolidação futura (Fatia 2/3) pode remover a duplicata do cabeçalho do cartão se o print pedir.
- Arquivo `docs/research/2026-12-01-organizze-mapeamento/` permanece untracked desde o início da sessão; não faz parte deste plano e não foi tocado.

## Self-Check: PASSED

- FOUND: src/app/(authed)/lancamentos/_components/TransactionList.tsx
- FOUND: src/app/(authed)/lancamentos/page.tsx
- FOUND: .planning/phases/28-lan-amentos-fiel/28-01-SUMMARY.md
- FOUND commit: 6f8619a
