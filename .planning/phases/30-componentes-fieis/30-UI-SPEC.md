# Phase 30 — UI-SPEC — Componentes fiéis

**Status:** Approved (08/12/2026). Fidelidade ao Organizze (prints 06/24/28) em **azul/branco** + fontes atuais; nome "Duas Contas". ≥44px; pt-BR (R$ 1.234,56, dd/mm/aaaa). Casa-only. SÓ apresentação — **nenhuma lógica/cálculo/dado/schema/action muda**.

## 1. Modal de lançamento (TransactionSheet) — fiel print 06
- **Dialog centralizado** (reusa `@/components/ui/dialog`) no lugar do Sheet lateral. Título "Novo lançamento"/"Editar lançamento" + X. Responsivo (no mobile pode ocupar quase a tela).
- **Segmented control** no topo: **Despesa** (SAIDA) | **Receita** (ENTRADA) — substitui o `<Select>` de Tipo. Ativo em **azul** (`--color-casa`/`casa-light`), ≥44px. (Sem Transferência; sem Pró-labore — empresa-only, Casa não tem.)
- **Descrição** (largura total).
- **Valor + Data** numa linha (grid 2 colunas no desktop; empilha no mobile). Valor em fonte mono.
- **Toggle "Lançamento pago"** (equivalente ao atual "Deixar em aberto", com o significado preservado — o dado gravado em `status` NÃO muda). Quando em aberto, aparece **Vencimento** (como hoje).
- **Categoria** (mantém o Select + "+ Nova categoria…" inline, exatamente como hoje).
- **Observação** (opcional, como hoje).
- **Rodapé:** botão **circular** de confirmar (✓, azul, ≥44px) centralizado (estados "Salvando…"/"Salvar"). Em modo edição, pode haver um botão de **excluir** discreto ao lado (reusa o fluxo de exclusão existente — opcional, discrição). Erros (zod/root) continuam exibidos.
- **PRESERVAR:** onSubmit (create/update/pró-labore paired read-only), validação zod, categoria inline, status/vencimento, destaque `?novo=<id>`. Nada de lógica nova.

## 2. Drawer de detalhes (TransactionDrawer) — fiel print 24
- Mantém **Sheet right**. Topo: rótulo pequeno do tipo (Despesa/Receita) + X.
- **Descrição** + **valor grande** (mono, cor por tipo) + **selo "Vence em dd/mm"** quando em aberto.
- **Navegador de parcelas** (‹ Parcela X de Y ›, "Total … · Restante …") quando a fixa é PARCELADA (mantém o atual `derivarParcela`).
- **Linhas de detalhe** em lista com divisórias (estilo print 24): **Categoria** (ícone + nome), **Conta** ("Casa"), **Data**, **Observação** (quando houver). Sem Tags/Anexos (não temos).
- **Rodapé:** **"Marcar como paga"** (primário, quando em aberto — reusa marcarPago/MarcarPagoDialog "a definir") + **Editar** e **Excluir** em ícone (reusa TransactionSheet editar / DeleteDialog). ≥44px.

## 3. Barra de ações em lote (BatchActionBar) — fiel print 28
- **Pílula escura flutuante** (`--color-text-primary`, texto branco) **no topo** (centralizada, abaixo da linha de controles/filtros) no desktop. (No mobile, posição cômoda ≥44px — discrição.)
- Conteúdo: **✕** (cancelar) + **"N selecionado(s)"** em selo + **soma R$** (mono) + **ações em ícone** (Marcar pago ✓, Recategorizar/tag, Excluir 🗑) com `aria-label`/tooltip — no espírito do print 28 (ícones, não rótulos longos).
- Mantém a **confirmação de exclusão** (Dialog) e todos os callbacks atuais (onMarcarPago/onRecategorizar/onExcluir/onCancelar).

## Regras
- Só azul/branco + tinta-clara; nenhuma cor nova; fontes atuais; nome próprio. ≥44px; pt-BR.
- Reusa Dialog/Sheet/Button/lucide + todas as actions/fluxos já existentes. NÃO mudar lógica/cálculo/dado/schema/action. Os testes de schema/valor/seleção/selo/parcela não mudam.

## Fora do contrato (builder)
- Forma do segmented control e do botão circular; modal full-screen no mobile; label "Lançamento pago" vs "Deixar em aberto" (dado idêntico); quais linhas no drawer e se têm chevron; ícones vs botões no rodapé do drawer; posição/forma da barra de lote no mobile; tooltips.

## Fora de escopo
- Conta/Cartão, Transferência, Tags, Anexos, Pró-labore-segmento, duplicar/transferir, ícones comentário/anexo/repetir; modo escuro; contexto de empresa; demais telas (Fase 31); mudança de lógica/dado.
