---
phase: quick-261210-bzu
plan: 01
subsystem: lancamentos
tags: [ui, apresentacao, lista, cores, a-pagar, pt-br]
requires:
  - src/app/(authed)/lancamentos/_lib/lista-visual.ts (agruparPorData existente)
  - src/app/(authed)/a-pagar/_lib/a-pagar.ts (semântica de ordenarPorVencimento)
provides:
  - corValorLancamento (classe de cor do valor por situação de pagamento)
  - separarAPagarDoResto (EM_ABERTO ordenado por vencimento + PAGO agrupados por dia)
  - "Seção 'A pagar' no topo da lista de Lançamentos (mobile e desktop)"
affects:
  - src/app/(authed)/lancamentos/_components/TransactionRow.tsx
  - src/app/(authed)/lancamentos/_components/TransactionList.tsx
tech-stack:
  added: []
  patterns:
    - "Funções puras testáveis em _lib + consumo em componentes de apresentação"
    - "Classes de cor ESTÁTICAS via token (destructive/positive/text-secondary) — JIT Tailwind v4"
    - "Ordenação por vencimento em UTC via getTime() (null = Infinity, por último)"
key-files:
  created: []
  modified:
    - src/app/(authed)/lancamentos/_lib/lista-visual.ts
    - src/app/(authed)/lancamentos/_lib/lista-visual.test.ts
    - src/app/(authed)/lancamentos/_components/TransactionRow.tsx
    - src/app/(authed)/lancamentos/_components/TransactionList.tsx
decisions:
  - "Cor do valor passa a ser por SITUAÇÃO (não por tipo): EM_ABERTO=vermelho destaque, PAGO+SAIDA=cinza, PAGO+ENTRADA=verde"
  - "EM_ABERTO+ENTRADA também fica vermelho (pendente a receber), coerente com 'a pagar/a receber'"
  - "Totais do rodapé continuam sobre a lista filtrada inteira (cobrem tudo, não só os PAGO)"
metrics:
  duration: ~4min
  completed: 2026-12-10
  tasks: 3
  files: 4
status: complete
---

# Phase quick-261210-bzu Plan 01: Lançamentos — cor do valor por situação + seção "A pagar" Summary

Na lista de Lançamentos, o valor agora é colorido pela SITUAÇÃO de pagamento (vermelho a pagar, cinza despesa paga, verde receita recebida) e os itens EM_ABERTO sobem para uma seção "A pagar" no topo, ordenada por vencimento, com os PAGO agrupados por dia abaixo — tudo via duas funções puras testadas, sem mudar dados/query/schema/cálculo.

## O que foi feito

- **Task 1 (TDD):** duas funções puras em `lista-visual.ts`:
  - `corValorLancamento({type,status})` → classe de token: EM_ABERTO → `text-destructive font-semibold`; PAGO+SAIDA → `text-text-secondary`; PAGO+ENTRADA → `text-positive`. Sem hex, sem `text-red-600`.
  - `separarAPagarDoResto(lista)` → `{ aPagar, grupos }`: EM_ABERTO ordenados por vencimento (asc, null por último, UTC via `getTime()`); PAGO via `agruparPorData` (reuso). Puras — não mutam a entrada.
  - 10 testes vitest novos (4 casos de cor + estaticidade; 5 casos de separação: ordem/null/só-PAGO/só-EM_ABERTO/pureza/vazio).
- **Task 2:** `TransactionRow.tsx` passou a usar `corValorLancamento({type,status})` nos dois layouts (mobile e desktop). Removido o `text-red-600` fixo e a variável `isEntrada` (sem uso após a troca). Selo, vencimento, tags, StatusDiscreto, drawer e seleção intactos.
- **Task 3:** `TransactionList.tsx` passou a usar `separarAPagarDoResto(filtradas)`; renderiza a seção "A pagar" no topo (só quando `aPagar.length > 0`, sem cabeçalho órfão) e os grupos PAGO por dia abaixo, nos dois layouts (mobile: `<div>` + subcabeçalho; desktop: `<tbody>` com subcabeçalho `colSpan={4}`). `calcularTotais` continua sobre a lista filtrada inteira.

## Como testar (manual, pós-build)

1. Abrir `/lancamentos` num mês com itens a pagar e pagos.
2. Conferir a seção "A pagar" no topo, ordenada por vencimento (mais cedo primeiro, sem vencimento por último).
3. Conferir as cores do valor: vermelho (a pagar/receber pendente), cinza (despesa paga), verde (receita recebida) — nos dois layouts (celular e desktop).
4. Trocar o filtro de status:
   - `PAGO` → a seção "A pagar" some (sem cabeçalho órfão), só grupos por dia.
   - `EM_ABERTO` → só a seção "A pagar" aparece.
   - `TODOS` → ambos.
5. Conferir que drawer (clique na linha), marcar pago, selo, tags, destaque de linha nova, totais do rodapé e modo seleção continuam funcionando.

## Correções do checker aplicadas

- **BLOCKER:** grep final de `text-red-600` escopado só ao `TransactionRow.tsx` (vazio). `TransactionDrawer.tsx` legitimamente ainda usa `text-red-600` e ficou fora do escopo (não mexido).
- **WARNING (dueDate):** nos testes de `separarAPagarDoResto`, as linhas passam `date` E `dueDate` explicitamente (LinhaLista não tem `dueDate`).
- **WARNING (totais):** `calcularTotais` mantida sobre a lista filtrada inteira.

## Deviations from Plan

None - plan executado exatamente como escrito (incluindo as 3 correções do checker).

## Verification

- `npx vitest run` → 50 arquivos, 610 testes, todos verdes (inclui os 46 de lista-visual, com os 10 novos).
- `npx prisma generate && rm -rf .next && npx next build` → build de produção sem erros (sem `--turbopack`). `/lancamentos` compila (23 kB / 252 kB First Load).
- `grep -n "text-red-600" TransactionRow.tsx` → vazio. `grep -n "corValorLancamento" TransactionRow.tsx` → presente. `grep -n "separarAPagarDoResto" TransactionList.tsx` → presente.

## Known Stubs

Nenhum.

## Self-Check: PASSED

- Arquivos modificados existem: lista-visual.ts, lista-visual.test.ts, TransactionRow.tsx, TransactionList.tsx — FOUND.
- Commits existem: 0f922ba, dc86f3b, 4186757 — FOUND.
