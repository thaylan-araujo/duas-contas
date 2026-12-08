---
phase: 19-sele-o-em-massa-drawer-de-detalhes
plan: 03
subsystem: lancamentos (Casa) — drawer de detalhes + navegador de parcelas
tags: [drawer, sheet, parcelas, usabilidade, usO-05]
requires:
  - "Fase 13 — puros de parcela (parcelaNumero/mesFinal/formatarMesAno)"
  - "19-02 — modo seleção + gate de clique na Row"
provides:
  - "derivarParcela (pura): navegador de parcelas a partir dos campos da fixa"
  - "TransactionDrawer: painel de leitura à direita + rodapé de ações reusadas"
  - "loader.getTransactions traz recorrencia/totalParcelas/parcelaInicioMonth (select leve)"
affects:
  - "src/app/(authed)/lancamentos/_components/TransactionRow.tsx (clique → drawer)"
  - "src/app/(authed)/lancamentos/_components/TransactionList.tsx (tipo da fixa)"
tech-stack:
  added: []
  patterns:
    - "Camada fina de composição sobre puros já testados (sem reimplementar aritmética de mês)"
    - "Drawer como casca de leitura que reusa dialogs/sheet existentes (zero lógica de negócio nova)"
    - "Mês da linha via date-fns format(date, 'yyyy-MM') — evita UTC/timezone drift"
key-files:
  created:
    - "src/app/(authed)/lancamentos/_lib/parcela-navegador.ts"
    - "src/app/(authed)/lancamentos/_lib/parcela-navegador.test.ts"
    - "src/app/(authed)/lancamentos/_components/TransactionDrawer.tsx"
  modified:
    - "src/app/(authed)/lancamentos/_lib/loader.ts"
    - "src/app/(authed)/lancamentos/_components/TransactionRow.tsx"
    - "src/app/(authed)/lancamentos/_components/TransactionList.tsx"
decisions:
  - "Drawer read-only + Editar (preferência do CONTEXT) — nada de edição inline"
  - "Um drawer por Row (isolado, igual ao sheet atual) — caminho mais simples"
  - "Desktop: lápis continua abrindo o form direto; o clique na área da linha abre o drawer"
metrics:
  duration_min: 3
  completed: 2026-12-08
  tasks: 3
  files: 6
status: complete
---

# Phase 19 Plan 03: Drawer de detalhes + navegador de parcelas Summary

Clique na linha (fora do modo seleção) agora abre um painel lateral à direita (Sheet) com o lançamento em leitura; quando a linha vem de uma conta fixa PARCELADA, mostra um navegador "Parcela N de total · faltam X · termina em MMM/yyyy". O rodapé reusa os fluxos existentes (Marcar pago / Editar / Excluir). Fecha USO-05 e a Trilha B.

## O que foi feito

### Task 1 (TDD) — `derivarParcela` (pura) + loader traz campos da fixa
- `parcela-navegador.ts`: `derivarParcela(fixa, mesYYYYMM)` compõe `parcelaNumero`/`mesFinal`/`formatarMesAno` (Fase 13). Devolve `{ numero, total, faltam, mesFinalLabel }` só para `recorrencia === 'PARCELADA'` dentro da faixa `[1..total]`; `null` para FIXA, campos ausentes ou fora da faixa. Espelha a STOP CONDITION de `decidirLinhaDoMes`.
- `parcela-navegador.test.ts`: 10 casos (meio, 1ª, última, FIXA→null, sem total/sem início→null, antes/depois da faixa→null, virada de ano, parcela única). RED → GREEN confirmado.
- `loader.getTransactions`: `select` da `fixedAccount` estendido com `recorrencia/totalParcelas/parcelaInicioMonth` além do `isVariableAmount` — select leve, sem schema novo, `where/orderBy/intervalo` inalterados.

### Task 2 — `TransactionDrawer.tsx`
- `Sheet side="right"` em leitura: selo de tipo (ENTRADA/SAÍDA), descrição, valor grande em mono (cor por tipo), selo de status (Pago / A pagar/A receber + "Vence dd/mm/aaaa"), categoria com `CategoriaIcone`, data, conta "Casa".
- Navegador de parcelas renderizado só quando `derivarParcela` ≠ null (mês da linha via `format(date, 'yyyy-MM')`).
- Rodapé (≥44px): **Marcar pago** (só EM_ABERTO; "a definir" abre `MarcarPagoDialog`, comum chama `marcarPagoAction` direto — mesmo gate da Row), **Editar** (abre `TransactionSheet`), **Excluir** (abre `DeleteDialog`, que trata o par pró-labore via `pairId`). Nenhuma lógica de negócio nova — casca de leitura.

### Task 3 — clique na linha abre o drawer
- `TransactionRow`: `handleRowClick` fora do modo seleção passa a `setDrawerOpen(true)` (antes abria o form). O `TransactionSheet` continua montado, agora aberto pelo "Editar" do drawer e pelo lápis no desktop. Gate da Fatia 2 preservado (modo seleção → clique marca o checkbox, não abre o drawer). `aria-label` da linha passa a "Ver detalhes: {descrição}".
- Interface `TransactionWithCategory` da Row e da List estendida com os campos de parcela da fixa (fluem do loader estendido).

## Deviations from Plan

None - plano executado exatamente como escrito.

## Verificação

- `npx vitest run` — **34 arquivos / 399 testes verdes** (inclui os 10 novos de `parcela-navegador`); sem regressão.
- `npm run build` — **verde**; rota `/lancamentos` compila (53.7 kB).

## Roteiro de verificação visual (manual, dev)

1. Em Lançamentos, **clicar numa linha comum** (fora do modo seleção) → abre o painel à direita com os detalhes em leitura (tipo, descrição, valor grande, status, categoria, data, Casa).
2. **Clicar numa parcela** (lançamento gerado de fixa PARCELADA, ex.: "X 2/6") → o drawer mostra "Parcela 2 de 6 · faltam 4 · termina em MMM/yyyy".
3. No rodapé: **Marcar pago** (numa EM_ABERTO; "a definir" pede o valor), **Editar** (abre o form completo), **Excluir** (confirmação) — todos funcionando.
4. Ligar **Selecionar** e clicar numa linha → marca o checkbox (NÃO abre o drawer). Desligar e clicar → volta a abrir o drawer.
5. Desktop: o **lápis** continua abrindo o form direto; clique na área da linha abre o drawer.

## Self-Check: PASSED
- FOUND: src/app/(authed)/lancamentos/_lib/parcela-navegador.ts
- FOUND: src/app/(authed)/lancamentos/_lib/parcela-navegador.test.ts
- FOUND: src/app/(authed)/lancamentos/_components/TransactionDrawer.tsx
- Commits: 10e4c13 (test), e464cfa (feat pura+loader), 4ca1cc4 (feat drawer+wiring) — todos no log.
