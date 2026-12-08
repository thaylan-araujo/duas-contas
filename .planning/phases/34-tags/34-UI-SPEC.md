# Phase 34 — UI-SPEC — Tags

**Status:** Approved (08/12/2026). Feature nova no padrão Organiza+ (chips azul/dourado, Inter, sheets/filtros existentes). Casa-only. ≥44px; pt-BR. **Schema/migração já aplicados** (Tag + M2M); esta fase é SÓ app (actions + UI), sem mais mudança de schema.

## 1. Atribuir tags no modal de lançamento (TransactionSheet)
- Campo **Tags** (abaixo de Categoria/Observação): chips das tags selecionadas + input para buscar/adicionar. **Criar na hora**: digitar um nome novo cria a tag (escopo userId; nome único) e já marca — mesmo espírito do "+ Nova categoria".
- Persistir no create/update do lançamento via M2M (`tags: connect/set`). `transactionSchema` ganha `tagIds: string[]` opcional. **Não** alterar a lógica de valor/status/vencimento/parcela/pró-labore.

## 2. Tags no drawer (TransactionDrawer)
- Linha **"Tags"** na grade de detalhes: chips das tags do lançamento (ou "—" quando nenhuma).

## 3. Chips na linha (TransactionRow)
- Quando o lançamento tiver tags, mostrar **chips pequenos e discretos** (rounded-full, cor da tag) após a descrição — truncar em "+N" se forem muitas. Sem tags → nada (não poluir).

## 4. Filtro por tag (FilterBar + filtrarLancamentos)
- Novo controle **"Tags ▾"** na barra de filtros (mesmo estilo dos chips Tipo/Categoria/Status). Selecionar uma tag filtra a lista; "Limpar" (já existe) reseta.
- `filtrarLancamentos` (função pura) ganha critério opcional de tag (o lançamento casa se possuir a tag selecionada). A query da lista passa a `include: { tags: true }`.
- O **rodapé de total** (já existe) reflete o filtro → "total gasto na tag X" de brinde.

## 5. Gerenciar tags
- No menu **⋮** de Lançamentos, item **"Gerenciar tags"** (ao lado de "Gerenciar categorias"): sheet listando as tags com **renomear** e **excluir** (excluir remove a tag e os vínculos; NUNCA apaga lançamentos). Criar também pode estar aqui (ou só inline no modal — discrição).

## Cor da tag
- Cor **opcional** de uma paleta pequena Organiza+ (azul `--color-casa`, dourado `--color-dourado`, e 2-3 neutros). Sem cor = chip neutro. Só apresentação.

## Regras
- Escopo por userId em TODA action/query (IDOR). Casa-only. Chips `rounded-full` discretos; Inter; ≥44px; pt-BR; nome de tag único por usuário (erro amigável no duplicado).
- Reusa o padrão de inline-create de categoria, o padrão de sheet (ManageCategories), e os filtros/rodapé da Fase 17/28. NÃO mudar schema nem a lógica de valor/status/parcela.
- Verificação: build + vitest verdes; teste novo de `filtrarLancamentos` com tag (puro).

## Fora do contrato (builder)
- Combobox-com-chips vs lista marcável no modal; filtro single vs multi tag; truncamento "+N" na linha; paleta/edição de cor; "Gerenciar tags" sheet próprio vs aba.

## Fora de escopo
- Relatório dedicado por tag; Contas/Cartões; anexos; importação; tags em empresa; mais schema.
