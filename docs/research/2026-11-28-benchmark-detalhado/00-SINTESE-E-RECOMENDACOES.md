# Síntese & Recomendações — Benchmark profundo de apps de controle financeiro

**Data:** 28–30/11/2026
**Base:** pesquisa paralela de apps globais (YNAB, Monarch, Copilot, Simplifi, PocketGuard, Rocket Money, Lunch Money, Actual, Goodbudget, EveryDollar), apps BR (Organizze, Mobills, Nubank), padrões de UI/UX (Carbon, NN/g, Mobbin), entrada rápida, contas a pagar, e o Bling (lado empresa). Relatórios detalhados: `03-ui-ux-patterns.md` + transcrições dos pesquisadores.
**Objetivo:** consertar o que está confuso no Duas Contas e elevar o nível das funcionalidades.

---

## 1. O diagnóstico (por que está confuso)

O app cresceu por partes e misturou **três coisas que deveriam ser separadas**:
1. **Contas (bills)** — obrigações específicas e conhecidas (aluguel, luz, internet, cartão, parcelas). Têm **valor + vencimento + status pago/em aberto**. **Não têm "teto"** — você não "orça" o aluguel, você paga o aluguel.
2. **Variável (flexível)** — gastos do dia a dia (mercado, gasolina, lazer, farmácia). **Aqui sim faz sentido um limite/teto** (semanal ou por categoria).
3. **Metas (poupança)** — reserva de emergência, caixinhas.

Hoje o app aplica "teto por categoria" em **tudo** — inclusive em "Contas fixas" e "Outros" — e é por isso que a tela "Definir teto de Contas fixas" não faz sentido (**qual conta?**). A pesquisa confirma: **os melhores apps nunca colocam as contas fixas no mesmo balde dos limites variáveis.**

---

## 2. O modelo recomendado (a descoberta mais importante)

O modelo que **bate exatamente** com o seu jeito de pensar ("renda − contas − variável = quanto posso gastar") é o **Spending Plan do Simplifi** / **Flex budgeting do Monarch** — um modelo **subtrativo** (não é envelope/zero-based do YNAB, que é trabalhoso demais).

**A fórmula única, que vira o número de topo:**

```
Posso gastar = Renda do mês − Contas (pagas + a pagar) − Variável planejado − Metas
```

- **Simplifi** lidera com UM número: "Left This Month" = Income − Bills − Planned Spend − Other Spend − Goals. As **contas a pagar já são descontadas no começo do mês** (dinheiro "reservado") — é o que torna o número confiável e conservador.
- **Monarch Flex**: Income − Fixo − Não-mensal − Metas = "flex number" (um número de gasto livre).
- **PocketGuard**: "In My Pocket" = Income − Bills − Savings − já gasto.

**Tradução pro Duas Contas (3 blocos claros):**

| Bloco | O que é | Como se comporta | "Teto"? |
|---|---|---|---|
| **Contas** | aluguel, luz, água, internet, cartão, parcelas | valor + vencimento + **pago / em aberto**; luz/água = "a definir" | ❌ não — é valor específico |
| **Variável** | mercado, gasolina, lazer, farmácia | gasto do dia a dia; **limite semanal (R$ 500) e/ou por categoria** | ✅ sim — é aqui que "limite" existe |
| **Metas** | reserva, caixinhas | guardar por mês | meta, não teto |

Isso **conserta a confusão de raiz**: "Definir limite" só aparece no **Variável**, nunca em "Contas".

---

## 3. Recomendações concretas — CASA (prioridade: usar 100% em dez/2026)

### 3.1 Visão Geral (dashboard "answer-first") — cortar a poluição
- **Liderar com UM número**: "Posso gastar ainda R$ X" + **barra linear com linha de ritmo (pace)** (NÃO gauge circular — lê mal e desperdiça espaço). Abaixo, 3 chips: Contas (pago/a pagar) · Variável gasto · Metas.
- **CORTAR a duplicação "Gastos por semana"**: hoje há o **gráfico** E a **quebra semana-a-semana** na mesma tela (sua crítica). Manter **só o gráfico de barras** (ou um card semanal, não os dois). Visão Geral = panorama, não detalhe semanal.
- **No máximo 1 gráfico** na Visão Geral (barras por categoria OU fluxo). Pizza/treemap/Sankey = vaidade no mobile; número ou lista resolvem melhor.
- Cards tocáveis que **levam para a aba de edição** (já fizemos a reorganização "ver vs editar").

### 3.2 Contas (o bloco "a pagar") — padrão consolidado
- **Lista única ordenada por urgência**: Vencidas → A vencer (data crescente) → Pagas. Cabeçalhos humanos ("Vencidas", "Hoje", "Esta semana").
- **Chip de status com cor + ícone + texto** (nunca só cor): Pago (verde+✓), A vencer (azul), Vence em breve (amarelo), **Vencido (vermelho — só ele "grita")**, Em aberto (âmbar).
- **"Marcar pago" direto na lista, 1 toque** (≥44px), com confirmação da data (hoje por padrão, ajustável), **reversível**. (Padrão Organizze/Monarch.)
- **Calendário de vencimentos** como visão secundária (toggle lista↔calendário); lista é a primária no mobile.

### 3.3 Variável — limites claros
- "Definir teto" → **"Definir limite de Mercado"** (verbo + objeto concreto). Padronizar vocabulário: **limite** (categoria/semana), **meta** (poupança).
- Barra por categoria verde/amarelo/vermelho + linha de ritmo; "restante" em destaque; overspend = barra cheia vermelha + "−R$ X".
- Limite semanal (R$ 500) com barra do gasto — já existe, manter.

### 3.4 Lançamento rápido (hoje é fraco — grande oportunidade)
- **FAB "+"** inferior; abre tela cheia com foco no valor.
- **Teclado numérico próprio com calculadora** (`+ − × ÷`) — útil pra somar vendas/comissões; formatar R$ no blur; `inputmode="decimal"`.
- **Defaults**: data=hoje, última conta, categoria provável. **Memória por estabelecimento** estilo YNAB (sem IA — só histórico: lembra a categoria do "Posto Shell").
- **Só valor + categoria obrigatórios**; resto sob "Mais opções" (menos campos = ~40% mais conclusão).
- **Chips de recorrentes de 1 toque** (estilo PocketClear): "Netflix · R$ 199" preenche tudo.

### 3.5 Recorrência bem-feita
- Recorrente = **objeto-regra** (nome + faixa de valor + periodicidade), estilo Copilot/Simplifi "Series".
- Ao editar/excluir, **perguntar o escopo**: "só esta" vs "esta e futuras" vs "toda a série" (padrão de calendário). Distinguir **fixa** (repete) de **parcelada** (rotular "3/10").

---

## 4. Recomendações concretas — EMPRESA (lado Simples Nacional)

O Bling (líder BR) é forte em dashboards/margem mas **tem buracos que podemos liderar**:

- **Contas a pagar/receber da empresa** (hoje só temos Casa): status pago/pendente/vencido, **baixa total e parcial**, recorrências, lembretes de vencimento, filtro "vencidas". (Bling faz bem — copiar o padrão.)
- **Fluxo de caixa previsto × realizado** lado a lado; distinguir **regime de caixa** (fluxo) vs **competência** (DRE).
- **DAS de verdade** (hoje é alíquota × faturamento, raso): usar **faixas/anexos do Simples + RBT12 + alíquota efetiva + Fator R** (28% folha/receita → Anexo III a partir de 6% vs Anexo V a partir de 15,5%). **O Bling nem faz isso** — é espaço pra liderar. Previsão + lembrete de vencimento do DAS.
- **Margem por pedido/canal** (lucro por venda **após taxas do marketplace + impostos**) — ouro pro afiliado Shopee/Shein.
- **Pró-labore como transferência explícita** + separação Casa/Empresa: **é a nossa força** (o Bling não tem PF/pró-labore nenhum). Manter como diferencial central.
- **Consolidado multi-empresa** mantendo cada CNPJ isolado mas com visão única — já temos; o Bling valida o padrão "isolado + consolidado".

---

## 5. Filosofia de produto (o que os melhores acertam)

- **Pré-preencher pra dar valor instantâneo**: onboarding é *revisar*, não *digitar* (Monarch/Simplifi detectam recorrentes e já montam o plano).
- **Número de topo é o produto**, não um relatório derivado (Simplifi/PocketGuard).
- **Rejeitar o zero-based/envelope rígido** (YNAB/Actual/Goodbudget) — é trabalhoso demais pro seu perfil; o subtrativo (Simplifi/Monarch) é mais simples e bate com seu modelo mental.
- **Microcopy concreta** e **status nunca só por cor** (acessibilidade/daltonismo).
- **Projeção honesta** (saldo projetado considerando contas futuras) é muito valorizada — "se pagar tudo que vence, sobra R$ X".

---

## 6. Prioridade sugerida (impacto × esforço) para dezembro

| # | Mudança | Impacto | Esforço |
|---|---|---|---|
| 1 | **Separar Contas × Variável × Metas** (tetos só no Variável; renomear rótulos) — conserta a confusão de raiz | Alto | Médio |
| 2 | **Limpar a Visão Geral** (cortar "gastos por semana" duplicado; hero + pace; 1 gráfico) | Alto | Baixo |
| 3 | **Microcopy** ("Definir limite de Mercado", vocabulário limite/meta) | Médio | Baixo |
| 4 | **Lista de contas a pagar** caprichada (ordenação, chips status, marcar pago 1-toque, calendário) | Alto | Médio |
| 5 | **Lançamento rápido** (FAB + teclado próprio + defaults + memória por estabelecimento) | Alto | Médio |
| 6 | **Contas a pagar/receber da empresa** + fluxo previsto×realizado | Médio | Médio |
| 7 | **DAS real** (faixas/Fator R) + lembrete | Médio | Médio |

---

*Relatórios de origem: `03-ui-ux-patterns.md` (salvo) + transcrições detalhadas por app (YNAB/Monarch/Copilot/Simplifi/PocketGuard/Rocket Money/Lunch Money/Actual/Goodbudget/EveryDollar) e Bling (pricing/DAS/DRE/fluxo de caixa/contas a pagar/multiempresa/pró-labore) nos logs dos pesquisadores. Dados de preço são de nov/2026 (sensíveis ao tempo).*
