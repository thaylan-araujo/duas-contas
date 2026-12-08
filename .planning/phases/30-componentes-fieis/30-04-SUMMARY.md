---
phase: 30-componentes-fieis
plan: 04
subsystem: lancamentos-ui
status: complete
tags: [ui, batch-actions, lancamentos, fidelidade-visual]
requires:
  - src/app/(authed)/lancamentos/_components/BatchActionBar.tsx
  - src/components/ui/tooltip.tsx
provides:
  - "BatchActionBar fiel ao print 28: pílula escura flutuante no topo (desktop) + ações em ícone com aria-label/tooltip"
affects:
  - src/app/(authed)/lancamentos/_components/TransactionList.tsx (renderiza a barra — sem mudança: contrato de props inalterado)
tech-stack:
  added: []
  patterns:
    - "Botões só-ícone com aria-label obrigatório + Tooltip (padrão QuickAddFab)"
    - "Pílula fixa reposicionada via classes (bottom no mobile, lg:top-24 no desktop)"
key-files:
  created: []
  modified:
    - src/app/(authed)/lancamentos/_components/BatchActionBar.tsx
decisions:
  - "Mobile mantém a pílula no rodapé (bottom-20) e o topo (lg:top-24) aplica-se só no desktop, evitando conflito com o header — permitido pela discrição do plano."
  - "Tooltip adicionado (opcional no plano) para reforçar os ícones, reusando @/components/ui/tooltip já presente; aria-label continua obrigatório em todos os botões só-ícone."
metrics:
  duration: ~8min
  completed: 2026-12-08
  tasks: 1
  files: 1
---

# Phase 30 Plan 04: Barra de ações em lote (BatchActionBar) Summary

Reposicionamento e iconificação puramente presentacional da `BatchActionBar` para ficar fiel ao print 28 do Organizze: pílula escura flutuante no topo (desktop) com ✕ cancelar no início, selo "N selecionado(s)", soma R$ (mono) e ações em ícone (Check/Tag/Trash2) com aria-label + tooltip — sem tocar em nenhuma lógica, callback ou no Dialog de confirmação.

## What Was Built

- **Reposição ao topo (desktop):** o contêiner `fixed` passou de `bottom-20 … lg:bottom-6` para `bottom-20 … lg:bottom-auto lg:top-24`. No mobile a pílula continua cômoda acima do BottomNav (rodapé); no desktop flutua centralizada abaixo da linha de controles/filtros. `pointer-events-none` no externo e `pointer-events-auto` na pílula foram mantidos.
- **Ações em ícone:** "Marcar pago", "Recategorizar" e "Excluir" viraram botões só-ícone (`size={18}`) com `aria-label` pt-BR e `Tooltip` com o mesmo texto. O ✕ cancelar foi movido para o INÍCIO da pílula (fiel ao print 28). Todos ≥44px (`min-h-[44px] min-w-[44px]`).
- **Preservado integralmente:** contador em selo (`bg-white/20`), soma `formatBRL(somaCents)` (mono/`tabular-nums`), estado `confirmarExcluir`, gate `count <= 0`, `pending`/`aria-busy`, o `Dialog` de confirmação de exclusão e os callbacks `onMarcarPago`/`onRecategorizar`/`onExcluir`/`onCancelar`. Contrato de props inalterado — a `TransactionList` não precisou de ajuste.
- **Tokens:** pílula `bg-[var(--color-text-primary)]` + `text-white`; ações `bg-white/15 hover:bg-white/25`; excluir `bg-red-500/90 hover:bg-red-500`. Nenhuma cor nova.

## Deviations from Plan

None - plan executed exactly as written. O Tooltip (marcado como opcional/discrição no plano) foi incluído reusando o componente já presente.

## Verification

- `npm run build` — verde (rota /lancamentos compila; sem erro de tipo/import/variável não usada).
- `npx vitest run` — verde: 37 arquivos, 430 testes passando. Os testes de `_lib` (service-lote/seleção) não foram tocados.
- Gates grepáveis (todos satisfeitos): `top-*` ≥1; os 3 `aria-label` das ações =1 cada; `selecionado` =10; `formatBRL(somaCents)` =1; callbacks =12 (≥4); `confirmarExcluir` =2; `var(--color-text-primary)` =1; `min-h-[44px]` =6.

## Manual (humano)

Entra no checkpoint humano consolidado da fase: em Lançamentos, ligar a seleção, marcar 2+ linhas → confirmar a pílula escura no TOPO (desktop) com contador/soma e ícones; testar Marcar pago / Recategorizar / Excluir (com confirmação) / ✕ Cancelar.

## Self-Check: PASSED

- FOUND: src/app/(authed)/lancamentos/_components/BatchActionBar.tsx
- FOUND commit: b7f6953
