---
phase: 12-casa-3-blocos
plan: 03
subsystem: lancamentos-limites
status: complete
tags: [ui-rename, deep-link, reuse, category-type-toggle, variavel-only]
requires:
  - "CRUD de categoria carregando tipo (schema/service/action) + getVariavelCategorySpending (12-01)"
  - "Contrato de deep-link ?aba=limites já em uso na Visão Geral (12-02)"
provides:
  - "Aba de edição renomeada 'Tetos & categorias' → 'Limites' (value/deep-link ?aba=limites)"
  - "Aba Limites lista TODAS as categorias VARIAVEL (incl. gasto 0), nenhuma CONTA — limite impossível numa Conta por construção"
  - "Microcopy 'Definir limite de <categoria>' + 'Limite R$ X' (vocabulário 'limite', não 'teto')"
  - "Toggle de tipo Conta|Variável por categoria da Casa em Gerenciar categorias (só no grupo Casa)"
affects: []
tech-stack:
  added: []
  patterns:
    - "Lista 'definir limite' montada do CONJUNTO de categorias por tipo (getCategories filtrado) — não de um groupBy de gasto — garante VARIAVEL com gasto 0 e exclui CONTA"
    - "Gasto via leitor dedicado getVariavelCategorySpending; getCasaCategorySpending (Fase 11) não é tocado"
    - "Toggle reusa updateCategoryAction (tipo plumado em 12-01); gate isCasa controla a renderização do controle"
key-files:
  created: []
  modified:
    - "src/app/(authed)/lancamentos/_components/LancamentosTabs.tsx"
    - "src/app/(authed)/lancamentos/page.tsx"
    - "src/app/(authed)/lancamentos/_components/TetosTabContent.tsx"
    - "src/app/(authed)/planejamento/_components/InlineCategoriaTetoEditor.tsx"
    - "src/app/(authed)/planejamento/_components/CategoriaTetoList.tsx"
    - "src/app/(authed)/lancamentos/_components/ManageCategoriesSheet.tsx"
decisions:
  - "Prop tetos de LancamentosTabs renomeada para limites (consistência com o contrato de deep-link ?aba=limites); value/label obrigatoriamente 'limites'/'Limites'"
  - "Lista da aba montada a partir do conjunto tipo=VARIAVEL (getCategories filtrado por empresaId null + tipo), com gasto de getVariavelCategorySpending e limites de getCategoryBudgets — não de loadAcompanhamentoData/getCasaCategorySpending (que é groupBy de gasto e deixaria VARIAVEL sem gasto de fora)"
  - "Subtítulo compartilhado de CategoriaTetoList 'Teto mensal é referência' → 'Limite mensal é referência' (a mesma lista interativa alimenta a aba Limites; vocabulário 'limite' do UI-SPEC §3)"
  - "Toggle de tipo com estado de pending próprio (typingId) separado de editingId/deletingId; erro inline reusa o mapa errors por id"
metrics:
  duration: ~16min
  completed: 2026-11-30
  tasks_completed: 3
  files_touched: 6
---

# Phase 12 Plan 03: Aba "Limites" (VARIAVEL-only) + toggle de tipo da categoria — Summary

Renomeia a aba de edição "Tetos & categorias" para **"Limites"** (value/deep-link `?aba=limites`), faz a aba listar **todas as categorias VARIAVEL** (inclusive gasto 0 no mês) montadas a partir do conjunto por tipo — nenhuma CONTA, então definir limite numa Conta é impossível por construção — troca a microcopy por linha para **"Definir limite de <categoria>"**, e adiciona um **toggle Conta|Variável** por categoria da Casa em Gerenciar categorias. Sem nenhuma mudança de DB/schema/migração.

## What Was Built

**Task 1 — Aba renomeada para "Limites" (commit c9134fc).** Em `LancamentosTabs.tsx`: `TabsTrigger` e `TabsContent` passam a `value="limites"` com rótulo "Limites"; a prop `tetos` foi renomeada para `limites` (tipo `React.ReactNode`) por consistência com o contrato de deep-link, e `hasCasaTabs` atualizado. Em `page.tsx`: a prop `limites` casa o conteúdo (`TetosTabContent` só no gate `isCasa`), e o roteamento genérico (`abaAtiva = aba ?? 'lancamentos'`) faz `?aba=limites` selecionar a aba automaticamente. O mecanismo de troca de aba (`handleChange`) e o refresh pós-mutação ficaram inalterados. **Nenhuma referência ao value `"tetos"` resta.**

**Task 2 — Lista VARIAVEL-only + microcopy "Definir limite de <categoria>" (commit 64acc47).** `TetosTabContent.tsx` passa a título "Limites" + subtítulo "Defina um limite por categoria variável e gerencie suas categorias", mantendo `ManageCategoriesButton` e a `CategoriaTetoList` interativa. A **fonte da lista** mudou (WARNING 3): em vez de derivar de `loadAcompanhamentoData`/`getCasaCategorySpending` (groupBy de gasto — uma VARIAVEL sem lançamento ficaria de fora), a lista é montada a partir do **conjunto de categorias da Casa tipo=VARIAVEL** (`getCategories` filtrado por `empresaId === null && tipo === 'VARIAVEL'`), com o gasto do mês de `getVariavelCategorySpending` (12-01) e os limites de `getCategoryBudgets`, via `computeCategoriaStatus` — o MESMO molde de `CategoriaAcompanhamento`, mas partindo das categorias. Resultado: toda VARIAVEL aparece (gasto 0 quando não há lançamento) e **nenhuma CONTA aparece**. `getOrCopyCategoryBudgets` é chamado antes de ler (idempotente), igual ao loader da Fase 11. `InlineCategoriaTetoEditor.tsx` ganhou a prop `categoryName` e passou a mostrar "Definir limite de <categoria>" (sem limite) e "Limite R$ X" (definido) — a mecânica de parse/salvar/limpar (`saveCategoriaTetoAction`/`clearCategoriaTetoAction`) ficou intacta; `CategoriaTetoList.tsx` passa `categoryName={cat.name}` ao editor.

**Task 3 — Toggle de tipo Conta|Variável por categoria da Casa (commit 3dbdbc7).** `ManageCategoriesSheet.tsx`: `renderCategoryRow(cat, isCasa)` ganhou um controle segmentado Conta|Variável, renderizado **apenas quando `isCasa === true`** (chamadas separadas `casaCategories.map(cat => renderCategoryRow(cat, true))` e `empresaCategories.map(cat => renderCategoryRow(cat, false))`) — nunca no grupo Empresa. O estado inicial vem de `cat.tipo` (`aria-pressed`); alternar chama `updateCategoryAction(null, { id: cat.id, name: cat.name, tipo: novoTipo })` dentro de `startTransition`, com pending próprio (`typingId`) e erro inline no mapa `errors` existente. Como o service de 12-01 reduziu o guard `isDefault` à renomeação, marcar uma categoria padrão como CONTA/VARIAVEL funciona. Rótulos pt-BR "Conta"/"Variável", alvos ≥44px. `updateCategoryAction` já faz `revalidatePath('/lancamentos')`, então a mudança reflete em-página.

## Tests

- Suite completa: **250/250 testes passando** (`npx vitest run`) — idêntico ao baseline de 12-01/12-02, sem regressão.
- `npx tsc --noEmit`: limpo (após cada task). `npm run build`: limpo (exit 0; rotas `/lancamentos`, `/visao-geral` geradas).
- Esta fatia é renomeação/reorg de UI reaproveitando componentes e leitores existentes (`getVariavelCategorySpending`/`getCategoryBudgets`/`computeCategoriaStatus` já testados) + o toggle que chama a action de 12-01; não exigiu novos testes unitários.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 2 - Consistência de vocabulário] Subtítulo compartilhado "Teto mensal é referência" → "Limite mensal"**
- **Found during:** Task 2 (varredura de texto visível "Teto")
- **Issue:** `CategoriaTetoList` (lista interativa reusada pela aba Limites E pela Visão Geral §3 Variável) exibia o subtítulo "Teto mensal é referência — nunca bloqueia um lançamento", conflitando com o hard-constraint "vocabulário 'limite' (não 'teto') na aba".
- **Fix:** subtítulo passou a "Limite mensal é referência — nunca bloqueia um lançamento" (vocabulário correto no UI-SPEC §3, onde limite = variável).
- **Files modified:** `CategoriaTetoList.tsx`
- **Commit:** 64acc47

Nenhum outro desvio. Comentários de código ainda citam "teto"/`CeilingEditor` (D-03) por fidelidade histórica, mas **nenhum texto visível** usa "Definir teto"/"Teto". `getCasaCategorySpending` e `loadAcompanhamentoData` (Fase 11) não foram tocados — em `TetosTabContent` aparecem só em comentários explicando que NÃO são usados como fonte.

## Confirmações exigidas

- **Aba "Limites" lista SÓ categorias VARIAVEL:** a lista é montada do conjunto `tipo === 'VARIAVEL'` da Casa (`getCategories` filtrado), com gasto de `getVariavelCategorySpending` e limites de `getCategoryBudgets`. Toda VARIAVEL aparece inclusive com gasto 0 (vem do conjunto, não do groupBy). **NENHUMA categoria CONTA** entra no conjunto.
- **Nenhum controle "definir limite" numa categoria CONTA (critério verificável):** a UI de limite (`CategoriaTetoList` + `InlineCategoriaTetoEditor`) só recebe `categorias` montadas do conjunto VARIAVEL; uma categoria CONTA nunca é passada à lista → o botão "Definir limite" nunca é renderizado para ela. Prevenção por construção (T-12-09).
- **Toggle de tipo funciona e é Casa-only:** o controle Conta|Variável só é renderizado quando `isCasa === true`; o grupo Empresa (`renderCategoryRow(cat, false)`) nunca o renderiza (T-12-10). Alternar persiste via `updateCategoryAction` com `tipo` (findFirst `{ id, userId }` no service — T-12-08); erro aparece inline por linha.
- **Fase 11 intacta:** `getCasaCategorySpending` segue com 2 referências no loader do planejamento; `ContasFixasBloco`, `TransactionSheet`, os leitores "posso gastar"/empresa/R-1 e `loadAcompanhamentoData` não foram alterados.
- **Sem mudanças de DB/schema/migração:** nenhuma alteração em `prisma/`; nenhuma migração rodada.

## Commits

- c9134fc — feat(12-03): renomeia aba 'Tetos & categorias' para 'Limites' (?aba=limites)
- 64acc47 — feat(12-03): aba Limites lista todas as categorias VARIAVEL + microcopy 'Definir limite de <categoria>'
- 3dbdbc7 — feat(12-03): toggle de tipo Conta|Variável por categoria da Casa em Gerenciar categorias

## Self-Check: PASSED

- TetosTabContent.tsx / ManageCategoriesSheet.tsx / LancamentosTabs.tsx: FOUND (modificados)
- Commits c9134fc, 64acc47, 3dbdbc7: FOUND
- value "tetos" em LancamentosTabs: 0 ocorrências; "Definir teto" visível: 0
- tsc limpo + build limpo + 250/250 testes: confirmado
