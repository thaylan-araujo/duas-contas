---
phase: 15-tokens-de-forma-layout-flutuante
plan: 02
subsystem: ui-visual
tags: [tailwind-v4, forma, cartoes, spec]
requires:
  - "Fatia 1 (15-01): tokens --radius-* no @theme; utilitário rounded-card disponível"
provides:
  - "Todos os cartões de conteúdo com rounded-card (24px)"
  - "Cartões de conteúdo sem shadow-sm (separação por contraste)"
  - "card.tsx primitivo alinhado (rounded-card, sem shadow-sm)"
  - "spec.md §Visual atualizado como fonte de verdade"
affects:
  - "src/app/**/_components/* e page.tsx (visual only)"
  - "src/components/ui/card.tsx"
  - "spec.md"
tech-stack:
  added: []
  patterns:
    - "Utilitário rounded-card gerado pelo token --radius-card (Tailwind v4 @theme)"
    - "Separação visual de cartões por contraste fundo×cartão (sem sombra)"
key-files:
  created: []
  modified:
    - "src/app/(auth)/login/_components/LoginForm.tsx"
    - "src/app/(authed)/canais/_components/CategoryBreakdownList.tsx"
    - "src/app/(authed)/canais/_components/PnlCards.tsx"
    - "src/app/(authed)/consolidado/_components/ConsolidadoCards.tsx"
    - "src/app/(authed)/consolidado/_components/ConsolidadoTable.tsx"
    - "src/app/(authed)/consolidado/_components/ProjecaoTable.tsx"
    - "src/app/(authed)/contas-fixas/_components/GoalCard.tsx"
    - "src/app/(authed)/contas-fixas/_components/NewEntityButtons.tsx"
    - "src/app/(authed)/empresas/_components/EmpresaCard.tsx"
    - "src/app/(authed)/empresas/_components/NewEmpresaButton.tsx"
    - "src/app/(authed)/empresas/page.tsx"
    - "src/app/(authed)/lancamentos/_components/ContasFixasTabContent.tsx"
    - "src/app/(authed)/lancamentos/_components/TransactionList.tsx"
    - "src/app/(authed)/metas/page.tsx"
    - "src/app/(authed)/planejamento/_components/CategoriaTetoList.tsx"
    - "src/app/(authed)/planejamento/_components/GastoSemanalAuto.tsx"
    - "src/app/(authed)/planejamento/_components/MesBar.tsx"
    - "src/app/(authed)/visao-geral/_components/ContasFixasBloco.tsx"
    - "src/app/(authed)/visao-geral/_components/DashboardCards.tsx"
    - "src/app/(authed)/visao-geral/_components/HeroPossoGastar.tsx"
    - "src/app/(authed)/visao-geral/_components/MetasBloco.tsx"
    - "src/app/(authed)/visao-geral/_components/RendaFamiliarPorOrigem.tsx"
    - "src/app/(authed)/visao-geral/_components/VariavelCategoryChart.tsx"
    - "src/app/(authed)/visao-geral/_components/WeeklyBarChart.tsx"
    - "src/components/ui/card.tsx"
    - "spec.md"
decisions:
  - "shadow-sm removido só dos cartões de conteúdo; flutuantes (dialog/dropdown/sheet/select/switch, ContaSelector shadow-md) mantêm sombra"
  - "tabs.tsx data-[state=active]:shadow-sm preservado (segmented control → Fase 16)"
  - "rounded-full (pílulas/chips) intocado — 39 ocorrências preservadas"
metrics:
  duration: "~4 min"
  completed: "2026-12-01"
  tasks_completed: 3
  tasks_total: 4
  files_modified: 26
status: awaiting-checkpoint
---

# Phase 15 Plan 02: Troca mecânica dos cartões (forma) + spec Summary

Troca mecânica de forma em ~24 arquivos de cartão — `rounded-2xl`→`rounded-card` (24px) e remoção de `shadow-sm` dos cartões de conteúdo — com `spec.md §Visual` atualizado, sem tocar cor, fonte, lógica, dado ou cálculo. Aguardando verificação humana (Task 4).

## What Was Built

- **Task 1 (`feat`, 94d3b5b):** `rounded-2xl` → `rounded-card` em 24 arquivos (39 ocorrências). Zero `rounded-2xl` restante em `src/`.
- **Task 2 (`feat`, 168a2c6):** Removido `shadow-sm` de 14 componentes de conteúdo (24 ocorrências) + `card.tsx` (que também passou de `rounded-lg`→`rounded-card`). Sombras de flutuantes preservadas.
- **Task 3 (`docs`, 10a7bf8):** `spec.md §Visual` — linha Cartões agora descreve cantos de 24px e cartões sem sombra (separação por contraste); novas notas sobre shell flutuante, raio 12px de botões/campos com 44px, item de menu 14px e pílulas totalmente arredondadas.
- **Task 4:** Checkpoint `human-verify` bloqueante — aguardando aprovação visual do usuário.

## Verification Results

| Gate | Esperado | Resultado |
|------|----------|-----------|
| `rounded-2xl` em `src/` | 0 | 0 ✓ |
| `shadow-sm` em `src/app/` | 0 | 0 ✓ |
| `shadow-sm` em `card.tsx` | 0 | 0 ✓ |
| `rounded-full` preservado | 39 | 39 ✓ |
| `ContaSelector` `shadow-md` | presente | presente ✓ |
| `tabs.tsx` active shadow | preservado | preservado ✓ |
| `spec.md` §Visual (24 / sem sombra / flutuante) | presente | presente ✓ |
| `npm run build` | passa | Compiled successfully ✓ |
| `npx vitest run` | passa | 304/304 ✓ |

Nota: o build mostra um warning pré-existente de lint (`clearErrors` não usado) num arquivo fora do escopo desta fatia — não introduzido aqui.

## Deviations from Plan

None - plano executado exatamente como escrito. A contagem de `rounded-full` é 39 (o plano citava ~38 como aproximação); nenhuma pílula foi tocada.

## Known Stubs

None.

## Threat Flags

None - fase 100% visual (troca de classes de forma + doc); nenhuma fronteira de confiança, input, rota ou pacote novo.

## Self-Check: PASSED

Commits 94d3b5b, 168a2c6, 10a7bf8 presentes no git log; arquivos modificados e SUMMARY.md existem no disco.
