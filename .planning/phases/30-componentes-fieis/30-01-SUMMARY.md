---
phase: 30-componentes-fieis
plan: 01
subsystem: lancamentos-ui
tags: [ui, component, segmented-control, apresentacao, pt-br, pwa]
requires: []
provides:
  - "SegmentedControl (client, controlado) — trilho cinza + aba ativa em cartão branco azul, fiel ao print 06"
affects:
  - "30-02 (modal de lançamento) consumirá o SegmentedControl para Despesa | Receita"
tech-stack:
  added: []
  patterns:
    - "Componente apresentacional controlado via props (options/value/onChange/ariaLabel), sem regra de negócio"
    - "role=group + aria-pressed + alvo de toque min-h-[44px] (acessibilidade/PWA)"
    - "Tokens Tailwind v4 do @theme (bg-bg/bg-card/border-border/text-casa/text-text-secondary); cn de @/lib/utils"
key-files:
  created:
    - "src/app/(authed)/lancamentos/_components/SegmentedControl.tsx"
  modified: []
decisions:
  - "SegmentedControl é 100% apresentacional/controlado — não importa Button/Radix; é um <div role=group> com <button> por opção, mais fiel ao trilho do print 06"
  - "shadow-sm na aba ativa é exceção válida (é o cartão da aba ativa, não cartão de conteúdo)"
metrics:
  duration: "~5 min"
  completed: "2026-12-08"
  tasks: 1
  files: 1
status: complete
---

# Phase 30 Plan 01: SegmentedControl Summary

SegmentedControl client genérico/controlado — trilho cinza com aba ativa em cartão branco azul (`text-casa`), fiel ao print 06 do Organizze, ≥44px e acessível com `aria-pressed`, sem nenhuma regra de negócio.

## O que foi feito

Criado `src/app/(authed)/lancamentos/_components/SegmentedControl.tsx` (Client Component):

- **Props genéricas/controladas:** `options: Array<{ value; label }>`, `value`, `onChange`, `ariaLabel`, `className?`.
- **Trilho:** `<div role="group" aria-label>` com `flex gap-1 rounded-lg border border-border bg-bg p-1` (cinza do print 06).
- **Abas:** `<button type="button">` por opção com `onClick={() => onChange(value)}`, `aria-pressed`, base `min-h-[44px] flex-1 rounded-md px-3 text-sm font-medium transition-colors`.
  - Ativa → `bg-card text-casa shadow-sm` (cartão branco + texto azul).
  - Inativa → `text-text-secondary hover:text-text-primary` (cinza).
- Sem token de cor novo, sem verde, sem import de `Button`/Radix. `cn` de `@/lib/utils` para classes condicionais.

Nenhum outro arquivo foi alterado por esta fatia (os `M` em BatchActionBar/TransactionDrawer já existiam no working tree e são fora de escopo — não tocados nem commitados aqui).

## Como testar

Nesta fatia não há efeito visual ainda — o componente é fundação para o modal (30-02, com checkpoint humano). Garantias automáticas:

- `npx vitest run` → **430 passed (37 arquivos)**.
- `npm run build` → **verde**.

## Deviations from Plan

None — plano executado exatamente como escrito.

## Self-Check: PASSED

- FOUND: `src/app/(authed)/lancamentos/_components/SegmentedControl.tsx`
- FOUND commit: `569f933`
- Gates grepáveis: `'use client'`=1, `bg-bg|bg-card`=2, `text-casa`=1, `green|emerald|positive`=0, `min-h-[44px]`=1, `aria-pressed`=2.
