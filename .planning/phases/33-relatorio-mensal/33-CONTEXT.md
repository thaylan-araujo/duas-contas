# Phase 33 — Relatório mensal — Context

**Gathered:** 2026-12-08
**Status:** Ready for planning

<domain>
## Phase Boundary
Construir a tela **Relatório mensal** (`/relatorio`), hoje um stub "em breve". É **feature nova** (tem dados/cálculo, não é só visual), no padrão visual Organiza+ (azul/off-white, Inter, cards). App Casa-only. Pós-milestone v3.0.

**Escopo (confirmado com o usuário, 08/12/2026) — 4 blocos:**
1. **Resumo do mês** — Receita total, Despesa total e Saldo (sobrou/faltou) do mês selecionado.
2. **Entradas × Saídas** — comparação do que entrou vs o que saiu no mês (barras) + saldo.
3. **Gastos por categoria** — rosca (donut) + lista das categorias com valor e %, **todas as categorias juntas** (fixas + variáveis), do maior pro menor.
4. **Evolução dos meses** — gráfico dos últimos ~6 meses: receita vs despesa mês a mês (tendência).

Navegação por mês (MonthSelector) no topo, como nas outras telas.

**Dados — o que reusa vs o que é novo:**
- Reusa (já existem em `visao-geral/_lib/service.ts`): `getTotalEntradas(userId, month)`, `getTotalSpent(userId, month)` (SAIDA PAGO), `getCategorySpending(userId, month)` (todas as categorias, PAGO, ordenado desc).
- Reusa componente: `MaioresGastosCard` (recebe o output de getCategorySpending) para o bloco 3.
- **NOVO:** uma função de serviço `getEvolucaoMensal(userId, nMeses)` → array `{ month, entradasCents, despesasCents }` dos últimos N meses (p/ o bloco 4). Deve espelhar a janela de mês e os filtros das funções existentes (Casa = empresaId null; despesa = SAIDA PAGO; receita = ENTRADA). Sem novo schema.

**NÃO inclui (fora):**
- Abas/relatórios adicionais do Organizze (Contas, Tags, fluxo de caixa) — não temos.
- Separar fixo×variável no relatório (usuário escolheu "todas juntas").
- Filtros avançados, export/PDF, comparativo entre categorias ao longo do tempo.
- Contexto de empresa; modo escuro.
</domain>

<decisions>
## Implementation Decisions
- **Server Component** em `/relatorio/page.tsx` (como visao-geral): lê user, `month` da query (default mês atual, via MonthSelector reusado), carrega os dados em paralelo (Promise.all) e passa pros blocos. Casa-only (empresaId null).
- **Saldo** = `entradasCents - despesasCents` (despesa = SAIDA PAGO, consistente com o resto do app). Positivo = sobrou (verde), negativo = faltou (vermelho).
- **Bloco 1 (Resumo):** 3 valores com rótulo (Receita verde / Despesa vermelho-tinta / Saldo azul ou verde/vermelho conforme sinal), em card(s) no padrão. Valores R$ (format.ts).
- **Bloco 2 (Entradas × Saídas):** gráfico de barras (recharts, client) com 2 barras (Entrou/Saiu) + o saldo em texto. Cores semânticas (verde/vermelho).
- **Bloco 3 (Gastos por categoria):** reusa `MaioresGastosCard` (rosca + lista valor/%). Ajuste: o link interno "Ver relatório completo → /planejamento" do card não faz sentido DENTRO do relatório — remover/ocultar esse link quando usado aqui (prop opcional) ou usar direto a lógica `prepararMaioresGastos`. Discrição do builder, sem mudar o cálculo.
- **Bloco 4 (Evolução):** novo `getEvolucaoMensal(userId, 6)` + componente client (recharts) — linha ou barras agrupadas de receita vs despesa por mês (rótulo "Mês/AA" pt-BR). A função nova deve reusar a mesma lógica de janela de mês das funções existentes; lógica pura de montar a lista de meses isolada e testada (convenção do projeto).
- **Novo _lib:** `relatorio/_lib/service.ts` (getEvolucaoMensal) + `relatorio/_lib/evolucao.ts` (helpers puros: montar lista dos últimos N meses a partir de um mês âncora, rótulo pt-BR) com testes. Reaproveitar funções de `visao-geral/_lib/service.ts` quando possível (import).
- **Visual:** padrão Organiza+ — cards `rounded-card` sem sombra, azul/off-white, Inter, recharts só em client. ≥44px; pt-BR; R$ 1.234,56; datas/mês dd/mm/aaaa / "Mês/AA".
- **Atualizar o item do menu** se necessário: hoje "Relatório mensal" já aponta p/ /relatorio — manter.
- Atualizar `spec.md` com a definição do Relatório (fonte de verdade).

### Claude's Discretion
- Linha vs barras agrupadas na evolução; nº de meses (default 6); layout 1 vs 2 colunas dos blocos; se Resumo e Entradas×Saídas viram um bloco só; como ocultar o link interno do MaioresGastosCard; densidade; mobile.
</decisions>

<canonical_refs>
- Prints Organizze (inspiração de layout, não cópia): `docs/research/2026-12-01-organizze-mapeamento/prints/{51,53,54}*.jpg` (relatório categorias / evolução / entradas-saídas).
- Padrões Organiza+ das fases 27/29/30 (cards, rosca MaioresGastosCard, tokens).
- `33-UI-SPEC.md`.
</canonical_refs>

<code_context>
- `src/app/(authed)/relatorio/page.tsx` — stub → Server Component com MonthSelector + os 4 blocos.
- Reusa `visao-geral/_lib/service.ts`: getTotalEntradas, getTotalSpent, getCategorySpending.
- Reusa `visao-geral/_components/MaioresGastosCard.tsx` (bloco 3) — ocultar link interno quando no relatório.
- Reusa `lancamentos/_components/MonthSelector.tsx`.
- NOVO: `relatorio/_lib/service.ts` (getEvolucaoMensal) + `relatorio/_lib/evolucao.ts` (+ test) + componentes client dos gráficos (EntradasSaidasChart, EvolucaoMensalChart) com recharts.
- Verificação: build + vitest verdes; testes novos p/ os helpers puros (lista de meses / rótulos) e, se der, p/ o cálculo de saldo.
</code_context>

<deferred>
Abas extras (Contas/Tags/fluxo), separação fixo×variável, filtros avançados, export/PDF, Calendário (fase futura), empresa, modo escuro.
</deferred>

---
*Phase: 33 — Relatório mensal*
