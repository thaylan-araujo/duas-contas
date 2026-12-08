---
phase: 34-tags
plan: 01
subsystem: database
tags: [prisma, tags, server-actions, m2m, zod, idor]

# Dependency graph
requires:
  - phase: 34-tags (schema/migração, commit 6bd5497)
    provides: modelo Tag + relação M2M Transaction.tags (@@unique([userId, name]))
provides:
  - "Services de Tag (getTags/create/rename/delete) escopados por userId"
  - "Persistência M2M das tags no create (connect) e update (set) de lançamento"
  - "tagIds opcional no transactionSchema + tagCreateSchema/tagUpdateSchema"
  - "Server actions de Tag (create/rename/delete) com userId da sessão e erro de unique amigável"
  - "getTags(userId) no loader + include tags na query da lista de lançamentos"
affects: [34-02 (modal/chips de tags), 34-03 (filtro/gerenciar tags)]

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "Tag services espelham Category services, mas excluir tag é sempre permitido (não apaga lançamento)"
    - "M2M connect no create / set no update: undefined preserva, [] limpa, [ids] substitui"

key-files:
  created:
    - "src/app/(authed)/lancamentos/_lib/service-tags.test.ts"
  modified:
    - "src/app/(authed)/lancamentos/_lib/schema.ts"
    - "src/app/(authed)/lancamentos/_lib/service.ts"
    - "src/app/(authed)/lancamentos/_lib/actions.ts"
    - "src/app/(authed)/lancamentos/_lib/loader.ts"

key-decisions:
  - "Excluir tag não tem guard de 'tem lançamento' (diferente de categoria): remove só a tag e os vínculos M2M, nunca o lançamento"
  - "tagIds undefined preserva os vínculos no update; [] limpa; [ids] substitui via tags.set"
  - "renameTagAction também traduz erro de unique (pode colidir ao renomear) além de 'Tag não encontrada.'"

patterns-established:
  - "Services de Tag escopados por userId via findFirst { id, userId } antes de update/delete (IDOR)"
  - "Persistência M2M condicional: connect só quando tagIds?.length no create; set só quando tagIds !== undefined no update"

requirements-completed: [TAGS-01, TAGS-02]

# Metrics
duration: 6min
completed: 2026-12-08
status: complete
---

# Phase 34 Plan 01: Tags — camada de dados Summary

**Services/actions de Tag (CRUD escopado por userId via IDOR), persistência M2M das tags no create/update de lançamento (connect/set), tagIds opcional no schema e getTags + include tags na lista.**

## Performance

- **Duration:** 6 min
- **Started:** 2026-12-08T23:23:39Z
- **Completed:** 2026-12-08T23:29:22Z
- **Tasks:** 3
- **Files modified:** 5 (4 modificados + 1 criado)

## Accomplishments
- Services de Tag (`getTags`, `createTagService`, `renameTagService`, `deleteTagService`) todos escopados por userId; excluir tag remove só a tag e os vínculos M2M, nunca apaga lançamento.
- `createTransactionService`/`updateTransactionService` persistem as tags via M2M (`connect` no create, `set` no update) sem tocar em valor/status/vencimento/parcela/pró-labore.
- `transactionSchema` ganhou `tagIds` opcional; `updateTransactionSchema` herda via `.extend`; novos `tagCreateSchema`/`tagUpdateSchema`.
- Server actions de Tag (create/rename/delete) com userId da sessão (nunca de input) e erro de unique traduzido para "Já existe uma tag com este nome.".
- `getTags(userId)` no loader + `tags: true` no include de `getTransactions` (alimenta os chips 34-02 e o filtro 34-03).
- 15 testes novos (IDOR, unique, delete não apaga lançamento, connect/set) — suíte completa 454 testes verde.

## Task Commits

Commit único atômico (as três tasks compartilham os mesmos arquivos de `_lib`):

1. **Task 1+2+3: camada de dados das Tags** - `bed2054` (feat)

_Nota: as tasks 1 e 2 eram TDD; o teste foi escrito já cobrindo o comportamento final e validado (15/15 verdes) antes do commit._

## Files Created/Modified
- `src/app/(authed)/lancamentos/_lib/schema.ts` - `tagIds` opcional no transactionSchema + tagCreateSchema/tagUpdateSchema + tipos
- `src/app/(authed)/lancamentos/_lib/service.ts` - getTags/create/rename/deleteTagService + M2M connect/set no create/update de transação
- `src/app/(authed)/lancamentos/_lib/actions.ts` - createTag/renameTag/deleteTagAction (userId da sessão, revalidatePath, unique amigável)
- `src/app/(authed)/lancamentos/_lib/loader.ts` - getTags(userId) + include tags na query da lista
- `src/app/(authed)/lancamentos/_lib/service-tags.test.ts` - 15 testes (criado)

## Decisions Made
- **Excluir tag é sempre permitido**: ao contrário de categoria (que conta lançamentos e bloqueia), excluir uma tag remove só a tag e o join implícito `_TagToTransaction` — o lançamento permanece. Teste assegura que `transaction.delete/deleteMany` nunca é chamado.
- **Semântica de tagIds no update**: `undefined` preserva os vínculos existentes; `[]` limpa; `[ids]` substitui via `tags.set`. No create usa `tags.connect` só quando `tagIds?.length`.
- **Unique no rename também**: `renameTagAction` traduz tanto 'Tag não encontrada.' quanto o erro de unique (renomear para um nome já usado colide com `@@unique([userId, name])`).

## Deviations from Plan

None - plan executado exatamente como escrito. Nenhuma mudança de schema/migração (modelo Tag e M2M já existiam no commit 6bd5497).

## Issues Encountered
None.

## User Setup Required
None - nenhuma configuração de serviço externo necessária.

## Next Phase Readiness
- Fundação pronta para 34-02 (modal/chips de tags no drawer de lançamento) e 34-03 (filtro por tag + tela de gerenciar).
- `getTags(userId)` e o include `tags` na lista já disponíveis para a UI consumir.
- Build (sem turbopack) e suíte vitest completa verdes.

## Self-Check: PASSED

- Todos os 5 arquivos de código + SUMMARY existem no disco.
- Commit `bed2054` confirmado no histórico.

---
*Phase: 34-tags*
*Completed: 2026-12-08*
