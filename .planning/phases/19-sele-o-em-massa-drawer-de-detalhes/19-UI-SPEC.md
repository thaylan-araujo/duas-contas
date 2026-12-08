# Phase 19 — UI-SPEC (design contract)

**Status:** Approved (08/12/2026). Casa-only. Mobile-first; ≥44px; pt-BR (R$ 1.234,56, dd/mm/aaaa). Reusa a cara nova (Fases 15/16).

## Seleção em massa (USO-04)
- **Entrar no modo:** um controle "Selecionar" no cabeçalho da lista (ao lado dos filtros). Ao ligar, cada linha ganha um **checkbox** (ui/checkbox) à esquerda; aparece "Selecionar todos (N)". Desligar/Cancelar limpa a seleção.
- **Barra de lote (flutuante):** pílula escura (`bg-[--color-text-primary]`, texto branco), centralizada/flutuando acima da lista ou do BottomNav; mostra: **"N selecionados"** (contador em selo), **soma R$** dos selecionados, e botões ≥44px: **Marcar pago**, **Recategorizar**, **Excluir**, e **✕ (Cancelar)**. Ícone + rótulo pt-BR; "Excluir" pede confirmação.
- **Recategorizar:** abre um seletor de categoria da Casa (Select/sheet) e aplica a todos os selecionados.
- **Marcar pago em lote:** aplica status PAGO aos selecionados. Lançamentos "a definir" (luz/água variável) não entram no lote (desabilitar/avisar) — não marcar com valor 0.
- Feedback: após a ação, limpa a seleção e a lista reflete (rodapé Saldo×Previsto recalcula).

## Drawer de detalhes (USO-05)
- **Abrir:** clicar/tocar numa linha abre um **painel lateral à direita** (`Sheet side="right"`), em vez do form de edição. (No modo-seleção, o clique marca o checkbox em vez de abrir o drawer.)
- **Conteúdo (leitura):** tipo (selo ENTRADA/SAÍDA) · descrição · **valor grande** · selo de status ("Pago"/"A pagar" + vencimento) · categoria (com ícone redondo) · data · conta (Casa). Visual novo (cartões/raios).
- **Navegador de parcelas:** se o lançamento veio de uma conta fixa **PARCELADA**, mostrar um bloco "Parcela **N de total**", "faltam **X**", "termina em **MMM/yyyy**" (reusa `parcelaNumero`/`mesFinal`/`formatarMesAno`). Se não for parcelado, não mostra.
- **Rodapé (ações):** **Marcar pago** (quando em aberto; "a definir" abre o dialog de valor já existente), **Editar** (abre o TransactionSheet completo), **Excluir** (confirmação). Todos ≥44px, pt-BR.

## Regras
- Ações de lote escopadas por `userId` (IDOR); revalidam `/lancamentos` e `/visao-geral`.
- Não quebrar invariantes: "a definir" não vira pago com valor 0; par de pró-labore (pairId) não é meio-apagado.
- Nenhuma mudança no "posso gastar"/cálculos, na lista/filtros (Fase 17) ou no schema.

## Fora do contrato (builder)
- Posição exata da barra de lote; como o "Selecionar" aparece no header; read-only vs edição leve no drawer (preferir read-only + Editar); tratamento fino do "a definir"/pró-labore.

## Fora de escopo
Tags/anexos, import/export, edição inline, Empresa, modo escuro.
