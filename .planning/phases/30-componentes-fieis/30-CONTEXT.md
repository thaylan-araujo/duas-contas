# Phase 30 — Componentes fiéis (Organizze) — Context

**Gathered:** 2026-12-08
**Status:** Ready for planning

<domain>
## Phase Boundary
Deixa os 3 **componentes interativos** de Lançamentos fiéis ao Organizze (prints **06/24/28**) em **azul/branco** + fontes atuais. 4ª tela da fidelidade visual (Shell→Lançamentos→Visão Geral→**Componentes**→Demais). App Casa-only. Só apresentação/layout — **nenhuma lógica/cálculo/dado/schema/action muda**. Requisito: VISFID-04.

**Os 3 componentes:**
1. **Modal de lançamento** (`TransactionSheet`) — hoje é um **painel lateral** (Sheet right/bottom) com Tipo num Select. Alvo (print 06): **modal centralizado** (Dialog), **segmented control Despesa | Receita** no topo, Descrição (largura total), **Valor + Data lado a lado**, toggle "Lançamento pago", Categoria, e **botão de confirmar circular** no rodapé. Toda a lógica atual (criar/editar, categoria inline, validação zod, status/vencimento, destaque ?novo) É PRESERVADA.
2. **Drawer de detalhes** (`TransactionDrawer`) — já é Sheet right. Alvo (print 24): rótulo pequeno do tipo + X; **descrição + valor grande + selo "Vence em dd/mm"**; navegador de parcelas (‹ Parcela X de Y ›, Total/Restante) quando aplicável; **linhas de detalhe** (Categoria, Conta, Data, Observação) no estilo lista com chevron/divisória; **rodapé** com "Marcar como paga" (primário) + ações em ícone (Editar, Excluir). Reusa marcarPago/MarcarPagoDialog/TransactionSheet(editar)/DeleteDialog.
3. **Barra de ações em lote** (`BatchActionBar`) — já é pílula escura flutuante (bottom). Alvo (print 28): pílula escura flutuante **no topo** (abaixo dos controles), **"N selecionados" em selo + soma R$** + **ações em ícone** (Marcar pago, Recategorizar/tag, Excluir, ✕) com rótulo acessível; confirmação de exclusão mantida. Reusa os callbacks atuais (onMarcarPago/onRecategorizar/onExcluir/onCancelar).

**Inclui (VISFID-04):** o visual/layout fiel dos 3 componentes acima, em azul/branco, mantendo 100% dos fluxos.

**NÃO inclui (fora):**
- Qualquer mudança de lógica/cálculo/dado/schema/server action.
- Campos/recursos que NÃO temos: Conta/Cartão (só "Casa"), Transferência, Tags, Anexos, Pró-labore como segmento (empresa-only; Casa não tem), ícones de comentário/anexo/repetir do print 06, "duplicar"/"transferir" do rodapé do print 24. Replica-se só o que existe ("mesmo padrão adaptado").
- Modo escuro; contexto de empresa; demais telas (Fase 31).
</domain>

<decisions>
## Implementation Decisions
- **Fidelidade de layout, cor nossa:** azul `--color-casa` como ação/ativo (onde o Organizze usa verde), branco/`--color-bg`/`--color-card`, tinta-clara, cinza de texto. Pílula de lote escura = `--color-text-primary` (já é o padrão). Sem cor nova. Nome próprio.
- **Modal (TransactionSheet):** migrar de `Sheet` para `Dialog` **centralizado** (reusa `@/components/ui/dialog`), responsivo (full-screen/quase no mobile). Topo: **segmented control** Despesa (SAIDA) | Receita (ENTRADA) — substitui o `<Select>` de Tipo; azul no ativo; ≥44px. Campos: Descrição (full), **Valor + Data numa linha** (grid 2 col), toggle "Lançamento pago" (nosso é "Deixar em aberto" — manter o significado; label pode virar "Lançamento pago" invertido, discrição desde que o valor gravado NÃO mude), Categoria (mantém o Select + "nova categoria" inline). Rodapé: **botão circular** de confirmar (✓, azul, ≥44px) centralizado; em modo edição, um botão de excluir discreto ao lado (reusa o fluxo de exclusão existente, opcional/discrição). Toda a lógica de submit/validação/pró-labore(paired read-only)/destaque ?novo preservada.
- **Drawer (TransactionDrawer):** manter Sheet right; reorganizar o conteúdo p/ o padrão do print 24 (rótulo do tipo + descrição + valor grande + selo vencimento; grade de detalhes como lista com divisórias/chevron; rodapé "Marcar como paga" primário + Editar/Excluir em ícone). Sem Tags/Anexos (não temos). Mantém o navegador de parcelas.
- **Barra de lote (BatchActionBar):** mesma pílula escura, **reposicionar p/ o topo** (flutuante, centralizada, abaixo da linha de controles/filtros) no desktop; ações **em ícone** (com `aria-label`/tooltip) em vez de rótulos longos, no espírito do print 28; manter contador+soma+confirmação de exclusão. (Mobile pode manter posição cômoda ≥44px — discrição.)
- **Segmented control:** se já existir um padrão de segmented control na base (Fase 16/abas de Lançamentos), reaproveitar o mesmo visual; senão, criar um pequeno componente consistente.

### Claude's Discretion
- Forma exata do segmented control e do botão circular; se o modal vira full-screen no mobile; label "Lançamento pago" vs "Deixar em aberto" (desde que o dado gravado seja idêntico); grade de detalhes do drawer (quais linhas, com/sem chevron já que são leitura); posição/ę forma da barra de lote no mobile; se "Editar/Excluir" no drawer são ícones ou botões; tooltips.
</decisions>

<canonical_refs>
- Prints: `docs/research/2026-12-01-organizze-mapeamento/prints/{06,24,28}*.jpg`.
- `GUIA-VISUAL-UI.md` (modal, drawer, pílula de lote) + padrões já fiéis das Fases 27/28/29.
- `30-UI-SPEC.md`.
</canonical_refs>

<code_context>
- `src/app/(authed)/lancamentos/_components/TransactionSheet.tsx` — Sheet → Dialog centralizado + segmented control + grid valor/data + botão circular. NÃO mexer no onSubmit/actions/validação/pró-labore/inline-categoria.
- `src/app/(authed)/lancamentos/_components/TransactionDrawer.tsx` — reorganização visual (detalhe + rodapé), reusa os fluxos atuais.
- `src/app/(authed)/lancamentos/_components/BatchActionBar.tsx` — reposiciona p/ topo + ações em ícone; mantém callbacks/confirmação.
- Reusa `@/components/ui/dialog`, `@/components/ui/sheet`, `@/components/ui/button`, lucide icons. Entradas do modal: NewTransactionButton, TransactionDrawer(editar), QuickAddFab/Sheet (verificar se também usam TransactionSheet).
- Verificação: build + vitest verdes (testes de schema/valor/seleção/selo/parcela-navegador seguem intactos — é só apresentação).
</code_context>

<deferred>
Conta/Cartão, Transferência, Tags, Anexos, Pró-labore-segmento, duplicar/transferir, ícones comentário/anexo/repetir; modo escuro; contexto de empresa; demais telas (Fase 31).
</deferred>

---
*Phase: 30 — Componentes fiéis*
