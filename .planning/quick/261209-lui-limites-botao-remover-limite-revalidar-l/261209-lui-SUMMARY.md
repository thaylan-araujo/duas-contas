---
phase: quick-261209-lui
plan: 01
subsystem: planejamento/limites
status: complete
tags: [ui, server-actions, limites, revalidate, acessibilidade]
requires:
  - clearCategoriaTetoAction (já existente)
  - saveCategoriaTetoAction (já existente)
provides:
  - "Botão Remover visível na tela /limites (categorias com limite)"
  - "revalidatePath('/limites') em save e clear"
  - "Pills coesos (tokens) no editor de limite"
affects:
  - src/app/(authed)/limites/page.tsx (atualiza na hora após mutação)
  - src/app/(authed)/planejamento/_components/CategoriaTetoList.tsx (consumidor, props inalteradas)
tech-stack:
  added: []
  patterns:
    - "Pill do app: rounded-full + border border-border + bg-card + min-h-[44px]"
    - "Ícone X de lucide-react; cn de @/lib/utils"
    - "revalidatePath aditivo por rota após Server Action"
key-files:
  created: []
  modified:
    - src/app/(authed)/planejamento/_lib/actions.ts
    - src/app/(authed)/planejamento/_components/InlineCategoriaTetoEditor.tsx
decisions:
  - "Botão Remover só no ramo com limite (limitCents !== null) — some quando não há limite"
  - "Remover chama clearCategoriaTetoAction direto dentro de startTransition, sem passar pelo input"
  - "Estilos só com tokens (bg-card/border-border/text-casa/text-destructive); nenhum hex novo, dark-safe"
metrics:
  duration: ~5min
  completed: 2026-12-09
  tasks: 2
  files: 2
---

# Quick 261209-lui: Limites — botão Remover limite + revalidar /limites Summary

Tela /limites agora tem afordance explícita de remover limite (ícone X + aria-label pt-BR, ≥44px) apenas em categorias que têm limite, os botões do editor viraram pills coesos só com tokens, e as Server Actions passaram a revalidar também `/limites` para a lista atualizar na hora.

## O que foi feito

### Task 1 — Revalidar /limites nas duas actions (aditivo)
- `saveCategoriaTetoAction` e `clearCategoriaTetoAction` agora chamam `revalidatePath('/limites')` em adição aos `revalidatePath('/planejamento')` e `revalidatePath('/visao-geral')` já existentes.
- Mudança puramente aditiva: schema, validação Zod, getUserId e services intactos.
- Verificação: `grep -c "revalidatePath('/limites')"` retorna **2**.
- Commit: `939a25a`

### Task 2 — Botão Remover visível + pills no InlineCategoriaTetoEditor
- Imports adicionados: `X` de `lucide-react` e `cn` de `@/lib/utils`.
- **Sem limite** (`limitCents === null`): pill discreto "Definir limite de <categoria>" (`rounded-full border border-border bg-card px-4 min-h-[44px] text-text-secondary`, hover `hover:border-casa hover:text-casa`), sem `hover:underline`. Mantém o `onClick` que entra em edição.
- **Com limite** (`limitCents !== null`): container `inline-flex items-center gap-1` com:
  1. Pill "Limite R$ X" clicável para editar inline (`font-mono text-casa`), valor via `formatBRL`.
  2. Botão de remover com ícone `X` (`h-4 w-4`), `aria-label="Remover limite de <categoria>"`, alvo `min-h-[44px] min-w-[44px]`, hover `hover:bg-destructive/10 hover:text-destructive`. `type="button"`, `onClick` roda `clearCategoriaTetoAction(month, categoryId)` dentro de `startTransition`.
- A afordance de remover **só** existe no ramo com limite.
- Preservados: ramo `isPending` (Skeleton), ramo de input (editing), `handleBlur` completo e as props do componente. `CategoriaTetoList.tsx` não foi tocado.
- Verificação: `prisma generate && rm -rf .next && next build` concluiu sem erros (sem `--turbopack`).
- Commit: `4caadc5`

## Verification

- `grep -c "revalidatePath('/limites')" actions.ts` → **2** ✅
- `npx prisma generate && rm -rf .next && npx next build` → build concluído, rota `/limites` compilada ✅
- `npx vitest run` → **557 passed (47 files)**, nenhum teste quebrado ✅

## Deviations from Plan

**1. [Rule 3 - Blocking] Binários via `npx`**
- **Found during:** Task 2 (verificação de build)
- **Issue:** Os comandos literais do plano (`prisma`, `next`) não estão no PATH global — "command not found".
- **Fix:** Rodados via `npx prisma generate` e `npx next build` (binários locais do projeto). Mesma semântica, sem `--turbopack`.
- **Files modified:** nenhum (apenas forma de invocação do comando).
- **Commit:** n/a

Fora isso: plano executado exatamente como escrito.

## Known Stubs

Nenhum.

## Threat Flags

Nenhuma nova superfície de segurança. A ação `clearCategoriaTetoAction` já existia, continua lendo `userId` da sessão (nunca do form) e valida `month`/`categoryId`.

## Self-Check: PASSED

- FOUND: src/app/(authed)/planejamento/_lib/actions.ts (modificado, revalidate ×2)
- FOUND: src/app/(authed)/planejamento/_components/InlineCategoriaTetoEditor.tsx (botão Remover + pills)
- FOUND commit: 939a25a (Task 1)
- FOUND commit: 4caadc5 (Task 2)
