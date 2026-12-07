---
phase: 17-filtros-busca-saldo-previsto
plan: 01
subsystem: lancamentos
tags: [filtro, busca, funcao-pura, tdd]
requires:
  - "LinhaLista + funções puras de lista-visual.ts (Fase 16)"
provides:
  - "filtrarLancamentos — filtro puro por tipo/categoria/status/busca"
  - "FiltrosLista — tipo dos filtros da barra da lista"
affects:
  - "17-02 (FilterBar/TransactionList) consumirá filtrarLancamentos + calcularTotais(filtrados)"
tech-stack:
  added: []
  patterns:
    - "Função pura testável em _lib (sem Prisma/loader/serviço) — padrão Fase 16"
    - "E lógico com valores neutros (TODOS/TODAS/q vazia) que não filtram"
    - "Genérico com Pick<LinhaLista,...> & { description } para aceitar linhas reais"
key-files:
  created: []
  modified:
    - "src/app/(authed)/lancamentos/_lib/lista-visual.ts"
    - "src/app/(authed)/lancamentos/_lib/lista-visual.test.ts"
decisions:
  - "Busca só em description (não notes) — discrição do CONTEXT, menor superfície"
  - "Normalização de busca via trim().toLowerCase(); q só espaços tratada como neutra"
  - "Sentinela 'TODAS' para categoria (reservada), 'TODOS' para tipo/status"
metrics:
  duration: "~3 min"
  completed: "2026-12-07"
  tasks: 2
  files: 2
status: complete
---

# Phase 17 Plan 01: Função pura filtrarLancamentos (TDD) Summary

Função pura `filtrarLancamentos(lista, {tipo, categoriaId, status, q})` em `lista-visual.ts` — filtra os lançamentos já carregados por tipo/categoria/status e busca de texto (case-insensitive, substring em `description`), combinando os critérios ativos com E lógico; valores neutros (TODOS/TODAS/q vazia) não filtram. Base testável do USO-01, para a Fatia 2 (17-02) apenas ligar o estado da UI.

## O que foi construído

- **RED (Task 1):** novo bloco `describe('filtrarLancamentos ...')` no fim de `lista-visual.test.ts` cobrindo os 7 casos A–G (tipo, categoria, status, busca incl. case-insensitive e q vazia/espaços, combinação E lógico, nenhum-casa, pureza). Helper `linha()` estendido para aceitar `description` (default `'x'`) sem tocar nos describes existentes. Suíte falhou com `filtrarLancamentos is not a function` — RED confirmado (7 fail / 15 pass).
- **GREEN (Task 2):** `FiltrosLista` + `filtrarLancamentos` adicionados abaixo de `calcularTotais`, no mesmo estilo (JSDoc pt-BR curto, função pura via `filter`). Genérico `T extends Pick<LinhaLista,'type'|'status'|'categoryId'> & { description: string }` aceita as linhas reais da lista. Suíte inteira verde (22/22).

## Como testar

1. `npx vitest run "src/app/(authed)/lancamentos/_lib/lista-visual.test.ts"` → 22 testes verdes.
2. `npx vitest run` (suíte completa) → 329 testes verdes (nada da Fase 16 quebrou).
3. `npm run build` → build conclui sem erros de tipo.

## Deviations from Plan

None - plan executado exatamente como escrito.

## Verificação (gates grepáveis)

- `grep -c 'export function filtrarLancamentos' lista-visual.ts` → 1 ✓
- `grep -c 'FiltrosLista' lista-visual.ts` → 2 ✓
- `grep -c 'filtrarLancamentos' lista-visual.test.ts` → 16 (≥ 2) ✓
- `npx vitest run` → 329 passed ✓
- `npm run build` → sem erros de tipo ✓

## TDD Gate Compliance

- RED gate: commit `test(17-01)` `5b6af8f` (testes falhando antes da implementação) ✓
- GREEN gate: commit `feat(17-01)` `1b5b367` após o RED ✓
- REFACTOR gate: não necessário (implementação já limpa).

## Commits

- `5b6af8f` — test(17-01): add failing tests for filtrarLancamentos (RED)
- `1b5b367` — feat(17-01): implement filtrarLancamentos (GREEN)

## Self-Check: PASSED

- FOUND: src/app/(authed)/lancamentos/_lib/lista-visual.ts
- FOUND: src/app/(authed)/lancamentos/_lib/lista-visual.test.ts
- FOUND: commit 5b6af8f
- FOUND: commit 1b5b367
