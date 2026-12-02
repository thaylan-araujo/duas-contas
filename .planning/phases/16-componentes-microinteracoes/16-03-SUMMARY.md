---
phase: 16-componentes-microinteracoes
plan: 03
subsystem: lancamentos / ui
tags: [microinteracoes, tooltip, radix, destaque, transicoes, VIS-04]
requires:
  - "16-01 (lista em cartão único — TransactionRow/List)"
  - "16-02 (segmented control + controles no novo padrão)"
provides:
  - "components/ui/tooltip.tsx (shadcn/Radix)"
  - "tooltips pt-BR nos botões só-ícone (editar/excluir/navegar mês)"
  - "destaque temporário da linha recém-criada (cor-clara do contexto)"
  - "transições suaves de hover/foco nas linhas"
affects:
  - "src/app/(authed)/lancamentos/_components/TransactionRow.tsx"
  - "src/app/(authed)/lancamentos/_components/TransactionList.tsx"
  - "src/app/(authed)/lancamentos/_components/TransactionSheet.tsx"
  - "src/app/(authed)/lancamentos/_components/MonthSelector.tsx"
  - "src/app/(authed)/lancamentos/_lib/actions.ts"
tech-stack:
  added: ["@radix-ui/react-tooltip@^1.4.1"]
  patterns: ["Tooltip shadcn/Radix (Provider/Root/Trigger/Content)", "?novo=<id> + estado efêmero + classe transitória para destaque de linha"]
key-files:
  created:
    - "src/components/ui/tooltip.tsx"
  modified:
    - "package.json"
    - "package-lock.json"
    - "src/app/(authed)/lancamentos/_components/TransactionRow.tsx"
    - "src/app/(authed)/lancamentos/_components/TransactionList.tsx"
    - "src/app/(authed)/lancamentos/_components/TransactionSheet.tsx"
    - "src/app/(authed)/lancamentos/_components/MonthSelector.tsx"
    - "src/app/(authed)/lancamentos/_lib/actions.ts"
decisions:
  - "Tooltip escuro usando bg-foreground + text-background (tokens existentes) — nenhuma cor nova"
  - "Destaque via ?novo=<id>: createTransactionAction passa a expor o id já retornado pelo service (sem mudar regra/cálculo/schema); TransactionList lê uma vez e limpa o param"
  - "Tinta pelo contexto da linha: empresaId null → bg-casa-light; senão bg-empresa-light; blink ~1,5s com transition-colors duration-500"
metrics:
  duration: "~6min"
  completed: "2026-12-02"
  tasks: 3
  files: 7
status: complete
---

# Phase 16 Plan 03: Microinterações + tooltip Summary

Microinterações sutis que confirmam ações no hub Lançamentos: tooltips pt-BR nos botões só-ícone (via componente shadcn/Radix novo), destaque temporário da linha recém-criada na cor-clara do contexto (Casa=azul-claro, Empresa=laranja-claro, sem cor nova) e transições suaves de hover/foco — tudo só visual, sem mexer em lógica/cálculo/dado/schema.

## O que foi feito

1. **Dependência** — instalado `@radix-ui/react-tooltip@^1.4.1`, pacote oficial da org Radix (WorkOS), mesma origem/padrão dos 10 outros `@radix-ui/*` já no projeto. Checkpoint de legitimidade do pacote confirmado antes do install.
2. **`components/ui/tooltip.tsx`** — componente shadcn re-exportando `TooltipProvider` / `Tooltip` / `TooltipTrigger` / `TooltipContent` sobre o Radix. Tooltip escuro (`bg-foreground`) com texto claro pequeno (`text-background text-xs`), `rounded-item`, `forwardRef` com `sideOffset`. Só tokens de tema existentes.
3. **Tooltips nos botões só-ícone** — `TransactionRow`: Editar (✏️) e Excluir (🗑️); `MonthSelector`: chevrons "Mês anterior" / "Próximo mês". `TooltipTrigger asChild` envolve os `<button>` existentes sem alterar layout/estilo; `aria-label` preservado; ≥44px intacto; `transition-colors` mantido.
4. **Destaque da linha recém-criada** — `createTransactionAction` agora expõe o `id` já retornado pelo service (parou de descartar o retorno; nada de regra/cálculo/schema muda). `TransactionSheet` marca `?novo=<id>` apenas na criação, preservando `?aba/?month/?empresaId`. `TransactionList` lê `?novo=` uma vez, guarda em estado efêmero, limpa o param (não repete no refresh) e passa `destacar` à linha correspondente. `TransactionRow` pisca ~1,5s em `bg-casa-light` (Casa) / `bg-empresa-light` (Empresa) com `transition-colors duration-500` e volta ao normal.

## Verificação

- `npm run build`: **Compiled successfully** (verde).
- `npx vitest run`: **319 passed (28 arquivos)** — nenhum teste de lógica alterado (o total subiu de 304 para 319 por fatias anteriores desta fase; todos verdes).
- `src/components/ui/tooltip.tsx` existe e exporta os 4 símbolos.
- `@radix-ui/react-tooltip` em `dependencies` do `package.json`.
- Nenhuma cor nova no `@theme` (só `bg-foreground`/`text-background`/`bg-casa-light`/`bg-empresa-light` já existentes).

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] Erro de tipo no narrowing `'id' in result`**
- **Found during:** Task 3 (build)
- **Issue:** Com `let result` recebendo o retorno unido de `updateTransactionAction` e `createTransactionAction`, o TS não narrava `result.id` para `string` (`Argument of type '{}' is not assignable to parameter of type 'string'`).
- **Fix:** Capturei o id do caminho de criação numa variável dedicada (`novoCriadoId`) em vez de reusar o `result` compartilhado; `result` ganhou anotação explícita `{ success; error? }`. Sem mudança de comportamento.
- **Files modified:** `src/app/(authed)/lancamentos/_components/TransactionSheet.tsx`
- **Commit:** 0969588

## Deferred Issues

- Warning de lint pré-existente em `TransactionSheet.tsx` (`'clearErrors' is defined but never used`) — fora do escopo desta fatia (não introduzido aqui); não corrigido para não tocar código não relacionado.

## Known Stubs

Nenhum.

## Self-Check: PASSED

- FOUND: src/components/ui/tooltip.tsx
- FOUND: src/app/(authed)/lancamentos/_components/TransactionRow.tsx
- FOUND: src/app/(authed)/lancamentos/_components/TransactionList.tsx
- FOUND: src/app/(authed)/lancamentos/_components/MonthSelector.tsx
- FOUND: src/app/(authed)/lancamentos/_lib/actions.ts
- RADIX-TOOLTIP-PRESENT (package.json)
- Commits: c8aafb0, 12ef32a, 476f93d, 0969588 — todos presentes no git log.
