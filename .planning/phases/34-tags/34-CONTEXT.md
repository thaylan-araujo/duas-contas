# Phase 34 — Tags — Context

**Gathered:** 2026-12-08
**Status:** Ready for planning (schema/migração já feitos)

<domain>
## Phase Boundary
Adicionar **Tags** (etiquetas livres) aos lançamentos, no estilo Organizze — a 1ª da fila de funcionalidades novas pós-rebrand ([[fila-funcionalidades-organizze]]). App Casa-only, padrão visual Organiza+. Aprovado pelo usuário em 08/12/2026.

**JÁ FEITO pelo orquestrador (commit 6bd5497):**
- Backup JSON dos dados (`backups/pre-tags-*.json`, gitignored).
- Modelo `Tag { id, name, color?, userId, createdAt, @@unique([userId,name]) }` + M2M com `Transaction` (join implícito `_TagToTransaction`). Relação `tags Tag[]` em User e Transaction.
- Migração `20261208231436_add_tags` **aplicada** (aditiva, dados intactos: 40 transações / 30 categorias / 0 tags).

**Falta (esta fase — SÓ app, sem mais mudança de schema):**
1. **Server actions** de Tag: criar, renomear, excluir (escopadas por userId; nome único por usuário; revalidatePath).
2. **Atribuir tags ao lançamento** no modal (`TransactionSheet`): campo de tags em chips + **criar na hora** (como "+ Nova categoria"). Persistir via create/update do lançamento (connect/set no M2M). Incluir tags no `transactionSchema` (zod) e nas actions de transação.
3. **Mostrar tags no drawer** (`TransactionDrawer`): linha "Tags" com os chips.
4. **Chips na linha** (`TransactionRow`): tags pequenas/discretas quando houver (sem poluir).
5. **Filtrar por tag** na barra de filtros (`FilterBar` + `filtrarLancamentos` + a query que alimenta a lista precisa incluir `tags`). O rodapé de total (já existe) passa a dar o "total por tag" de brinde.
6. **Gerenciar tags** (renomear/excluir) via menu ⋮ de Lançamentos, no padrão do "Gerenciar categorias" (ManageCategoriesSheet).

**NÃO inclui (fora):**
- Mais mudança de schema; Contas/Cartões; aba de relatório dedicada por tag (o filtro+rodapé cobre); tags em empresa (Casa-only); anexos/importação (fases seguintes da fila).
</domain>

<decisions>
## Implementation Decisions
- **Escopo por userId** em toda action/query de Tag (IDOR). Casa-only (tags não têm empresaId).
- **Cor opcional:** paleta pequena do Organiza+ (azul/dourado/neutros) — chip colorido; sem cor = chip neutro padrão. A cor é só apresentação.
- **Criar na hora** no modal: mesmo padrão do inline de categoria (digita nome → cria tag e já marca). Evitar duplicar nome (unique userId+name → tratar erro amigável).
- **Persistência:** o `transactionSchema`/actions ganham `tagIds: string[]` (ou nomes); no create/update usar `tags: { set: [...] }` (update) / `connect` (create). Sem tocar na lógica de valor/status/parcela/pró-labore existente.
- **Lista:** a query de lançamentos (loader de /lancamentos) passa a `include: { tags: true }` para render dos chips e do filtro. `filtrarLancamentos` (função pura) ganha critério opcional de tag (lançamento casa se tiver a(s) tag(s) selecionada(s)).
- **FilterBar:** novo dropdown "Tags" (chip), no mesmo estilo dos filtros atuais (Tipo/Categoria/Status). Multi ou single — discrição (single basta p/ MVP; "Limpar" já existe).
- **Gerenciar tags:** sheet acessível pelo ⋮ (ao lado de "Gerenciar categorias"), listando tags com renomear/excluir (excluir só remove a tag e os vínculos — NÃO apaga lançamentos).
- **Visual:** chips `rounded-full` discretos, Organiza+ (azul/dourado), Inter; ≥44px nos toques; pt-BR.

### Claude's Discretion
- Formato exato do input de tags no modal (combobox com chips vs lista marcável); filtro por tag single vs multi; onde exatamente os chips aparecem na linha (e se trunca em "+N"); paleta de cores da tag; se "Gerenciar tags" é sheet próprio ou aba dentro do de categorias.
</decisions>

<canonical_refs>
- Mapeamento Organizze §2 (tags no lançamento/filtro) e §7 (cadastro de Tags): `docs/research/2026-12-01-organizze-mapeamento/MAPEAMENTO-ORGANIZZE.md`.
- Padrões Organiza+ (chips, sheets, filtros) das fases 27/28/30.
- `34-UI-SPEC.md`.
</canonical_refs>

<code_context>
- `prisma/schema.prisma` — Tag + M2M (JÁ feito). NÃO mudar schema nesta fase.
- `src/app/(authed)/lancamentos/_lib/schema.ts` — transactionSchema: + tagIds opcional.
- `src/app/(authed)/lancamentos/_lib/actions.ts` — create/updateTransactionAction: persistir tags; + createTag/renameTag/deleteTag actions.
- `src/app/(authed)/lancamentos/_lib/` (loader) — include tags na query da lista; getTags(userId).
- `src/app/(authed)/lancamentos/_lib/` (filtro puro — filtrarLancamentos) + `FilterBar.tsx` — filtro por tag.
- `src/app/(authed)/lancamentos/_components/TransactionSheet.tsx` — input de tags + criar na hora.
- `src/app/(authed)/lancamentos/_components/TransactionRow.tsx` — chips na linha.
- `src/app/(authed)/lancamentos/_components/TransactionDrawer.tsx` — linha "Tags".
- `src/app/(authed)/lancamentos/_components/ManageCategoriesButton/Sheet.tsx` — padrão p/ "Gerenciar tags".
- Verificação: build + vitest verdes; testes novos p/ filtrarLancamentos com tag (função pura) e, se der, p/ as actions de tag.
</code_context>

<deferred>
Relatório por tag dedicado; Contas/Cartões; anexos; importação; tags em empresa; mais schema.
</deferred>

---
*Phase: 34 — Tags*
