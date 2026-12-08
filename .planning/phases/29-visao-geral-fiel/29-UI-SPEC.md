# Phase 29 — UI-SPEC — Visão Geral fiel

**Status:** Approved (08/12/2026). Fidelidade ao Organizze (prints 92/93) em **azul/branco** + fontes atuais; nome "Duas Contas". ≥44px; pt-BR (R$ 1.234,56, dd/mm/aaaa). Casa-only. SÓ apresentação — nenhuma lógica/cálculo/dado/schema muda (exceto **expor** `categorySpending` já computado no retorno do loader).

## 1. Barra de resumo (topo — fiel print 92)
- **Cartão** `rounded-card` (branco, sem sombra), largura total, no topo.
- **Esquerda:** dois blocos lado a lado — "Receita mensal" (rótulo pequeno cinza) + **valor** (`dinheiroMesCents`, grande) · "Despesa mensal" + **valor** (`totalSpentCents`, grande, vermelho/tinta).
- **Direita:** ícone **olho** (👁 ocultar/mostrar valores) + **"+ Novo lançamento"** (pílula primária azul — reusa NewTransactionButton/TransactionSheet). MonthSelector nesta barra ou imediatamente acima (discrição do builder).
- Sem Transferência, sem banner de venda, sem toggle de modo escuro.

## 2. Ocultar valores (👁)
- Toggle **client**: ao ativar, mascara os valores monetários visíveis (barra + cards) por `••••` (ou similar). Começa **visível**. Persistência opcional (discrição).

## 3. Cards em 2 colunas (masonry) colapsáveis — fiel prints 92/93
- Abaixo da barra, **2 colunas** no desktop (CSS columns ou grid), **1 coluna** no mobile (ordem lógica).
- **Wrapper `CardColapsavel`** (client): cartão branco `rounded-card` sem sombra, cabeçalho com **título** + **chevron ▲/▼** (recolhe/expande o corpo; ≥44px na área de toque). Começam **expandidos**. Muito respiro entre cards.
- **Distribuição sugerida** (builder equilibra altura):
  - Esquerda: **Posso gastar** → **Despesas a pagar** → **Metas**.
  - Direita: **Maiores gastos** → **Variável / limites** (+ semanal) → **Renda familiar**.

## 4. Posso gastar (card — nosso, no padrão)
- HeroPossoGastar dentro do `CardColapsavel`: mantém o número "posso gastar" + chips (entrou/fixas/já gastei/já pago). Só muda o enquadramento (vira card). Número principal com destaque (azul).

## 5. Maiores gastos (rosca — fiel print 93)
- Card com **donut** (recharts PieChart, `innerRadius`) à direita/abaixo + **lista** das top categorias: ponto colorido + nome + **valor** (R$ mono) + **%** (pequeno cinza). Cor por categoria.
- Fonte: `categorySpending` (de `getCategorySpending`, já no loader) — **expor no retorno** de `loadDashboardData`. SEM novo cálculo. Ordena desc por valor; agrupa cauda em "Outros" se necessário (discrição).
- Link discreto "Ver relatório completo" (→ /planejamento ou placeholder).

## 6. Despesas a pagar (card — fiel print 93)
- ContasFixasBloco (readOnly) no padrão card: cabeçalho "Despesas a pagar" + "Próximos vencimentos (N)"; lista discreta (ícone + nome + "Vence dd/mm" + valor), nota/local truncada (line-clamp-1). Mantém "Gerir contas →".

## 7. Variável/limites + semanal · Metas · Renda familiar (cards)
- VariavelCategoryChart (+ "Definir limites →") e WeeklyBarChart em card(s) no padrão. MetasBloco (+ "Ver metas →") e RendaFamiliarPorOrigem em cards no padrão. DashboardCards pode virar parte da barra/resumo ou um card discreto (discrição; evitar duplicar números já na barra).

## Regras
- Só azul/branco + tinta-clara; nenhuma cor nova; fontes atuais; nome próprio. ≥44px; pt-BR.
- Reusa HeroPossoGastar/ContasFixasBloco/VariavelCategoryChart/WeeklyBarChart/MetasBloco/RendaFamiliarPorOrigem + NewTransactionButton/TransactionSheet + recharts. NÃO mudar lógica/cálculo/dado/schema; só **expor** categorySpending já computado. Os testes de loader/serviço/acompanhamento não mudam.

## Fora do contrato (builder)
- Distribuição dos blocos entre colunas; técnica do masonry; posição do MonthSelector; formato do ícone olho; agrupamento "Outros" na rosca; se "Ver relatório" linka; densidade/padding; mobile; persistência do ocultar valores.

## Fora de escopo
- Modo escuro; contexto de empresa; "Lista de cartões"; conexão bancária/investimentos/banners; Componentes (Fase 30); demais telas (Fase 31); mudança de cálculo/dado.
