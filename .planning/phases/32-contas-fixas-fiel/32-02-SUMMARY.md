---
phase: 32-contas-fixas-fiel
plan: 02
subsystem: contas-fixas (UI)
tags: [ui, contas-fixas, lista-limpa, fase-28-pattern]
requires:
  - FixedAccountSheet
  - AnnualExpenseSheet
  - DeleteEntityDialog
  - computeAnnualMonthly
provides:
  - FixedAccountTable (lista limpa, selo autoDebit condicional)
  - AnnualExpenseTable (lista limpa)
affects:
  - src/app/(authed)/contas-fixas/_components/FixedAccountTable.tsx
  - src/app/(authed)/contas-fixas/_components/AnnualExpenseTable.tsx
tech-stack:
  added: []
  patterns:
    - "Lista limpa <ul className='divide-y divide-border'> no padrão da Fase 28 (sem cabeçalho de colunas)"
    - "Selo discreto bg-casa-light text-casa (azul/branco, sem cor nova)"
    - "Ações discretas no hover (lg:opacity-0 lg:group-hover:opacity-100), ícones ≥44px"
key-files:
  created: []
  modified:
    - src/app/(authed)/contas-fixas/_components/FixedAccountTable.tsx
    - src/app/(authed)/contas-fixas/_components/AnnualExpenseTable.tsx
decisions:
  - "Selo 'Débito automático' usa bg-casa-light/text-casa (tokens existentes) — nenhuma cor nova"
  - "Ações Editar/Excluir ficam visíveis no mobile (opacity-100) e reveladas no hover só no desktop (lg:), já que não há hover em touch"
  - "Layout único responsivo substituiu o split tabela-desktop/card-mobile"
metrics:
  duration: ~8min
  completed: 2026-12-08
status: complete
---

# Phase 32 Plan 02: FixedAccountTable + AnnualExpenseTable viram listas limpas Summary

As duas tabelas-planilha de contas-fixas viraram listas limpas no padrão da Fase 28: sem cabeçalho de colunas, com selo "Débito automático" condicional (só quando `autoDebit=true`) e ações discretas no hover — só apresentação, zero mudança de lógica/cálculo/dado.

## What Was Built

- **Task 1 — FixedAccountTable (D-03):** Removido `Table`/`TableHeader`/`TableBody`/`TableCell`/`TableHead`/`TableRow` e `Checkbox`. Trocado pelo padrão `<ul className="divide-y divide-border">`: cada linha = nome (negrito) + "Vence dia X" (pt-BR, cinza) + valor `font-mono` à direita. O selo "Débito automático" (pílula `bg-casa-light text-casa`) agora só renderiza sob `acc.autoDebit && (...)` — nunca mais o checkbox+texto em toda linha. Editar/Excluir (`Pencil`/`Trash2`, `h-11 w-11`) reusam `setEditing`/`setDeleting` → `FixedAccountSheet`/`DeleteEntityDialog`. Estado vazio e bloco `editing`/`deleting` preservados.
- **Task 2 — AnnualExpenseTable (D-04):** Mesma conversão. Linha = nome + valor no ano (`formatBRL(exp.yearlyCents)`, mono, com sufixo "/ano") + linha de apoio "guardar {R$}/mês" via `computeAnnualMonthly(exp.yearlyCents)` — chamada preservada exatamente, mantendo `text-casa`. Editar/Excluir reusam `AnnualExpenseSheet`/`DeleteEntityDialog`. Estado vazio preservado.
- **Task 3 — Verificação:** `npx vitest run` e `npm run build` verdes; nenhum arquivo de `_lib` tocado.

## Verification Results

- grep (ignorando comentários): ZERO `TableHeader`/`<thead>` em ambos; `acc.autoDebit` condicional presente; `computeAnnualMonthly`, `FixedAccountSheet`, `AnnualExpenseSheet` intactos.
- **Testes:** `npx vitest run` → 35 arquivos, 417 testes, todos verdes.
- **Build:** `npm run build` → sucesso; rota `/contas-fixas` compila normal.

## Deviations from Plan

None - plan executado como escrito. Nota de execução: as ações Editar/Excluir ficam `opacity-100` no mobile e só são reveladas no hover (`lg:group-hover`) no desktop, porque touch não tem hover — coerente com "discretos no hover (desktop) / menu" do UI-SPEC.

## Checkpoint Status

Task 4 é `checkpoint:human-verify` (gate blocking). Conforme instrução do usuário ("NÃO bloqueie; implemente, rode build+testes, deixe a verificação visual comigo"), a automação (Tasks 1–3) foi concluída e verificada; a verificação visual fica com o usuário (`npm run dev` → aba Lançamentos → Contas fixas).

## Self-Check: PASSED

- FixedAccountTable.tsx — FOUND (modificado)
- AnnualExpenseTable.tsx — FOUND (modificado)
- Commit 0cf54af — FOUND
