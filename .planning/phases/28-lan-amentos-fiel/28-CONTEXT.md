# Phase 28 — Lançamentos fiel (Organizze) — Context

**Gathered:** 2026-12-08
**Status:** Ready for planning

<domain>
## Phase Boundary
Deixa a tela de **Lançamentos** fiel ao Organizze (layout/densidade/composição), em **azul/branco** + fontes atuais. É a tela que o usuário comparou — onde a maior diferença visual aparece. App Casa-only. Referência: prints **04** (lista + controles + filtros), **21** (lista + rodapé saldo/previsto), **38** (filtro aplicado).

**Inclui (VISFID-02):**
- **Controles do topo em UMA linha** (fiel ao print 04): à esquerda botão "+ Novo lançamento" (pílula); ao centro o navegador de mês; à direita **Selecionar** + menu **⋮** (que passa a conter "Gerenciar categorias"). As **abas** (Lançamentos/Contas fixas/Limites — nossa estrutura, não tem no Organizze) ficam numa linha própria acima, como segmented control (já temos).
- **Filtros em CHIP BAR único** (fiel): uma barra arredondada discreta com **Tipo ▾ · Categoria ▾ · Status ▾** à esquerda e **🔍 busca** à direita — no lugar das 3 caixas de Select + input separados de hoje.
- **Lista mais limpa e leve** (fiel aos prints 04/21): **remover o cabeçalho de colunas** (Tipo/Data/.../Ações); linha = **ícone redondo de categoria · descrição (+ selo "A pagar"/vencimento) · valor à direita · status discreto**; **remover a pílula "Casa"** (redundante, tudo é Casa). O "Marcar pago" grande por linha e os ícones editar/excluir saem da linha e ficam **discretos**: um **toque de status** (ícone tipo "✓/polegar") que marca pago em 1 clique, e **editar/excluir vão para o drawer** (que já existe — Fase 19). Rodapé **saldo/previsto** permanece. Mais respiro/whitespace.

**NÃO inclui (fora):**
- Lógica/cálculo/dado/schema (é layout). Modo de visualização "fluxo de caixa × todos" (não temos). Tags (não temos). Empresa. Modo escuro.
</domain>

<decisions>
## Implementation Decisions
- **Fidelidade de layout, cor nossa:** azul `--color-casa` como ação/ativo; branco/`--color-bg`/`--color-card`; tinta-clara `--color-casa-light`; cinza de texto. Sem token de cor novo. Nome "Duas Contas".
- **Controles numa linha (`ContasFixasTabContent`/`lancamentos/page.tsx` + `TransactionList` header):** "+ Novo lançamento" (reusa o NewTransactionButton/TransactionSheet) à esquerda; MonthSelector ao centro; "Selecionar" (já existe, Fase 19) + ⋮ à direita. O ⋮ abre um menu (shadcn dropdown) com **"Gerenciar categorias"** (reaproveita o ManageCategoriesButton/Sheet). Tirar os botões soltos "Gerenciar categorias"/"Novo lançamento" da linha extra.
- **Abas** (Lançamentos/Contas fixas/Limites): manter como segmented control (Fase 16), numa linha própria no topo, visual limpo.
- **Chip bar de filtros:** uma barra `rounded-full`/`rounded-control` em `--color-bg` contendo os 3 dropdowns (Tipo/Categoria/Status) como "chips" com chevron + a lupa à direita. Reusa a lógica de filtro da Fase 17 (filtrarLancamentos) — só muda a APRESENTAÇÃO dos controles. Com filtro ativo, mostrar "Limpar" (já temos) de forma discreta.
- **Linha mais leve (`TransactionRow`):** remover o `<thead>`/cabeçalho de colunas do desktop; remover a pílula "Casa"; status vira um **ícone discreto** (ex.: `ThumbsUp`/`Check` em verde quando pago, cinza quando em aberto) que, ao clicar, marca pago (reusa `marcarPagoAction`; "a definir" abre o MarcarPagoDialog). **Editar e Excluir saem da linha** — ficam no **drawer** (clique na linha já abre o drawer, Fase 19). Mais padding vertical e respiro entre grupos.
- **Mobile:** adaptar o mesmo espírito (linha leve, chip bar rolável); manter ≥44px.

### Claude's Discretion
- Exato do chip bar (pílula única vs chips separados discretos); ícone de status (polegar vs check).
- Se mantém um atalho de editar na linha (hover desktop) ou 100% no drawer.
- Layout fino dos controles no mobile; onde cai o "Limpar".
- Densidade/padding exatos pra casar com o print.
</decisions>

<canonical_refs>
- Prints: `docs/research/2026-12-01-organizze-mapeamento/prints/{04,21,38}*.jpg`.
- `GUIA-VISUAL-UI.md` §3 (lista em cartão único) + §4 (linha, chip de filtro, rodapé).
- `28-UI-SPEC.md`.
</canonical_refs>

<code_context>
- `src/app/(authed)/lancamentos/_components/TransactionList.tsx` — header de controles + chip bar + cartão da lista + rodapé.
- `src/app/(authed)/lancamentos/_components/TransactionRow.tsx` — linha leve (remover cabeçalho de colunas/pílula Casa; status discreto; ações no drawer).
- `src/app/(authed)/lancamentos/_components/FilterBar.tsx` — vira o chip bar (Fase 17).
- `src/app/(authed)/lancamentos/_components/{NewTransactionButton,ManageCategoriesButton,MonthSelector}.tsx` + `ContasFixasTabContent`/`LancamentosTabs` — consolidar os controles numa linha + ⋮.
- Reusa marcarPagoAction/MarcarPagoDialog/TransactionDrawer (Fases 10/19). SEM mudar lógica/dado.
- Verificação: build + vitest verdes (os testes de filtro/soma/parcela da Fase 17/19 continuam; é só apresentação).
</code_context>

<deferred>
Modo de visualização fluxo×todos; tags; Empresa; modo escuro; conteúdo das outras telas (Fases 29+).
</deferred>

---
*Phase: 28 — Lançamentos fiel*
