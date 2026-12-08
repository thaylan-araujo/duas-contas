---
phase: 30-componentes-fieis
plan: 03
subsystem: lancamentos
tags: [ui, drawer, apresentacao, fidelidade-visual]
requires: []
provides:
  - "TransactionDrawer fiel ao print 24 (rótulo tipo + valor grande + lista com divisórias + rodapé CTA/ícones)"
affects:
  - "src/app/(authed)/lancamentos/_components/TransactionDrawer.tsx"
tech-stack:
  added: []
  patterns:
    - "Lista de detalhes em <dl> com bloco cinza-claro (bg-bg) + divisórias (border-b) + chevron decorativo"
    - "Rodapé em linha: CTA primário flex-1 + ações em ícone (aria-label, min-h/min-w 44px)"
key-files:
  created: []
  modified:
    - "src/app/(authed)/lancamentos/_components/TransactionDrawer.tsx"
decisions:
  - "SheetTitle 'Detalhes do lançamento' movido para sr-only; rótulo visível passa a ser o tipo (Despesa/Receita), espelhando o print 24"
  - "Selo de vencimento movido para a linha do valor como 'Vence em dd/mm' (âmbar), com fallback para seloEmAberto quando não há dueDate"
  - "Observação renderizada como linha condicional (só quando transaction.notes existe); sem Tags/Anexos (não temos)"
  - "No estado já pago (sem 'Marcar como paga'), Editar/Excluir ganham rótulo e flex-1; em aberto ficam só-ícone ao lado do CTA"
metrics:
  duration: "~10min"
  completed: "2026-12-08"
  tasks: 2
  files: 1
status: complete
---

# Phase 30 Plan 03: Drawer de detalhes (print 24) Summary

Reorganização puramente visual do `TransactionDrawer` para o padrão do print 24 (Organizze) em azul/branco: rótulo pequeno do tipo no topo, descrição + valor grande (mono, cor por tipo) com selo "Vence em dd/mm", navegador de parcelas intacto, linhas de detalhe (Categoria/Conta/Data/Observação) em lista com divisórias e chevron, e rodapé com "Marcar como paga" primário + Editar/Excluir em ícone. Nenhuma lógica, dado ou fluxo alterado.

## What Was Built

### Task 1 — Corpo do drawer (print 24)
- **Rótulo pequeno do tipo** (`Despesa`/`Receita`) em xs/uppercase/semibold cinza no topo; `SheetTitle` acessível mantido como `sr-only`.
- **Descrição + valor grande** (mono `text-3xl`, `text-positive`/`text-red-600`) agrupados, com o **selo de vencimento** ao lado do valor: `Vence em dd/mm` (âmbar) quando em aberto com `dueDate`, fallback `seloEmAberto(type)`, ou selo `Pago` (positivo) quando quitado.
- **Navegador de parcelas** preservado byte-a-byte (bloco `{parcela && …}` com `derivarParcela`).
- **Linhas de detalhe** convertidas num `<dl>` com `rounded-card border border-border bg-bg` (cinza-claro) e cada linha `border-b border-border last:border-b-0` + `ChevronRight` decorativo (`aria-hidden`). Linhas: Categoria (`CategoriaIcone` + nome), Conta (selo "Casa"), Data (`formatDate`), e **Observação** (nova, condicional a `transaction.notes`). Sem Tags/Anexos.

### Task 2 — Rodapé (print 24)
- `SheetFooter` passou de 3 botões empilhados full-width para uma **linha horizontal** (`flex-row items-center gap-2`).
- **"Marcar como paga"** como CTA primário `flex-1` (só quando `emAberto`), `onClick={handleMarcarPago}`, `disabled`/`aria-busy={pending}`, ícone `Check`, `min-h-[44px]`.
- **Editar** e **Excluir** como botões só-ícone (`min-h-[44px] min-w-[44px]`, `aria-label`) ao lado do CTA; no estado já pago ganham rótulo + `flex-1` para preencher o rodapé.
- Todos os `onClick` preservados: `handleMarcarPago`, `setEditOpen`, `setDeleteOpen`.

## Preservado (sem alteração)
- `handleMarcarPago` (gate "a definir" → `MarcarPagoDialog`; comum → `marcarPagoAction` + `onClose`), `useTransition`/`pending`.
- `derivarParcela`/`mesDaLinha`, `seloEmAberto`, `CategoriaIcone`.
- Contrato de props `{ open, onClose, transaction, categories, empresaIdContexto }` e os três sub-componentes do fim (`TransactionSheet`, `DeleteDialog`, `MarcarPagoDialog`).
- Continua `Sheet side="right"` (não virou Dialog).

## Verification

- `npx vitest run`: **430 passed (37 arquivos)** — testes de `_lib` intocados (parcela-navegador, selo, valor etc. seguem verdes).
- `npm run build`: **verde** (sem erro de tipo/import/variável não usada).
- Gates grepáveis (todos satisfeitos):
  - `side="right"`: 2
  - divisórias/bloco cinza (`divide-y|border-b|bg-bg`): 7
  - `Observação`: 1
  - `aria-label="Editar lançamento"`: 1 · `aria-label="Excluir lançamento"`: 1
  - fluxos preservados (`handleMarcarPago|marcarPagoAction|MarcarPagoDialog|TransactionSheet|DeleteDialog|derivarParcela`): 14
  - `min-h-[44px]`: 3
- Manual (humano): inspeção visual do drawer entra no checkpoint humano consolidado da fase.

## Deviations from Plan

None — plano executado conforme escrito. Escolhas dentro da discrição do executor: (i) lista no formato bloco cinza + divisórias + chevron (opção i do plano); (ii) selo de vencimento movido para a linha do valor como "Vence em dd/mm" (fiel ao print 24); (iii) Editar/Excluir só-ícone quando há CTA, com rótulo quando já pago.

## Known Stubs

None — a linha "Conta" exibe sempre o selo fixo "Casa" por decisão de produto (app Casa-only; não há Conta/Cartão real), já documentado no plano.

## Self-Check: PASSED

- FOUND: src/app/(authed)/lancamentos/_components/TransactionDrawer.tsx
- FOUND commit: 0337bbd (feat(30-03): drawer de detalhes fiel ao print 24)
