# Phase 33 — UI-SPEC — Relatório mensal

**Status:** Approved (08/12/2026). Feature nova no padrão Organiza+ (azul/off-white, Inter, cards `rounded-card` sem sombra). ≥44px; pt-BR (R$ 1.234,56, mês "Mês/AA"). Casa-only. Reusa dados/componentes existentes; só a evolução multi-mês é consulta nova. NÃO muda schema.

## Topo
- Cabeçalho "Relatório mensal" + **MonthSelector** (reuso) para escolher o mês. Tudo referente ao mês selecionado (exceto a evolução, que olha os últimos N meses até ele).

## 1. Resumo do mês
- Card(s) no padrão com 3 valores (rótulo cinza + valor grande mono):
  - **Receita** (verde `--color-positive`) = getTotalEntradas(mês).
  - **Despesa** (vermelho/tinta) = getTotalSpent(mês) (SAIDA PAGO).
  - **Saldo** = Receita − Despesa; **verde** se ≥ 0 ("sobrou"), **vermelho** se < 0 ("faltou").

## 2. Entradas × Saídas
- Card com gráfico de **barras** (recharts, client): barra "Entrou" (verde) e "Saiu" (vermelho), do mês. Mostrar o **saldo** resultante em texto. Tooltip com R$.

## 3. Gastos por categoria
- Card com **rosca (donut) + lista** (categoria: ponto colorido + nome + valor + %), **todas as categorias** do mês, maior→menor. **Reusa `MaioresGastosCard`** (output de getCategorySpending). Ocultar o link interno "Ver relatório completo" quando dentro do relatório (prop opcional / ou usar `prepararMaioresGastos` direto). Estado vazio discreto.

## 4. Evolução dos meses
- Card com gráfico (recharts, client) dos **últimos ~6 meses** até o mês selecionado: **Receita vs Despesa** por mês (linha ou barras agrupadas — discrição), eixo X com rótulo "Mês/AA" pt-BR, cores semânticas (verde receita / vermelho despesa), tooltip R$.
- Fonte: **novo** `getEvolucaoMensal(userId, 6)` → `{ month, entradasCents, despesasCents }[]`, espelhando a janela/fil“tros das funções de mês existentes (Casa null; ENTRADA / SAIDA PAGO). Helper puro de montar a lista de meses (a partir do mês âncora) isolado e testado.

## Layout
- Blocos em cards com respiro; 1 coluna no mobile, pode usar 2 colunas no desktop (ex.: Resumo+Entradas×Saídas numa fileira, Categorias e Evolução abaixo) — discrição. Padrão Organiza+.

## Regras
- Azul/off-white + tinta-clara; cores semânticas (verde/vermelho) para receita/despesa/saldo; sem cor nova além dos tokens; Inter; recharts só em client; ≥44px; pt-BR; R$ 1.234,56.
- Reusa getTotalEntradas/getTotalSpent/getCategorySpending/MaioresGastosCard/MonthSelector. Só a evolução é consulta nova. NÃO mudar schema nem a lógica das funções reusadas.
- Atualizar `spec.md` com a definição do Relatório.

## Fora do contrato (builder)
- Linha vs barras na evolução; nº de meses (default 6); 1 vs 2 colunas; juntar Resumo+Entradas×Saídas; como ocultar o link do MaioresGastosCard; densidade; mobile.

## Fora de escopo
- Abas Contas/Tags/fluxo; separar fixo×variável; filtros avançados; export/PDF; Calendário; empresa; modo escuro.
