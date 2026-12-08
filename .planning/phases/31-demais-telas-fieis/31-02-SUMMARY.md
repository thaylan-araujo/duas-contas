---
phase: 31-demais-telas-fieis
plan: 02
subsystem: planejamento/limites
status: complete
tags: [ui, fidelidade-visual, limites, casa, apresentacao]
requires:
  - "CategoriaIcone (lancamentos/_components)"
  - "InlineCategoriaTetoEditor (planejamento/_components)"
  - "CategoriaAcompanhamento + computeCategoriaStatus (planejamento/_lib)"
provides:
  - "Apresentação fiel da lista de Limites (ícone redondo + nome + barra largura total + gastei X de Y + editor inline), prop readOnly preservado"
affects:
  - "TetosTabContent (aba Limites, interativo)"
  - "Visão Geral (uso readOnly da CategoriaTetoList)"
tech-stack:
  added: []
  patterns:
    - "Reuso de CategoriaIcone (ícone redondo decorativo) em outra tela"
    - "Layout de linha respirada: cluster ícone+nome à esquerda, valor+editor à direita, barra de largura total abaixo"
key-files:
  created: []
  modified:
    - "src/app/(authed)/planejamento/_components/CategoriaTetoList.tsx"
decisions:
  - "Divisória: só espaço (gap-7 entre linhas, gap-3 interno) — mais arejado que divide-y, per contrato do builder"
  - "Editor inline posicionado à direita, ao lado do valor 'gastei X de Y' (não abaixo)"
  - "Barra de largura total renderizada apenas quando há limite (comportamento atual preservado); sem limite mostra só o gasto"
metrics:
  duration: "~12 min"
  completed: "2026-12-08"
  tasks: 2
  files: 1
---

# Phase 31 Plan 02: Limites (CategoriaTetoList fiel) Summary

Reescrita da APRESENTAÇÃO de `CategoriaTetoList` no padrão fiel "Limite de gastos" do Organizze (prints 60/61/62): cada categoria vira uma linha respirada com ícone redondo (`CategoriaIcone`) + nome à esquerda, "gastei X de Y" (ou só o gasto quando sem limite) + editor inline à direita, e barra de progresso de largura total abaixo — azul (`bg-casa`), âmbar (`bg-warning`) quando estoura. Zero mudança de lógica/dado; prop `readOnly` preservado.

## What Was Built

**Task 1 — Reescrita da apresentação (`CategoriaTetoList.tsx`):**
- Importado e reusado `CategoriaIcone` de `../../lancamentos/_components/CategoriaIcone` (ícone redondo decorativo `h-9 w-9`, `aria-hidden`).
- Cada `<li>` agora tem duas partes: linha superior (cluster `flex items-center gap-3` com ícone + nome à esquerda; `flex items-center gap-4` com valor + editor à direita) e barra de largura total abaixo (só quando há limite).
- Muito respiro: `<ul className="flex flex-col gap-7">`, sem moldura pesada / sem cara de planilha, só espaço como separador.
- "gastei X de Y" preservado literalmente (mono), `text-warning` quando estourou, senão `text-text-primary`. Sem limite → só `formatBRL(cat.gastoCents)`.
- Barra `h-2 w-full rounded-full bg-border` com filho `bg-casa`/`bg-warning`, `width: ${status.pct ?? 0}%` — idêntica ao comportamento atual.

**Task 2 — Suíte verde:** vitest 430/430 passou sem qualquer edição em `_lib`/actions/testes; build limpo (via `next build`).

## Lógica preservada (inalterada)
- Server Component, mesma interface de props (`month`, `categorias`, `readOnly = false`).
- Mesma derivação `estourou` e largura de barra `status.pct ?? 0`.
- Mesma distinção com-limite (barra + "gastei X de Y") vs. sem-limite (só gasto, sem barra).
- `computeCategoriaStatus`, `saveCategoriaTetoAction`/`clearCategoriaTetoAction`, `TetosTabContent`, `InlineCategoriaTetoEditor`, `CategoriaIcone` e o loader — intactos.

## readOnly preservado (CRÍTICO)
O prop `readOnly` e o gate `!readOnly` para o `InlineCategoriaTetoEditor` foram mantidos exatamente. No modo `readOnly=true` (uso compartilhado na Visão Geral), a linha mostra ícone + nome + valor + barra, SEM o editor inline. O contrato do consumidor readOnly não quebra.

Gates grepáveis:
- `CategoriaIcone`: 3 (import + render + comentário)
- `InlineCategoriaTetoEditor`: 3
- `readOnly`: 3 (interface + param + gate) — `!readOnly`: 1
- `bg-casa|bg-warning`: 1 (linha ternária da barra)
- `gastei`: 3

## Deviations from Plan
None — plano executado exatamente como escrito. SÓ apresentação.

## Verification
- `npx next build` → verde (todas as rotas geradas; compilação + type-check limpos). Nota de ambiente: `next build --turbopack` (o script `npm run build`) falhou 3x com `ENOENT` em `.next/.../*.tmp.*` durante a escrita do manifest — é a flakiness transitória do Turbopack documentada no plano (pós-compilação), não regressão; `next build` sem Turbopack confirma verde determinístico.
- `npx vitest run` → 430 passed (37 arquivos).
- `git diff --name-only` do commit: só `CategoriaTetoList.tsx` (TetosTabContent NÃO tocado).

## Known Stubs
Nenhum.

## Self-Check: PASSED
- src/app/(authed)/planejamento/_components/CategoriaTetoList.tsx — FOUND (modificado)
- Commit — ver seção final do relatório ao orquestrador
