---
quick_id: 261208-c7i
type: quick
status: complete
completed: 2026-12-08
commit: 88dcf0c
key-files:
  modified:
    - src/app/(authed)/lancamentos/_components/TransactionRow.tsx
---

# Quick 261208-c7i: Clique na linha de desktop abre o drawer — Summary

Corrigido o bug da Fase 19 (19-03) em que, no desktop, clicar numa linha da tabela de lançamentos não abria o drawer de detalhes. Agora o `<tr>` de desktop chama `handleRowClick` sempre (fora do modo-seleção abre o drawer; no modo marca o checkbox), e os botões lápis/lixeira param a propagação do clique para não dispararem o drawer junto.

## O que mudou

**`<tr>` de desktop (layout `hidden lg:table-row`):**
- `onClick={handleRowClick}` incondicional (removido `modoSelecao ? ... : undefined`).
- `role="button"`, `tabIndex={0}`, `onKeyDown={handleRowKeyDown}` sempre presentes.
- `cursor-pointer` sempre na className (antes só no `modoSelecao`).
- `aria-label` condicional: no modo → `Selecionar lançamento: ${descrição}`; fora → `Ver detalhes: ${descrição}` (alinhado ao mobile).

**Célula de ações (fora do modo seleção):**
- Botão lápis: `e.stopPropagation()` antes de `setSheetOpen(true)`.
- Botão lixeira: `e.stopPropagation()` antes de `setDeleteOpen(true)`.
- Botão "Marcar pago" e checkbox já tinham `stopPropagation` — mantidos.

Mobile, lógica de `handleRowClick` e do modo-seleção não foram tocados.

## Deviations from Plan

None - plan executed exactly as written.

## Verificação

- `npm run build` — verde.
- `npx vitest run` — 34 arquivos, 399 testes, todos verdes.
- `grep "onClick={handleRowClick}"` → 2 ocorrências (mobile + desktop).

## Como testar (manual)

- Desktop: clique numa linha (fora dos botões) → abre o drawer de detalhes.
- Desktop: clique no lápis → abre edição (sem abrir o drawer); clique na lixeira → abre excluir (sem abrir o drawer).
- Desktop em modo-seleção: clique na linha marca/desmarca o checkbox.
- Mobile: comportamento inalterado (já abria o drawer).

## Self-Check: PASSED

- FOUND: src/app/(authed)/lancamentos/_components/TransactionRow.tsx
- FOUND: commit 88dcf0c
