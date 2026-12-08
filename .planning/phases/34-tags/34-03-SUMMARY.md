---
phase: 34-tags
plan: 03
subsystem: lancamentos
status: complete
tags: [filtro, tags, pure-function, sheet, filterbar]
requires:
  - "34-01: tag services/actions (rename/delete/getTags) + include { tags: true }"
  - "34-02: tags fluindo na lista (transactions carregam tags: Tag[])"
provides:
  - "filtrarLancamentos filtra por tag (critério opcional tagId, single-tag, puro)"
  - "FilterBar com dropdown 'Tags' (Todas + uma por tag); Limpar reseta a tag"
  - "ManageTagsSheet (renomear/excluir) acessível pelo ⋮ de Lançamentos"
affects:
  - "src/app/(authed)/lancamentos (lista, filtros, gerenciar tags)"
tech-stack:
  added: []
  patterns:
    - "função pura + genérico com forma mínima opcional (tags?: { id: string }[]) sem acoplar ao Prisma"
    - "chip-dropdown shadcn Select no mesmo padrão de Tipo/Categoria/Status"
    - "sheet de gerenciamento inline (Check/X) espelhando ManageCategoriesSheet"
key-files:
  created:
    - "src/app/(authed)/lancamentos/_components/ManageTagsSheet.tsx"
  modified:
    - "src/app/(authed)/lancamentos/_lib/lista-visual.ts"
    - "src/app/(authed)/lancamentos/_lib/lista-visual.test.ts"
    - "src/app/(authed)/lancamentos/_components/FilterBar.tsx"
    - "src/app/(authed)/lancamentos/_components/TransactionList.tsx"
decisions:
  - "Filtro single-tag (MVP) — 'TODAS' é o neutro, igual a categoriaId"
  - "ManageTagsSheet é lista simples (sem Padrão/toggle de tipo/split Casa×Empresa) — tags são só da Casa"
  - "Criar tag permanece inline no modal (34-02); o gerenciador só renomeia/exclui"
metrics:
  duration: "~6min"
  completed: "2026-12-08"
  tasks: 3
  files: 5
requirements: [TAGS-06, TAGS-07]
---

# Phase 34 Plan 03: Filtrar por tag + Gerenciar tags Summary

Fecha o ciclo de tags: a função pura `filtrarLancamentos` ganha um critério opcional `tagId` (single-tag, com 7 testes novos em vitest node), a `FilterBar` ganha um chip-dropdown "Tags" no mesmo estilo dos demais filtros, e o menu ⋮ de Lançamentos ganha "Gerenciar tags" (sheet de renomear/excluir espelhando `ManageCategoriesSheet`). O rodapé Saldo×Previsto passa a refletir o filtro por tag de brinde, sem lógica nova.

## O que foi construído

### Task 1 — `filtrarLancamentos` com critério de tag (TDD)
- `FiltrosLista` ganha `tagId: string` (neutro `'TODAS'`, como `categoriaId`).
- O genérico de `filtrarLancamentos` aceita itens com `tags?: { id: string }[]` opcional — a forma mínima, sem acoplar ao Prisma.
- Critério: com `tagId` ativo, mantém só os itens com `item.tags?.some((t) => t.id === f.tagId)`; item sem tags nunca casa. Pureza e E lógico preservados.
- Testes novos T1–T7: neutro, tag ativa, item sem tags, tag inexistente, E lógico (tag+tipo+status), E lógico com busca, e pureza. Dois testes antigos (`Test E`/`Test F`) que montavam o objeto de filtro literalmente receberam `tagId: 'TODAS'`.
- Commit: `265967b`

### Task 2 — dropdown "Tags" na FilterBar + fio do estado
- `FilterBar` ganha um chip-dropdown "Tags" (Select shadcn, `chipTriggerClass`, ≥44px, `aria-label="Filtrar por tag"`) com "Todas" + um item por tag. Recebe `tags: Tag[]` por prop.
- `FILTROS_NEUTROS` e `temFiltroAtivo` passam a cobrir `tagId` → "Limpar" (já existente) reseta a tag junto com os demais.
- `TransactionList` passa `tags` à `FilterBar`. Como `grupos`/`calcularTotais` operam sobre `filtradas`, o rodapé Saldo×Previsto reflete o filtro por tag automaticamente — nenhuma lógica de total nova.
- Commit: `3e2da42`

### Task 3 — ManageTagsSheet + "Gerenciar tags" no ⋮
- Novo `ManageTagsSheet.tsx` espelhando `ManageCategoriesSheet` (bottom no mobile / right no desktop, ≥44px, pt-BR, edição inline com Check/X, erro inline por id). Lista simples das tags da Casa — SEM "Padrão"/toggle de tipo/split Casa×Empresa.
- Renomear usa `renameTagAction(null, { id, name })`; excluir usa `deleteTagAction(id)`. Nome duplicado → mensagem amigável da action ("Já existe uma tag com este nome."). Aviso pt-BR explica que excluir remove a tag dos lançamentos mas NUNCA apaga lançamentos (garantido pelo service 34-01).
- `TransactionList`: item "Gerenciar tags" no ⋮ (ícone `Tags`), estado `gerenciarTagsOpen`, e o sheet renderizado nos dois ramos (lista vazia e lista cheia) ao lado do `ManageCategoriesSheet`.
- Commit: `9d5e950`

## Verificação

- `npx vitest run src/app/(authed)/lancamentos/_lib/lista-visual.test.ts` → 29 passed.
- `npx vitest run` (suíte completa) → 473 passed (40 arquivos).
- `npm run build` (sem turbopack) → verde; rota `/lancamentos` compila (24 kB / 248 kB First Load).

## Deviations from Plan

Nenhuma. O plano foi executado exatamente como escrito. Os dois testes antigos ajustados (`Test E`/`Test F`) estavam previstos implicitamente — montavam o objeto `FiltrosLista` literalmente e precisavam do novo campo `tagId` obrigatório.

## Deferred Issues

- `npx tsc --noEmit -p tsconfig.json` reporta erros PRÉ-EXISTENTES no helper `linha()` dos testes de `calcularTotais` (Fase 16) — sem `date`. Não tocado por esta fatia; sem impacto no `next build` (não typechecka testes) nem no `vitest run`. Registrado em `.planning/phases/34-tags/deferred-items.md`.

## Threat Register (do plano)

- T-34-08 / T-34-09 (IDOR / Tampering em rename/delete): mitigados pelos services de 34-01 (findFirst { id, userId }; delete remove só tag+vínculos). Esta fatia só consome as actions existentes — não altera o escopo por userId.
- T-34-10 (filtro por tag no client): aceito — filtro puro sobre lançamentos já escopados; `tagId` só compara ids locais, sem query nova.

## Observações para o checkpoint visual (humano)

1. **Filtrar por tag**: na barra de filtros de Lançamentos, abrir o chip "Tags ▾" → escolher uma tag mostra só os lançamentos que a possuem; o rodapé Saldo×Previsto muda para o subconjunto ("total da tag" de brinde).
2. **Limpar**: com a tag ativa, o botão "Limpar" aparece e reseta a tag junto com os demais filtros.
3. **Lançamento sem a tag** some da lista quando o filtro está ativo (comportamento esperado).
4. **Gerenciar tags**: ⋮ (Mais ações) → "Gerenciar tags" abre o sheet. Renomear (lápis → input inline → Check) persiste; tentar renomear para um nome já existente mostra erro amigável inline. Excluir (lixeira) remove a tag — confirme que **nenhum lançamento some** da lista ao excluir (só o chip da tag some).
5. Conferir ≥44px nos chips/botões e textos em pt-BR.

## Self-Check: PASSED
