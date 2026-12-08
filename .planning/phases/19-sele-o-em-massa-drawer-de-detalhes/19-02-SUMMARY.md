---
phase: 19-sele-o-em-massa-drawer-de-detalhes
plan: 02
subsystem: lancamentos (UI seleção em massa / USO-04)
tags: [selecao-massa, batch, ui, casa-only]
status: complete
requires:
  - "src/app/(authed)/lancamentos/_lib/selecao.ts (Fatia 1)"
  - "src/app/(authed)/lancamentos/_lib/actions.ts — *LoteAction (Fatia 1)"
provides:
  - "modo seleção na lista (checkboxes + Selecionar todos)"
  - "BatchActionBar: pílula escura flutuante com contador + soma + 3 ações + cancelar"
  - "RecategorizarDialog: seletor de categoria da Casa para recategorizar em lote"
affects:
  - "src/app/(authed)/lancamentos (tela de lançamentos)"
tech-stack:
  added: []
  patterns:
    - "estado de seleção levantado na TransactionList (Set imutável via helpers puros)"
    - "pílula escura flutuante bg-[var(--color-text-primary)] acima do BottomNav"
    - "confirmação de exclusão no padrão DeleteDialog, embutida na BatchActionBar"
key-files:
  created:
    - "src/app/(authed)/lancamentos/_components/BatchActionBar.tsx"
    - "src/app/(authed)/lancamentos/_components/RecategorizarDialog.tsx"
  modified:
    - "src/app/(authed)/lancamentos/_components/TransactionList.tsx"
    - "src/app/(authed)/lancamentos/_components/TransactionRow.tsx"
decisions:
  - "Checkbox inline na célula Tipo (desktop) para não alterar o nº de colunas do header"
  - "Ações da linha ocultas no modo seleção, para não competir com o checkbox"
  - "'a definir' e par de pró-labore pulados pelos services; UI avisa em pt-BR"
metrics:
  duration: "~5 min"
  completed: "2026-12-08"
  tasks: 2
  files: 4
---

# Phase 19 Plan 02: Modo seleção + barra de lote Summary

Fecha USO-04 ponta a ponta na UI: o modo "Selecionar" liga checkboxes nas linhas, a pílula escura flutuante mostra contador + soma R$ dos selecionados e dispara marcar pago / recategorizar / excluir em lote (actions da Fatia 1), limpando a seleção e refletindo na lista via revalidatePath.

## O que foi construído

### Task 1 — estado de seleção + checkbox na linha
- `TransactionList.tsx`: estado `modoSelecao` + `selecionados: Set<string>` (levantado, igual aos filtros). Cabeçalho do cartão com botão "Selecionar"/"Cancelar" (≥44px) e, no modo, "Selecionar todos (N)" (N = linhas filtradas visíveis) que alterna marcar/limpar via `selecionarTodos`. Toggle por linha via `toggleSelecionado`; soma via `somaSelecionados(filtradas, selecionados)`.
- `TransactionRow.tsx`: props `modoSelecao`/`selecionado`/`onToggleSelecao`. Checkbox (ui/checkbox) à esquerda no mobile e inline na célula "Tipo" no desktop (sem mudar o nº de colunas do header). Gate do clique: no modo seleção o clique (e Enter/Espaço) MARCA/DESMARCA; fora do modo mantém abrir o sheet de edição. Botões de ação da linha ocultos no modo seleção.

### Task 2 — BatchActionBar + RecategorizarDialog ligados às actions
- `BatchActionBar.tsx`: pílula escura flutuante (`bg-[var(--color-text-primary)]`, texto branco) acima do BottomNav; só aparece com `count > 0`. Selo "N selecionados" + soma `formatBRL` (mono) + 4 botões ≥44px: Marcar pago, Recategorizar, Excluir (abre confirmação no padrão DeleteDialog), ✕ Cancelar.
- `RecategorizarDialog.tsx`: Dialog com Select das categorias da Casa (empresaId === null) + "Aplicar a N lançamentos" (≥44px) e Cancelar.
- Ligação na `TransactionList`: `useTransition` chama `marcarPagoLoteAction` / `recategorizarLoteAction` / `excluirLoteAction` com `Array.from(selecionados)`; sucesso limpa a seleção; `puladas > 0` mostra aviso pt-BR ("a definir" no marcar-pago; par de pró-labore no excluir).

## Deviations from Plan

None - plan executed exactly as written. (Projeto não é worktree; commit atômico no padrão pedido, sem SUMMARY/STATE/ROADMAP.)

## Verification

- `npm run build`: verde (rota /lancamentos 31.8 kB).
- `npx vitest run`: 33 arquivos, 389 testes, todos passando.

## Roteiro de verificação visual (manual)

1. Abrir `/lancamentos` num mês com vários lançamentos.
2. Tocar em "Selecionar" no cabeçalho do cartão → checkboxes aparecem nas linhas e surge "Selecionar todos (N)".
3. Marcar 2+ linhas (clicar na linha marca) → pílula escura flutuante mostra "N selecionados" + a soma R$.
4. "Marcar pago" → os em aberto viram pagos; se houver "a definir", aparece o aviso pt-BR e eles não são marcados; seleção limpa.
5. "Recategorizar" → abre o seletor de categorias da Casa; aplicar troca a categoria dos selecionados; seleção limpa.
6. "Excluir" → pede confirmação; confirmar remove os selecionados (par de pró-labore é pulado com aviso); seleção limpa.
7. "Cancelar" (header ou ✕ da barra) → sai do modo e limpa a seleção.
8. Regressão: fora do modo seleção, clicar numa linha ainda abre a edição (sheet).

## Self-Check: PASSED

- FOUND: src/app/(authed)/lancamentos/_components/BatchActionBar.tsx
- FOUND: src/app/(authed)/lancamentos/_components/RecategorizarDialog.tsx
- FOUND (modified): TransactionList.tsx, TransactionRow.tsx
- FOUND: commit 1ee6cc8
