---
phase: 34-tags
plan: 02
subsystem: ui
tags: [tags, chips, modal, drawer, inline-create, tailwind-v4, pt-br]

# Dependency graph
requires:
  - phase: 34-tags (34-01, commit bed2054)
    provides: tagIds no schema, createTagAction, getTags(userId), include tags na lista
provides:
  - "Campo Tags no modal (chips marcáveis + inline-create) com tagIds no submit"
  - "Chips das tags no drawer (linha 'Tags') e na linha (discretos, +N)"
  - "tag-visual.ts: paleta estática de cor do chip (corDaTag + TAG_CORES)"
affects: [34-03 (filtro por tag + gerenciar tags)]

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "Chips de tag marcáveis via RHF (tagIds em setValue), espelhando o inline-create de categoria"
    - "Paleta de cor PURA com classes Tailwind estáticas/literais (JIT v4), como empresa-cores.ts / lista-visual.ts"

key-files:
  created:
    - "src/app/(authed)/lancamentos/_lib/tag-visual.ts"
    - "src/app/(authed)/lancamentos/_lib/tag-visual.test.ts"
  modified:
    - "src/app/(authed)/lancamentos/_components/TransactionSheet.tsx"
    - "src/app/(authed)/lancamentos/_components/TransactionRow.tsx"
    - "src/app/(authed)/lancamentos/_components/TransactionDrawer.tsx"
    - "src/app/(authed)/lancamentos/_components/TransactionList.tsx"
    - "src/app/(authed)/lancamentos/page.tsx"

key-decisions:
  - "No modal, cada tag é um chip marcável (toggle de tagId em setValue) + input 'Nova tag' para criar na hora — discricionário do UI-SPEC (lista marcável vs combobox)"
  - "Chips na linha truncam em até 2 + '+N'; sem tags → nada renderizado (não poluir)"
  - "corDaTag resolve só 4 chaves (casa/dourado/cinza/neutro); desconhecida/null/undefined → NEUTRO (nunca classe inventada)"

patterns-established:
  - "Threading da prop tags: page.tsx (getTags em Promise.all) → TransactionList → TransactionSheet/Row/Drawer"
  - "Cor de tag é SÓ apresentação: classes estáticas literais, nunca entra em query (T-34-06 mitigado)"

requirements-completed: [TAGS-03, TAGS-04, TAGS-05]

# Metrics
duration: 7min
completed: 2026-12-08
status: complete
---

# Phase 34 Plan 02: Tags — atribuir no modal + chips Summary

**Campo Tags no modal (chips marcáveis + criar na hora, erro amigável no duplicado) enviando tagIds no save; chips das tags no drawer (linha "Tags") e na linha (discretos, +N); helper puro `tag-visual.ts` com paleta estática do Organiza+ (casa/dourado/neutros) e teste.**

## Performance

- **Duration:** ~7 min
- **Started:** 2026-12-08T23:31:37Z
- **Completed:** 2026-12-08T23:38:24Z
- **Tasks:** 3
- **Files:** 7 (2 criados + 5 modificados)

## Accomplishments
- `tag-visual.ts` (PURO, sem `'use client'`): `TAG_CORES_MAP` (casa→azul, dourado, cinza, neutro), `NEUTRO`, `TAG_CORES` e `corDaTag(color?)` com fallback neutro. Classes Tailwind COMPLETAS e literais — JIT do v4. 12 testes novos verdes (undefined/null/vazia/desconhecida → neutro; casa/dourado corretos; toda classe na lista permitida; TAG_CORES inclui casa+dourado).
- `TransactionSheet`: campo **Tags (opcional)** abaixo de Categoria, oculto no pró-labore. Chips `rounded-full` ≥44px que alternam seleção (✓ quando marcado, cor via `corDaTag`); input "Nova tag" + "Adicionar" que chama `createTagAction` — no sucesso acrescenta ao estado local, já marca o id e limpa; no duplicado mostra a mensagem amigável da action sem derrubar o form. `tagIds` entra no `defaultValues`/`reset` (vazio no create; `transaction.tags.map(t=>t.id)` ao editar) e flui no payload de create/update sem tratamento extra.
- `TransactionDrawer`: nova linha **"Tags"** na grade `<dl>` (mesmo estilo de Categoria/Conta/Data) com os chips ou "—" quando nenhuma.
- `TransactionRow`: sub-render `TagChips` reaproveitado nos dois layouts (mobile e desktop) — até 2 chips + "+N"; nada quando vazio.
- `page.tsx`/`TransactionList`: `getTags(userId)` no `Promise.all` existente, prop `tags` threaded até os três `TransactionSheet` (empty-state + create + edit do drawer), as duas `TransactionRow` e o `TransactionDrawer`.

## Task Commits

Commit único atômico (as três tasks formam uma fatia de UI coesa; a Task 1 foi TDD — teste RED confirmado antes da implementação, depois GREEN 12/12):

1. **Tasks 1+2+3: camada visual das Tags** — `3f8a051` (feat)

## Files Created/Modified
- `src/app/(authed)/lancamentos/_lib/tag-visual.ts` — paleta estática + corDaTag (criado)
- `src/app/(authed)/lancamentos/_lib/tag-visual.test.ts` — 12 testes puros (criado)
- `src/app/(authed)/lancamentos/_components/TransactionSheet.tsx` — campo Tags (chips + inline-create) + tagIds no submit
- `src/app/(authed)/lancamentos/_components/TransactionRow.tsx` — chips discretos (+N) nos dois layouts + prop tags ao drawer
- `src/app/(authed)/lancamentos/_components/TransactionDrawer.tsx` — linha "Tags" (chips ou "—") + tags à edição
- `src/app/(authed)/lancamentos/_components/TransactionList.tsx` — prop tags threaded aos sheets/row
- `src/app/(authed)/lancamentos/page.tsx` — getTags(userId) carregado e passado

## Decisions Made
- **Chips marcáveis (não combobox)**: o UI-SPEC deixou "combobox-com-chips vs lista marcável" à discrição do builder; optei por lista de chips marcáveis + input "Nova tag", espelhando o espírito do inline de categoria e mantendo o toque ≥44px.
- **Truncamento +N = 2 visíveis**: na linha, mostro até 2 chips e condenso o resto em "+N" para não competir com descrição/valor/status.
- **4 chaves de cor**: `casa`, `dourado`, `cinza`, `neutro` — todas com tokens já existentes no @theme; qualquer outra (inclusive null) cai no NEUTRO. Cor nunca entra em query (só classes de apresentação).

## Deviations from Plan
None — plano executado como escrito. Nenhuma mudança de schema/migração nem na lógica de valor/status/vencimento/parcela/pró-labore (o ramo read-only do par pró-labore segue intocado; o campo Tags é ocultado no modo pró-labore).

## Threat surface
- T-34-05 (IDOR inline-create): mitigado — a UI chama `createTagAction` sem enviar userId (lido da sessão em 34-01); chips vêm de `getTags(userId)`.
- T-34-06 (cor em query): mitigado — `corDaTag` só devolve classes estáticas literais; chave desconhecida → neutro. Cor nunca participa de query.
- T-34-07 (threading da prop tags): accept — tags só da Casa do próprio usuário (loader escopado).

Nenhuma superfície de segurança nova fora do `<threat_model>` do plano.

## Issues Encountered
None.

## User Setup Required
None.

## Next Phase Readiness
- Pronto para 34-03: o filtro por tag (FilterBar + `filtrarLancamentos`) e a tela "Gerenciar tags" podem consumir a mesma prop `tags` já threaded e o `corDaTag`.

## Checkpoint visual (conferência humana no app)
1. Abrir **Novo lançamento** → o campo **Tags (opcional)** aparece abaixo de Categoria, com os chips das tags existentes e o input "Nova tag".
2. Digitar um nome novo (ex.: "Mercado") → "Adicionar" → o chip aparece já marcado (✓). Repetir o mesmo nome → erro amigável "Já existe uma tag com este nome." sem fechar o modal.
3. Marcar 1–2 chips e **Salvar** → a linha do lançamento mostra os chips pequenos; com 3+ tags, aparece "+N".
4. Clicar a linha → o **drawer** abre com a linha **"Tags"** (chips); num lançamento sem tags, a linha mostra "—".
5. **Editar** um lançamento com tags → os chips já vêm pré-marcados.

## Self-Check: PASSED

- Arquivos criados/modificados confirmados no disco (7) + SUMMARY.
- Commit `3f8a051` confirmado no histórico.
- `npm run build` (sem turbopack) verde; `npx vitest run` 466/466 verde (454 + 12 novos).

---
*Phase: 34-tags*
*Completed: 2026-12-08*
