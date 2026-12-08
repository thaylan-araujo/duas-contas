# Phase 28 — UI-SPEC — Lançamentos fiel

**Status:** Approved (08/12/2026). Fidelidade ao Organizze (prints 04/21/38) em **azul/branco** + fontes atuais; nome "Duas Contas". ≥44px; pt-BR (R$ 1.234,56, dd/mm/aaaa). Casa-only. SÓ apresentação — nenhuma lógica/cálculo/dado muda.

## Abas (nossa estrutura)
- Lançamentos · Contas fixas · Limites como **segmented control** (Fase 16), linha própria no topo, discreto.

## Linha de controles (1 linha — fiel print 04)
- **Esquerda:** "+ Novo lançamento" (pílula primária). Abre o TransactionSheet completo (reuso).
- **Centro:** navegador de mês (‹ Dezembro 2026 ›).
- **Direita:** **Selecionar** (Fase 19) + **⋮** (menu) com "Gerenciar categorias" (reuso). Tirar os botões soltos de hoje.

## Chip bar de filtros (fiel print 04/38)
- **Uma barra** arredondada discreta (`--color-bg`), contendo à esquerda **Tipo ▾ · Categoria ▾ · Status ▾** (dropdowns estilo "chip" com chevron) e à direita a **🔍 busca** (ícone/círculo que expande o campo, ou campo discreto).
- Com filtro ativo: **"Limpar"** discreto + o rodapé mostra o total filtrado (Fase 17).

## Lista (cartão único — fiel prints 04/21)
- **Sem cabeçalho de colunas.** Cartão branco `rounded-card`, sem sombra; muito respiro.
- **Subcabeçalho por data** ("Hoje"/data, pequeno, cinza).
- **Linha leve:** [ícone redondo de categoria] · descrição (+ selo "A pagar" + "Vence dd/mm" quando em aberto) · **valor à direita** (vermelho − / verde +) · **status discreto** (ícone polegar/✓ — verde = pago, cinza = em aberto; clicar marca pago em 1 clique; "a definir" abre o dialog de valor).
- **Remover a pílula "Casa"** de toda linha (redundante).
- **Editar/Excluir saem da linha** → ficam no **drawer** (clicar na linha abre o drawer — Fase 19). (Opcional: editar no hover do desktop — discrição.)
- **Rodapé:** `saldo` (realizado) e `previsto` à direita (reflete filtro). 

## Regras
- Só azul/branco + tinta-clara; nenhuma cor nova; fontes atuais; nome próprio.
- Reusa filtrarLancamentos/calcularTotais/agruparPorData (Fase 17), marcarPagoAction/MarcarPagoDialog/TransactionDrawer (Fases 10/19). NÃO mudar lógica/cálculo/dado/schema. ≥44px.

## Fora do contrato (builder)
- Formato do chip bar e do ícone de status; editar no hover ou só no drawer; densidade exata; layout mobile.

## Fora de escopo
Fluxo×todos; tags; Empresa; modo escuro.
