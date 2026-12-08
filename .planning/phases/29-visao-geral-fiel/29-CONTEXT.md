# Phase 29 — Visão Geral fiel (Organizze) — Context

**Gathered:** 2026-12-08
**Status:** Ready for planning

<domain>
## Phase Boundary
Deixa a **Visão Geral** (dashboard da Casa) fiel ao Organizze (prints **92/93**) em **azul/branco** + fontes atuais. É a 3ª tela da fidelidade visual (Shell→Lançamentos→**Visão Geral**→Componentes→Demais). App Casa-only. Só apresentação/layout — **nenhuma lógica/cálculo/dado/schema muda**. Requisito: VISFID-03.

**Padrão Organizze (prints 92/93):**
1. **Barra de resumo no topo** (largura total, em cartão): "Receita mensal" + "Despesa mensal" à esquerda (rótulo pequeno cinza + valor grande), ícone **olho (ocultar valores)** e ações à direita (no nosso caso: **+ Novo lançamento**). Sem Transferência/Transferência-empresa (Casa-only).
2. **2 colunas (masonry) de cards colapsáveis** (cada card com título + chevron ▲/▼ que recolhe), muito respiro, cartões brancos `rounded-card` sem sombra.
3. **"Maiores gastos"** = card com **rosca (donut)** + lista das categorias com **valor + %** (cor por categoria), e link "Ver relatório completo".
4. **"Despesas a pagar"** = card com "Próximos vencimentos (N)" + lista (ícone + nome + vence dd/mm + valor), status discreto.

**Decisão do usuário (08/12): "Barra Organizze + card".**
- Topo = barra fiel (Receita mensal / Despesa mensal + 👁 ocultar valores + + Novo lançamento).
- O nosso **"Posso gastar"** (coração do Duas Contas) vira o **primeiro card da coluna esquerda** (não some; vira card no padrão).

**Mapa do conteúdo Casa → layout (nossa adaptação, mesmo padrão):**
- Barra topo: Receita (`dinheiroMesCents`) · Despesa (`totalSpentCents`) · 👁 · + Novo lançamento.
- Coluna esquerda: **Posso gastar** (card, com chips entrou/fixas/já gastei) → **Despesas a pagar** (contas do mês a pagar, leitura) → **Metas**.
- Coluna direita: **Maiores gastos** (rosca + lista %) → **Variável / limites** (gráfico por categoria + semanal) → **Renda familiar por origem**.
- (A distribuição exata entre colunas fica a critério do builder p/ equilibrar altura — masonry.)

**Inclui (VISFID-03):**
- Barra de resumo no topo (receita/despesa + ocultar valores + + Novo).
- Cards em 2 colunas (masonry) **colapsáveis** (chevron recolhe/expande).
- "Maiores gastos" com **rosca + lista com %** (usa `getCategorySpending`, já no loader — hoje não exibido).
- "Despesas a pagar"/próximos vencimentos no padrão do card (reusa ContasFixasBloco readOnly, visual alinhado).
- "Posso gastar" como card (reusa HeroPossoGastar, re-embrulhado no padrão card).
- Muito respiro / whitespace; cartões `rounded-card` sem sombra.

**NÃO inclui (fora):**
- Lógica/cálculo/dado/schema (é layout). Contexto de **empresa** (Casa-only; os ramos isEmpresa podem continuar, mas o foco e a fidelidade são da Casa). "Lista de cartões de crédito" (não temos cartões). Modo escuro (toggle do print fica fora — Fase futura). Conexão bancária/Investimentos/banners de venda (não replicamos).
</domain>

<decisions>
## Implementation Decisions
- **Fidelidade de layout, cor nossa:** azul `--color-casa` como ação/ativo; branco/`--color-bg`/`--color-card`; tinta-clara `--color-casa-light`; cinza de texto. Sem token de cor novo. Nome "Duas Contas".
- **Barra de resumo (topo):** novo componente (ex.: `ResumoMesBar`) — cartão com Receita mensal (`dinheiroMesCents`) + Despesa mensal (`totalSpentCents`), ícone **olho** (ocultar/mostrar valores — estado client, oculta os R$ da tela trocando por ••••), e **+ Novo lançamento** (reusa o botão/sheet de Lançamentos). MonthSelector pode ficar nesta barra ou logo acima.
- **Ocultar valores (👁):** toggle client que mascara os valores monetários visíveis (pelo menos na barra e nos cards principais). Começa visível. Sem persistência obrigatória nesta fase.
- **Cards colapsáveis (masonry 2 colunas):** um wrapper client `CardColapsavel` (título + chevron ▲/▼ + conteúdo) reutilizado por todos os blocos. Layout 2 colunas no desktop (ex.: CSS columns ou grid), 1 coluna no mobile. Começam expandidos.
- **Maiores gastos (rosca):** novo componente `MaioresGastosCard` com **donut (recharts PieChart innerRadius)** + lista das top categorias (nome + valor + %), cor por categoria. Fonte: `getCategorySpending` (já chamado no loader; **expor no retorno** de `loadDashboardData` — é dado já computado, sem cálculo novo). Link "Ver relatório completo" pode apontar p/ /planejamento ou ficar como placeholder discreto.
- **Posso gastar como card:** HeroPossoGastar re-embrulhado em `CardColapsavel` (ou ajustado) — mantém os chips e o número; só muda o enquadramento visual (card no padrão).
- **Despesas a pagar:** ContasFixasBloco (readOnly) dentro do padrão card — "Próximos vencimentos (N)" + lista discreta; mantém o link "Gerir contas →".
- **Variável/limites + semanal:** VariavelCategoryChart + WeeklyBarChart dentro de card(s) no padrão; mantêm os links "Definir limites →".
- **Metas / Renda familiar:** MetasBloco e RendaFamiliarPorOrigem dentro de cards no padrão.

### Claude's Discretion
- Distribuição exata dos blocos entre as 2 colunas (equilibrar altura); técnica do masonry (CSS columns vs grid); se o MonthSelector fica na barra de resumo ou acima; formato do ícone olho; se "Ver relatório completo" linka ou fica discreto; densidade/padding exatos; layout mobile (1 coluna, ordem lógica); se o toggle de ocultar valores persiste.
</decisions>

<canonical_refs>
- Prints: `docs/research/2026-12-01-organizze-mapeamento/prints/{92,93}*.jpg`.
- `GUIA-VISUAL-UI.md` §3 (cartões) + §4 (barra de resumo, rosca, listas).
- `29-UI-SPEC.md`.
- Padrões já fiéis reaproveitados: Fase 27 (shell/cartões/tipografia), Fase 28 (linha leve/status discreto), Fase 16 (cartões/microinterações).
</canonical_refs>

<code_context>
- `src/app/(authed)/visao-geral/page.tsx` — reorganiza a composição: barra de resumo no topo + grid/columns de 2 colunas com os cards.
- `src/app/(authed)/visao-geral/_components/HeroPossoGastar.tsx` — vira card (padrão CardColapsavel).
- `src/app/(authed)/visao-geral/_components/ContasFixasBloco.tsx` — "Despesas a pagar" no padrão card (readOnly, já existe).
- `src/app/(authed)/visao-geral/_components/{VariavelCategoryChart,WeeklyBarChart,MetasBloco,RendaFamiliarPorOrigem,DashboardCards}.tsx` — re-embrulhados em cards no padrão.
- NOVOS: `ResumoMesBar.tsx` (barra topo + olho + + Novo), `CardColapsavel.tsx` (wrapper client colapsável), `MaioresGastosCard.tsx` (rosca + lista %). Opcional: contexto/estado client p/ ocultar valores.
- `src/app/(authed)/visao-geral/_lib/loader.ts` — expor `categorySpending` (já computado por getCategorySpending) no retorno de loadDashboardData p/ a rosca. SEM novo cálculo.
- Reusa NewTransactionButton/TransactionSheet (Lançamentos) p/ o "+ Novo lançamento"; recharts (já usado) p/ a rosca.
- Verificação: build + vitest verdes (testes de loader/serviço/acompanhamento seguem intactos — é só apresentação + expor dado já computado).
</code_context>

<deferred>
Modo escuro (toggle do print); contexto de empresa; "Lista de cartões de crédito"; conexão bancária/investimentos/banners; Componentes fiéis (modal/drawer/lote — Fase 30); demais telas (Fase 31).
</deferred>

---
*Phase: 29 — Visão Geral fiel*
