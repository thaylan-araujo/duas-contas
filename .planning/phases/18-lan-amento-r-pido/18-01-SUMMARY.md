---
phase: 18-lan-amento-r-pido
plan: 01
subsystem: lancamentos
tags: [tdd, pure-functions, pt-br, memoria-estabelecimento, loader]
status: complete
requires: []
provides:
  - parseBRLInput (máscara pt-BR pura e compartilhável)
  - categoriaProvavel / construirHistoricoCategoria (memória por estabelecimento sem IA)
  - getHistoricoCategoriasCasa (leitura leve do histórico da Casa)
affects:
  - src/app/(authed)/lancamentos/_components/TransactionSheet.tsx
tech-stack:
  added: []
  patterns:
    - "Função pura testável em _lib (node env), espelhando lista-visual.ts/.test.ts"
    - "Memória por estabelecimento SEM IA — só contagem de frequência descrição→categoria"
    - "Loader leve com Prisma select (sem include pesado)"
key-files:
  created:
    - src/app/(authed)/lancamentos/_lib/valor.ts
    - src/app/(authed)/lancamentos/_lib/valor.test.ts
    - src/app/(authed)/lancamentos/_lib/categoria-provavel.ts
    - src/app/(authed)/lancamentos/_lib/categoria-provavel.test.ts
  modified:
    - src/app/(authed)/lancamentos/_lib/loader.ts
    - src/app/(authed)/lancamentos/_components/TransactionSheet.tsx
decisions:
  - "parseBRLInput extraído VERBATIM (comportamento legado inalterado), TransactionSheet passa a importar"
  - "Desempate de frequência: vence o primeiro categoryId a liderar (troca só quando contagem > atual)"
  - "Match de categoriaProvavel por igualdade da chave normalizada (trim+lowercase+colapso de espaços)"
  - "Janela default do histórico = 6 meses (ajustável por parâmetro)"
metrics:
  duration: ~4min
  completed: 2026-12-08
  tasks: 3
  files: 6
requirements: [USO-03]
---

# Phase 18 Plano 01: Fundação pura do lançamento rápido — Summary

Fundação pura (sem UI) do lançamento rápido: `parseBRLInput` extraído do TransactionSheet para um módulo compartilhável, a memória por estabelecimento SEM IA (`categoriaProvavel`/`construirHistoricoCategoria` por contagem de frequência) e um loader leve `getHistoricoCategoriasCasa` que lê o histórico recente da Casa — tudo coberto por testes TDD, sem schema novo e sem mexer em cálculo.

## O que foi feito

### Task 1 — parseBRLInput extraído para `_lib/valor.ts` (TDD)
- RED: `valor.test.ts` (8 casos pt-BR) importando `./valor` inexistente → falha.
- GREEN: `valor.ts` com `parseBRLInput` movido VERBATIM (mesma lógica de replace/parseFloat/Math.round, agora exportada). `TransactionSheet.tsx` perdeu a definição local e passou a importar de `../_lib/valor` — comportamento inalterado.
- Função pura (sem `'use client'`/`'use server'`), reusável pelo futuro QuickAddSheet sem duplicar a máscara.

### Task 2 — `categoriaProvavel` + `construirHistoricoCategoria` (TDD, sem IA)
- RED: `categoria-provavel.test.ts` (14 casos) → falha (módulo ausente).
- GREEN: `categoria-provavel.ts` puro — `normalizarDescricao` (chave de agrupamento), `construirHistoricoCategoria` (maior contagem vence; desempate determinístico = primeiro a liderar) e `categoriaProvavel` (match por chave normalizada exata; `null` sem match/vazio). Sem Prisma, não muta a entrada.

### Task 3 — `getHistoricoCategoriasCasa` no `loader.ts`
- Lê lançamentos da Casa (`empresaId: null`) dos últimos N meses (default 6) com `select` apenas de `{ description, categoryId }` — leitura leve, sem include pesado, ordenada por data desc.
- Shape compatível com `LancamentoHistorico`; o loader NÃO importa `categoria-provavel.ts` (o mapa é montado no cliente), preservando a separação server/pure.

## Verificação (gate obrigatório)
- `npx vitest run`: **353 testes, 30 arquivos — todos passando** (inclui os novos `valor.test.ts` e `categoria-provavel.test.ts`).
- `npm run build`: **sucesso** (compilou, lintou e gerou todas as rotas, incl. `/lancamentos`).
- `parseBRLInput` não está mais definido localmente em `TransactionSheet.tsx` (0 definições; só o import na linha 26).
- Nenhum arquivo de schema novo; nenhuma mudança em service/actions de cálculo.

## TDD Gate Compliance
Ambas as tarefas TDD têm o par RED→GREEN no git log:
- parseBRLInput: `69bb33a` (test) → `75a71e9` (feat).
- categoriaProvavel: `faf2643` (test) → `10dec7c` (feat).

## Deviations from Plan

### Ajuste de assertion de teste (não é desvio de implementação)
- **Encontrado em:** Task 1.
- **Issue:** O plano pedia `parseBRLInput("-5") → 0` citando "value <= 0 retorna 0". Mas a regex de limpeza (`[^\d,.]`) remove o sinal `-` ANTES do `parseFloat`, então `"-5"` vira `"5"` → **500**, nunca chega negativo. Como a regra é extrair VERBATIM, a implementação está correta e a expectativa do teste é que estava errada.
- **Fix:** Troquei o caso `"-5"` por `"-0,00"` (limpa para `0.00` → cai no guard `value <= 0` → 0), documentando o porquê no teste. Comportamento legado 100% preservado.
- **Commit:** `75a71e9`.

## Deferred Issues (fora de escopo)
- `npx tsc --noEmit` acusa 5 erros TS2345 pré-existentes em `src/app/(authed)/lancamentos/_lib/lista-visual.test.ts` (helper `linha()`, introduzidos na Fase 17, commit `5b6af8f`). Arquivo não tocado nesta fatia; `vitest` e `npm run build` (Next exclui `*.test.ts` do bundle) passam. Registrado em `deferred-items.md`.

## Known Stubs
Nenhum. Esta fatia entrega só lógica pura + loader; a UI (QuickAddSheet/FAB) é das Fatias 18-02/18-03.

## Self-Check: PASSED
- Arquivos criados: valor.ts, valor.test.ts, categoria-provavel.ts, categoria-provavel.test.ts — todos FOUND.
- Commits: `69bb33a`, `75a71e9`, `faf2643`, `10dec7c`, `ff20e9c` — todos no git log.
- Gate: vitest 353/353 verde; build verde.
