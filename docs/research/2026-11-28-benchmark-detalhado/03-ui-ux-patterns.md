# Padrões de UI/UX para apps de finanças — pesquisa detalhada

28/11/2026 · Pesquisa de benchmark para o **Duas Contas**

> **Propósito.** O Duas Contas (PWA mobile-first, pt-BR, Casa + empresas no Simples Nacional) hoje está **confuso e poluído**. Exemplos relatados pelo dono: há um gráfico "Gastos por semana" **e** uma repetição semana a semana redundante na mesma visão geral; botões "Definir teto" que não dizem **o que** você está limitando; e uma "Visão Geral" que deveria ser um dashboard limpo. Este documento reúne as melhores práticas de design de apps financeiros, com padrões recomendados, exemplos reais e uma direção concreta de redesenho.
>
> Nomes de apps e termos técnicos (safe-to-spend, net worth, cash flow, pace line, bullet graph) foram mantidos no original. Valores/datas seguem o padrão pt-BR (R$ 1.234,56; dd/mm/aaaa).

## Índice

1. [Dashboard / visão geral](#1-dashboard--visão-geral)
2. ["Quanto posso gastar" / safe-to-spend](#2-quanto-posso-gastar--safe-to-spend)
3. [Visualizações de orçamento (tetos/limites por categoria)](#3-visualizações-de-orçamento-tetoslimites-por-categoria)
4. [Entrada rápida de dados no mobile](#4-entrada-rápida-de-dados-no-mobile)
5. [Contas e recorrências (pago/em aberto + vencimento)](#5-contas-e-recorrências-pagoem-aberto--vencimento)
6. [Categorização, empty states e onboarding](#6-categorização-empty-states-e-onboarding)
7. [Arquitetura de informação e navegação](#7-arquitetura-de-informação-e-navegação)
8. [Gráficos que importam](#8-gráficos-que-importam)
9. [Microcopy e rotulagem (o caso "Definir teto")](#9-microcopy-e-rotulagem-o-caso-definir-teto)
10. [Crítica + redesenho da "Visão Geral"](#10-crítica--redesenho-da-visão-geral)
11. [Crítica + redesenho de "Tetos & categorias"](#11-crítica--redesenho-de-tetos--categorias)
12. [Arquitetura de informação proposta para a Casa](#12-arquitetura-de-informação-proposta-para-a-casa)
13. [Fontes](#fontes)

---

## 1. Dashboard / visão geral

### Fundamento

A Nielsen Norman Group define dashboard como "uma coleção de visualizações apresentada em uma única tela, que transmite informação **de relance** (at-a-glance), sobre a qual o usuário pode agir rapidamente". O objetivo **não** é explorar dados — é comunicar o crítico com o mínimo de interação. A metáfora é o painel de um carro. ([NN/g — Dashboards](https://www.nngroup.com/articles/dashboards-preattentive/))

Dois atributos "pré-atentivos" (percebidos instantaneamente) codificam quantidade bem: **comprimento** e **posição 2D**. Cor, forma e área são bons para categorias, ruins para quantidade — por isso barras/linhas funcionam e pizza/rosca/gauge/3D atrapalham a leitura rápida. ([NN/g — Dashboards](https://www.nngroup.com/articles/dashboards-preattentive/))

Um número isolado não significa nada: "as pessoas precisam comparar um número contra outro para interpretá-lo". A forma mínima de dar sentido é compará-lo a um período anterior ou a uma meta — caso contrário vira *vanity metric*. ([NN/g — Vanity Metrics](https://www.nngroup.com/articles/vanity-metrics/)) Para leitura de relance, **fonte maior é melhor**: o hero number precisa de tipografia claramente dominante. ([NN/g — Glanceable Fonts](https://www.nngroup.com/articles/glanceable-fonts/))

### Padrão recomendado

1. **Liderar com um único "hero number" + contexto.** No topo, um valor dominante (32–44 px no mobile), rótulo curto acima e **uma linha de contexto logo abaixo** (comparação com meta/mês anterior, ex.: "+R$ 320 vs. mês passado" ou "R$ 1.380 ainda disponível"). O contexto é obrigatório.
   - Qual métrica como hero depende do propósito: **safe-to-spend** → uso diário de gasto; **net worth** → visão de longo prazo; **cash flow (entrou − saiu no mês)** → foco em fluxo mensal. Para o dia a dia "quanto posso gastar", safe-to-spend é o hero mais acionável.
2. **Hierarquia de cards com progressive disclosure.** Abaixo do hero, pilha vertical de cards-resumo (um valor + um micro-indicador cada), e **toque para aprofundar**. Padrão: KPIs de relance → detalhe ao toque → configuração só sob intenção deliberada. ([UXPin — Progressive Disclosure](https://www.uxpin.com/studio/blog/what-is-progressive-disclosure/))
3. **Escolher número, lista ou gráfico com critério.** Número único → resposta acionável (saldo/safe-to-spend), sempre com contexto. Lista → itens para escanear (últimas transações, próximas contas). Gráfico → só para comparação no tempo ou entre categorias, preferindo barras/linhas.
4. **Dashboard é read-only.** Ações de escrita (adicionar lançamento, aplicar pró-labore) saem do fluxo de leitura — via FAB ou telas/sheets dedicadas. Não transformar a visão geral em formulário.

### DO

- Exatamente **um** hero number no topo, com tipografia dominante.
- Anexar contexto ao hero (meta, mês anterior, "restante").
- Cards empilhados que resumem e levam ao detalhe no toque.
- Preferir barras e linhas a pizza/rosca/3D/gauge.
- Oferecer "esconder valores" (toggle de privacidade) — o Nubank colocou isso no topo da home. ([MacMagazine — nova home Nubank](https://macmagazine.com.br/post/2021/07/20/app-do-nubank-agora-conta-com-tela-inicial-repaginada/))

### DON'T

- Espremer muitos gráficos na tela inicial — dashboard não é ferramenta de exploração.
- Gráfico 3D ou pizza/rosca para comparar valores.
- Números "bonitos" sem baseline/meta (vanity metrics).
- Transformar o dashboard em formulário.
- Competir por dominância visual: se tudo é grande, nada é o hero.

### Exemplos reais

1. **Copilot Money — aba Dashboard.** Topo: "Free to Spend" (ex.: "$1,380 left") como hero acionável. Abaixo: cards de "To Review" (transações novas), "Budgets" (categorias em tendência), "Upcoming" (recorrentes em carrossel horizontal) e "Net This Month". Lidera com um número acionável e esconde o detalhe atrás de cards tocáveis. ([Copilot Help — Dashboard](https://help.copilot.money/en/articles/6045480-dashboard-tab-overview))
2. **Monarch Money — dashboard de net worth.** Construído em torno do patrimônio ao longo do tempo, puxando contas/empréstimos/imóvel para uma visão única. Hero = net worth, linha temporal como contexto. ([The College Investor — Monarch Review](https://thecollegeinvestor.com/35342/monarch-review/))
3. **Nubank — home repaginada.** Fundo claro, faixa curta no topo com perfil + **botão de esconder valores**; saldo detalhado a um toque. Progressive disclosure: home prioriza resumo/atalhos; detalhe uma camada abaixo. ([MacMagazine](https://macmagazine.com.br/post/2021/07/20/app-do-nubank-agora-conta-com-tela-inicial-repaginada/))

### Aplicação ao Duas Contas

Como Casa e empresas **não se misturam**, **não use um saldo consolidado único como hero**. Duas opções coerentes com a regra de ouro: (a) **seletor de contexto no topo** (Casa | Empresa) que troca o hero exibido — uma métrica dominante por vez; ou (b) na visão de família, hero = **renda familiar − gastos** (quanto sobra), com cards separados por empresa. O pró-labore (única ponte) é um card de drill-down, **nunca** uma soma dos dois saldos.

---

## 2. "Quanto posso gastar" / safe-to-spend

### O padrão original: Simple bank "Safe-to-Spend®"

O Simple (2012) popularizou o **Safe-to-Spend®**: em vez do saldo bruto, mostrava saldo disponível **menos** o reservado para Goals e Expenses (contas agendadas) e transferências. O que sobra é o que dá para gastar com segurança. ([Budgets Are Sexy — Simple Review](https://budgetsaresexy.com/simple-bank-review/)) A ideia — **saldo real = saldo − compromissos futuros** — foi replicada: Copilot "Free to Spend", Monzo "left to spend" (saldo − committed spend − gastos). ([Monzo — How to budget](https://monzo.com/blog/2018/08/21/budget-with-monzo))

### Padrões de visualização

1. **Número grande + barra linear (base recomendada).** Safe-to-spend como hero + barra linear horizontal do consumo do mês, com texto ao lado (%, restante, dias restantes). Barra linear ganha porque comprimento é pré-atentivo e aceita texto. ([Domo — Progress Bars](https://www.domo.com/learn/charts/progress-bars))
2. **Indicador de pacing (ritmo do mês) — mais sofisticado.** O Copilot usa **linha pontilhada = ritmo ideal** vs. **linha sólida = ritmo real**; cor muda conforme o dia/percentual ideal. Responde "X é muito ou pouco para hoje?". ([Copilot Help](https://help.copilot.money/en/articles/6045480-dashboard-tab-overview))
3. **Orçamento diário (restante ÷ dias restantes).** Número cai conforme você gasta — simples e acionável no dia a dia. ([Monzo Community — Daily left to spend](https://community.monzo.com/t/daily-left-to-spend/171076))
4. **Age of Money (YNAB).** Dias entre o dinheiro entrar e ser gasto; meta acima de 30 dias. Métrica de saúde **secundária**, não hero. ([Money Minded Me — YNAB Age Your Money](https://www.moneymindedme.com/blog/ynab-age-your-money))

### Gauge circular vs. barra linear

A evidência converge **contra** o gauge circular para safe-to-spend: gauges desperdiçam mais espaço que qualquer formato e as pessoas são ruins em comparar ângulos; **bullet graphs** (Stephen Few) dão o mesmo sinal + benchmark em fração do espaço. ([Stephanie Evergreen — Gauge Diagram](https://stephanieevergreen.com/gauge-diagram/); [flylib — Dashboard Display Media](https://flylib.com/books/en/2.412.1/an_ideal_library_of_dashboard_display_media.html)) Contraponto honesto: o círculo é aceitável para **um único % de uma meta** (ex.: progresso de poupança), mas ruim para comparar com alvo ou mostrar pacing. ([Chartload — Gauge Chart Guide](https://chartload.com/blog/gauge-chart-guide/))

### DO

- Definir safe-to-spend = saldo − compromissos já reservados (contas agendadas, metas, transferências).
- Número grande + barra linear com texto ao lado (restante, %, dias).
- Dar sinal de pacing (ideal vs. real) — responde "é muito para hoje?".
- Considerar "orçamento diário" como leitura simples.
- Cor com parcimônia, como apoio (faixas verde/âmbar/vermelho), não único meio.

### DON'T

- Gauge/velocímetro circular para safe-to-spend.
- Mostrar safe-to-spend sem subtrair compromissos futuros (vira só "saldo").
- Depender só de cor para "no vermelho" (daltonismo).
- Círculo quando o ponto é comparar com meta/benchmark.

### Exemplos reais

1. **Simple bank.** Saldo − Goals − Expenses − transferências, calculado com ML. Respondia direto "quanto posso gastar sem comprometer o reservado". ([Budgets Are Sexy](https://budgetsaresexy.com/simple-bank-review/))
2. **Copilot — Free to Spend + pacing.** Hero + linha pontilhada (ideal) vs. sólida (real); recorrentes grandes excluídos do gráfico para não distorcer o ritmo. ([Copilot Help](https://help.copilot.money/en/articles/6045480-dashboard-tab-overview))
3. **PocketGuard — "In My Pocket".** Um único número de quanto sobra para gastar hoje, após contas e metas, em tempo real — exemplo canônico de **número > gráfico**. ([The Penny Hoarder — PocketGuard](https://www.thepennyhoarder.com/budgeting/pocketguard-review/))

### Aplicação ao Duas Contas

Safe-to-spend deve ser calculado e exibido **por conta** (Casa, cada empresa), nunca somado. Na Empresa, reserve impostos do Simples e custos de anúncios Meta como "Expenses" antes de exibir o disponível. O pró-labore aumenta o disponível da Casa consumindo o da empresa de origem — ambos refletem a mudança, mas permanecem separados.

---

## 3. Visualizações de orçamento (tetos/limites por categoria)

### Padrão recomendado: barra horizontal com semântica de "pace"

Barra de progresso horizontal por categoria é o padrão vencedor no mobile (usa comprimento + posição 2D — leitura instantânea). A barra ideal tem três estados de cor e uma **linha de ritmo** (pace line):

- **Verde** — dentro do ritmo e abaixo do limite.
- **Amarelo** — acima do ritmo mas ainda dentro do limite (vai estourar se manter o ritmo).
- **Vermelho** — acima do limite (estourou).

Lógica do split: pace esperado = `limite × fração do mês decorrida`. Uma **linha pontilhada vertical** marca "onde você deveria estar hoje" ("você já deveria ter gasto R$ X"). Isso transforma a barra de retrato estático em alerta de trajetória. (Filosofia de pacing do [Monarch Flex Budgeting](https://help.monarch.com/hc/en-us/articles/32125337244052-Using-Flex-Budgeting) e do YNAB.)

### "Restante" ou "gasto"? Padrão = restante, com toggle

O número grande deve ser o **restante** (acionável: "ainda posso gastar R$ 120 em mercado"); "gasto" é só descritivo. Goodbudget mostra o saldo restante do envelope por padrão; EveryDollar oferece alternador explícito **Planejado / Gasto / Restante** (Restante = Planejado − Gasto). ([EveryDollar — Spent vs Remaining](https://everydollar.help.ramseysolutions.com/hc/en-us/articles/360038327611-How-to-Change-Views-Between-Spent-and-Remaining))

### Estouro (overspend) com elegância

Duas filosofias: **Monarch (descritivo)** — número negativo, nada obriga; **YNAB (prescritivo)** — exige cobrir o rombo movendo verba de outra categoria. UI independente da filosofia: **nunca "quebrar" a barra** (ela fica 100% cheia e vermelha, com o excedente anotado, ex. "−R$ 50") e usar **ícone/badge além da cor** (daltonismo + sol). Regra de ouro: **nunca pintar de verde algo acima do limite ou adiantado no ritmo**. ([Finance PR #31 — never green when over budget](https://github.com/EgorChet/Finance/pull/31))

### DO

- Barra horizontal por categoria como elemento primário.
- **Restante em número grande**; "gasto de limite" como secundário/toggle.
- Incluir a **linha de ritmo** ("você já deveria ter gasto R$ X").
- Barra cheia vermelha no estouro + "−R$ X" + ícone.
- Reforçar cor com ícone/texto.

### DON'T

- Rosca/pizza como visão principal de orçamento por categoria.
- Depender só de cor para estouro.
- Pintar de verde algo adiantado/estourado.
- Gauges circulares por categoria.
- Esconder o estouro atrás de um número negativo discreto.

### Exemplos reais

1. **EveryDollar.** Cada categoria é uma barra; alternador **Planejado / Gasto / Restante** no topo. Direto, ótimo para iniciantes. ([EveryDollar — Planned/Spent/Remaining](https://everydollar.help.ramseysolutions.com/hc/en-us/articles/22368992992397-Differences-Between-Planned-Spent-and-Remaining))
2. **Goodbudget.** Metáfora de envelope literal; home lista envelopes com **saldo restante**. Forte para quem pensa em "potes" (encaixa na lógica Casa/Empresa). ([Goodbudget — spent vs remaining](https://forums.goodbudget.com/t/how-to-view-envelopes-as-spent-vs-what-you-have-left/1794))
3. **Monarch Flex Budgeting.** Verde/amarelo/vermelho com pacing — a referência mais clara da semântica de três cores. ([Monarch — Flex Budgeting](https://help.monarch.com/hc/en-us/articles/32125337244052-Using-Flex-Budgeting))

---

## 4. Entrada rápida de dados no mobile

### Padrão recomendado

- **Teclado numérico/calculadora para o valor.** Abrir direto no campo de valor com teclado numérico (não teclado texto). Permitir operações simples (12,50 + 8,90). O valor é o único campo verdadeiramente obrigatório na maioria dos casos. ([NN/g — Mobile Input Checklist](https://www.nngroup.com/articles/mobile-input-checklist/))
- **FAB "+" de ação primária única.** Um botão flutuante abre o formulário de lançamento em **bottom sheet** (não navega para outra tela). Center-dock, 56 dp.
- **Defaults inteligentes.** Data = hoje; categoria = última usada / mais provável por descrição; conta = contexto atual (Casa/Empresa já selecionado). Minimizar toques: valor → categoria sugerida → salvar.
- **Campos obrigatórios vs. opcionais.** Obrigatório: valor (e tipo despesa/receita). Opcional/colapsado: descrição, data (default hoje), anexos, observação. Esconder o opcional atrás de "Mais opções".
- **Templates/recorrentes.** Lançamentos frequentes viram atalhos (ex.: "DAS", "Anúncio Meta"). Recorrência presetada evita redigitar.

### DO

- Abrir no campo de valor com teclado numérico.
- FAB "+" → bottom sheet, sem troca de tela.
- Defaults: data=hoje, última categoria, conta=contexto atual.
- Deixar só o essencial visível; opcional colapsado.
- Confirmar e permitir "adicionar outro" sem fechar.

### DON'T

- Formulário longo de tela cheia com muitos campos obrigatórios.
- Teclado texto para valor.
- Exigir categoria antes de salvar (permitir "Não categorizado").
- Resetar defaults a cada lançamento.

### Exemplos reais

1. **Nubank / apps de banco BR.** "+" rápido, teclado numérico dominante, confirmação imediata com feedback visual.
2. **YNAB / Copilot.** Lançamento em sheet com defaults (data hoje, última categoria), campos opcionais colapsados; Copilot sugere categoria e melhora com o uso. ([Money with Katie — Copilot](https://moneywithkatie.com/copilot-review-a-budgeting-app-that-finally-gets-it-right/))
3. **Organizze/Mobills.** Entrada rápida de despesa/receita com conta de débito e categoria; recorrência e parcelamento na mesma tela.

---

## 5. Contas e recorrências (pago/em aberto + vencimento)

### Padrão recomendado: lista agrupada por status temporal

Organize em **seções temporais**, não lista cronológica plana:

- **Vencidas** (topo, vermelho) → **Vence hoje** (âmbar) → **A vencer** (próximos dias) → **Pagas** (esmaecidas, seção separada).

Cada item numa linha: **nome · valor · vencimento · status** (chip/ícone). Mostrar **totalizador por seção** ("Vencidas: R$ 1.234,56"). O Organizze estrutura a tela separando vencido / vence hoje / pago. ([Organizze — Contas a pagar e a receber](https://ajuda.organizze.com.br/hc/pt-br/articles/6106498502419-Web-Contas-a-pagar-e-a-receber))

### Marcar como pago em um toque

- **Checkbox/círculo** no item ou **swipe** revelando "Marcar como pago" — sem abrir a transação.
- Feedback imediato: check verde, texto esmaecido, migra para "Pagas".
- Registrar **data de pagamento = hoje** (ajustável) e **desfazer** (snackbar).

### Chips de status (cor + texto + ícone, nunca cor sozinha)

| Status | Cor | Ícone | Texto |
|---|---|---|---|
| Pago | Verde | ✓ | "Pago" |
| A vencer | Azul/cinza | relógio | "A vencer" |
| Vence hoje | Âmbar | sino | "Vence hoje" |
| Vencido | Vermelho | ⚠ | "Vencido" |

Vermelho **exclusivo** para vencido. Contas pagas com peso reduzido (cinza). Datas em linguagem relativa ("Vence em 3 dias", "Venceu há 2 dias") **com a data absoluta disponível**. ([NN/g — Indicadores, validações e notificações](https://www.nngroup.com/articles/indicators-validations-notifications/))

### Recorrências — escopo de edição explícito

Ao editar/excluir, diálogo de escopo: **"Apenas esta" / "Esta e as próximas" / "Todas"**. Regra de ouro: **ocorrências passadas já lançadas no extrato NÃO mudam** ao editar a série. Permitir **pular** uma ocorrência sem cancelar a série. Diferenciar recorrência fixa de parcelamento ("3/12").

### Card "Próximos vencimentos" na home

Próximas 3–5 contas com valor e data + resumo agregado ("R$ 1.234 em contas nos próximos 7 dias") + CTA "Ver todas". Rocket Money é referência na seção "Upcoming". ([Rocket Money](https://www.rocketmoney.com/))

### DO / DON'T

- **DO** agrupar por status temporal (vencidas no topo); chips cor+ícone+texto; marcar pago em um toque com undo; datas relativas + absoluta; diálogo de escopo preservando o passado; card de próximos vencimentos.
- **DON'T** lista plana sem status; só cor; calendário como tela principal (ocupa muito espaço, alvos pequenos); editar série alterando lançamentos passados silenciosamente; forçar cancelar+recriar para pular um mês.

### Exemplos reais

1. **Organizze** — tela "Contas a pagar e a receber" separando vencido/hoje/pago; lembretes configuráveis; parcelas com posição. ([Organizze](https://ajuda.organizze.com.br/hc/pt-br/articles/6106498502419-Web-Contas-a-pagar-e-a-receber))
2. **Mobills** — alertas de contas a vencer, calendário (plano pago), totalizadores, conta de débito no pagamento.
3. **Rocket Money** — "Upcoming" em timeline, alerta de renovações, previsão de fluxo considerando contas futuras.

---

## 6. Categorização, empty states e onboarding

### Categorização

- **Picker em bottom sheet**: ícone + nome + checkmark; **3–5 recentes no topo**, lista completa abaixo, **busca** quando há muitas. Ícone é identificador primário; cor é reforço (bolinhas de cor sozinhas confundem). Alvos de 44 px; nunca wheel picker nativo.
- **Pré-selecionar a categoria mais provável** (histórico do próprio usuário) com override em 1 toque; lembrar a escolha por descrição.
- **Split** (dividir): linhas editáveis (categoria + valor), **contador de "restante" sempre visível**, bloqueio de salvar se soma ≠ total, "dividir igualmente". Regra inviolável: **split nunca cruza Casa↔Empresa**.

### Empty states (NN/g — 3 diretrizes)

(1) Status claro ("Nenhum lançamento neste período", nunca tela em branco); (2) pista de aprendizado no contexto; (3) **CTA direto** ("Adicionar lançamento", "Criar categoria"). ([NN/g — Empty States](https://www.nngroup.com/articles/empty-state-interface-design/))

### Onboarding

Atrito de setup mata adoção. Entregue **conjuntos de categorias padrão prontas** separados por contexto: Casa (Moradia, Mercado, Transporte, Saúde, Lazer) e Empresa (Fornecedores/Produtos, Anúncios Meta, Taxas/Impostos Simples, Pró-labore, Comissões). Botão "Usar sugeridas" + editar. **Não force metas/tetos no início.** Dois níveis (grupo + categoria) bastam.

### DO / DON'T

- **DO** ícone+cor (ícone primário); sheet com busca + recentes; pré-seleção com override; categorias padrão por contexto; split com "restante"; empty states com status + CTA.
- **DON'T** só bolinhas de cor; wheel picker; tutorial longo; taxonomia gigante de uma vez; split cruzando contas.

### Exemplos reais

1. **Copilot** — troca de categoria no drawer em segundos; emojis/cores editáveis; auto-categoriza e melhora com uso.
2. **YNAB** — split com "Auto-Distribute"; contraponto: setup pesado causa abandono. ([YNAB — Split Transactions](https://support.ynab.com/en_us/split-transactions-a-guide-SJLEKwY0q))
3. **Monzo** — 17 categorias pré-definidas; crítica recorrente é a baixa visibilidade da categoria na lista.

---

## 7. Arquitetura de informação e navegação

### Padrão recomendado

- **Bottom tab bar persistente, 3–5 abas** (consenso NN/g + Apple HIG + Material). Acima de 5, alvos apertados e descoberta cai. Rótulos curtos (1–2 palavras), aba ativa com 2 indicadores (cor + ícone preenchido). ([NN/g — Mobile Navigation Patterns](https://www.nngroup.com/articles/mobile-navigation-patterns/))
- **FAB "+" center-dock, 56 dp**, como ação primária única (adicionar lançamento). Center-dock é neutro para destros/canhotos; a escolha Casa/Empresa acontece **dentro do formulário**.
- **Alternador Casa | Empresa: segmented control persistente no topo**, com **cor distinta por contexto** — mantém a separação de contas sempre visível (o core value). Dropdown/switcher só se houver 3+ contextos (como o Duas Contas vai ter várias empresas, considere um seletor com rótulo + cor).
- **Mobile/PWA**: alvo mínimo **44×44 px** (Apple HIG / WCAG 2.5.5); gap ~8 px; ações frequentes no terço inferior (zona do polegar); troca de contexto ocasional fica no topo.

### DO / DON'T

- **DO** 3–5 abas embaixo; rótulos curtos; FAB "+" único; segmented/seletor de contexto colorido no topo; alvos ≥44 px.
- **DON'T** passar de 5 abas; colocar ações na tab bar; hamburger como navegação principal; depender só do tamanho visual do ícone.

### Exemplos reais

1. **Nubank** — reduziu deliberadamente para **3 abas** (decisão de pesquisa): menos abas bem escolhidas vencem. ([Mobile Time — Nubank 3 abas](https://www.mobiletime.com.br/noticias/04/08/2022/nubank-atualiza-aplicativo-sintetiza-seus-servicos-e-produtos-em-tres-abas/))
2. **Copilot** — barra mostra subconjunto; usuário reordena o que aparece; centra em Dashboard + "Review".
3. **YNAB** — aba Home como "command center" (dashboard como primeira aba).

---

## 8. Gráficos que importam

### Princípio-mestre

Comprimento (barras) e posição 2D (pontos em linha) permitem comparação precisa; **cor não serve para quantidade**; **área serve mal** (pizza, rosca, treemap "evitáveis" em dashboards). Hierarquia: comparar categorias → **barra**; tendência no tempo → **linha**; parte-do-todo → rosca só com ≤ 3–5 fatias. ([NN/g — Dashboards](https://www.nngroup.com/articles/dashboards-preattentive/))

### Quais gráficos são úteis (vs. vaidade)

Úteis, por ordem de valor: **(1) gastos por categoria no mês** (barras horizontais ordenadas, maior no topo); **(2) fluxo de caixa no tempo** (receita/despesa/líquido — o mais estratégico para Casa/Empresa); **(3) tendência mês a mês**; **(4) receita vs. despesa**. Vaidade (bonito, pouco acionável): **Sankey, treemap, bolhas, pizza 3D**.

### Mobile

- **Barra horizontal** é a mais segura (rótulo à esquerda, valor à direita).
- **Linha** para tempo, 1–2 séries.
- **Rosca** preferível à pizza (furo central = número-resumo), **≤ 5 fatias** + "Outros".
- **Rotular direto no gráfico, não em legenda separada.** **Scroll vertical, nunca pan horizontal.** ([NN/g — Mobile UX / data viz])
- Cortar "chart junk" (grades, bordas, sombras).

### Quando o gráfico é PIOR que número ou lista

- Um valor-chave → **número grande** ("In My Pocket" do PocketGuard). ([The Penny Hoarder — PocketGuard](https://www.thepennyhoarder.com/budgeting/pocketguard-review/))
- Comparar 2 valores → **texto/delta** ("R$ 320, −12% vs. mês passado").
- Detalhe transacional → **lista**. Padrão forte: **resumo (rosca/barras) no topo + lista abaixo**.

### Exemplos reais

1. **Copilot** — fluxo de caixa quebrado em receita/despesa/líquido, comparáveis em vários períodos + tendência por categoria. Melhor exemplo de "útil + bonito". ([The Penny Hoarder — Copilot](https://www.thepennyhoarder.com/budgeting/budgeting-copilot-money-review/))
2. **Nubank "Consumo"** — rosca de resumo + barras por categoria + lista (resumo no topo, detalhe abaixo).
3. **Mobills** — evolução de despesas, comparação por categoria, fluxo de caixa mês a mês.

---

## 9. Microcopy e rotulagem (o caso "Definir teto")

### Regra de ouro: verbo + objeto, com o objeto nomeando o escopo concreto

NN/g: quando um comando se repete em contextos, use um **substantivo após o verbo** para desambiguar ("Delete Folder", não "Delete"). O problema "Definir teto" (teto de quê?) resolve-se assim: ([NN/g — UI Copy / Command Names](https://www.nngroup.com/articles/ui-copy/))

| Nível | Exemplo | Avaliação |
|---|---|---|
| Ruim | `Definir teto` | Verbo sem objeto |
| Bom | `Definir limite da categoria` | Tem objeto, mas genérico |
| **Melhor** | `Definir limite de Mercado` | Nome real da categoria; zero ambiguidade |

Aplicação: dentro da categoria Mercado → `Definir limite de Mercado` (ou `Definir limite` **se** o cabeçalho já disser "Mercado"; nunca "Definir teto" solto). Botão de abertura (lista) → `Definir limites por categoria`. Interpolação dinâmica → `Definir limite de {categoria}`. **Rótulo adaptativo em duas camadas**: botão curto + objeto no contexto imediato (card "Mercado — sem limite definido"). O par botão+contexto deve ser auto-explicativo isolado.

### Terminologia pt-BR (não são sinônimos)

- **Limite** — valor máximo por categoria no mês (Organizze, Nubank usam). **Palavra de ação recomendada** (mais clara que "teto", menos ambígua que "orçamento").
- **Orçamento** — conceito guarda-chuva (quanto se planeja gastar); nome de recurso (Mobills).
- **Teto** — jargão de explicação ("informe o valor máximo"); evitar como rótulo de botão isolado.
- **Meta** — alvo aspiracional (poupança/objetivos). Meta = quero chegar; limite = não passe daqui.
- **Previsto/planejado vs realizado** — par para colunas/gráficos, não para botões.

Escolha para o Duas Contas: **"limite"** para ação por categoria; **"orçamento"** para a seção guarda-chuva; **"meta"** só para poupança.

### DO / DON'T

- **DO** verbo + objeto concreto: `Definir limite de Mercado`, `Registrar pró-labore`, `Aplicar pró-labore na Casa`. 2–4 palavras; nome real da categoria/conta; confirmações que resumem consequência (`Excluir transação` / `Manter`, nunca `Sim`/`Não`); sentence case; erros acionáveis (`Não foi possível salvar o limite. Verifique sua conexão e tente de novo.`).
- **DON'T** verbo sem objeto (`Definir teto`, `Aplicar`, `Configurar`); genéricos vazios (`OK`, `Pronto`, `Salvar` solto); misturar "teto"/"limite"/"orçamento" como sinônimos na mesma tela; CAIXA ALTA; erros vagos (`Valor inválido`).

### Exemplos reais

1. **Organizze** — recurso "Limite de gastos"; botões "Adicionar/Definir limite de gastos" — o objeto está sempre no rótulo.
2. **Mobills** — recurso "Orçamentos"/"Planejamentos"; "teto de gastos" só como explicação, não como label.
3. **YNAB** — verbos de domínio específicos ("Assign money", "Ready to Assign", "Targets") viram vocabulário do produto. ([YNAB — Targets](https://support.ynab.com/en_us/getting-started-targets-in-ynab-r1FTiSaTbe))

---

## 10. Crítica + redesenho da "Visão Geral"

### O que está errado hoje

1. **Redundância "Gastos por semana" + quebra semana a semana.** Dois elementos respondem à mesma pergunta ocupando o espaço mais nobre da tela. Viola "dashboard é informação de relance, sem clutter" ([NN/g — Dashboards](https://www.nngroup.com/articles/dashboards-preattentive/)). O gráfico de barras semanal **já contém** a informação da quebra textual — a lista repetida é ruído.
2. **Sem hero number.** A tela não lidera com uma resposta única e acionável. Falta a pergunta central respondida de relance ("quanto posso gastar?").
3. **Chart-first em vez de answer-first.** Gráficos aparecem antes de números acionáveis; o usuário tem que interpretar em vez de ler.

### Redesenho proposto (Casa, read-only, de cima para baixo)

1. **Hero: safe-to-spend da Casa.** Número grande (R$ 1.234,56) + rótulo "Disponível para gastar este mês" + uma linha de contexto ("de R$ 3.000 · faltam 12 dias"). Logo abaixo, **uma barra linear** de consumo do mês com **pace line** ("ritmo: você já deveria ter gasto R$ X"). Substitui o gráfico "Gastos por semana" como elemento-chave.
2. **Card "Limites por categoria" (resumo, tocável).** As 3–4 categorias mais relevantes como mini-barras (restante + cor verde/amarelo/vermelho). Toque → tela de Tetos & categorias. **Corta** a quebra semana a semana.
3. **Card "Próximos vencimentos".** 3 próximas contas (nome · valor · "Vence em 3 dias" · chip de status) + "Ver todas".
4. **Card "Últimos lançamentos".** 3–5 itens; "Ver tudo" → Transações.
5. **(Opcional, mais abaixo) Um gráfico só:** barras horizontais de **gastos por categoria no mês** (maior no topo), não o semanal redundante.

**O que cortar:** a quebra semana a semana textual (redundante com qualquer gráfico temporal); qualquer segundo gráfico que responda à mesma pergunta; ações de escrita (vão para o FAB).

**Regra de separação:** se a Visão Geral for de família, hero = **renda familiar − gastos** com cards por empresa; se for por contexto, seletor Casa|Empresa troca o hero. Nunca somar saldos Casa+Empresa num único número.

---

## 11. Crítica + redesenho de "Tetos & categorias"

### O que está errado hoje

1. **"Definir teto" não diz o escopo.** Verbo sem objeto — o usuário não sabe se limita a categoria, o mês ou a conta. ([NN/g — UI Copy](https://www.nngroup.com/articles/ui-copy/))
2. **Modelo mental confuso.** "Teto" mistura-se com "orçamento", "meta" sem distinção clara.

### Redesenho proposto

- **Renomear o recurso** para **"Limites por categoria"** (seção) sob o guarda-chuva **"Orçamento"**.
- **Cada categoria é uma linha** com: ícone + nome + barra de progresso (restante em número grande, verde/amarelo/vermelho, pace line) + estado:
  - Com limite: `Mercado — R$ 420 de R$ 600 · restam R$ 180`.
  - Sem limite: `Transporte — sem limite definido` + botão `Definir limite` (o cabeçalho da linha já diz "Transporte", então o botão curto é suficiente). Em listas/CTAs soltos, usar `Definir limite de Transporte`.
- **Formulário de limite** em bottom sheet: campo de valor (teclado numérico) + texto explicativo curto ("Valor máximo que você planeja gastar em Transporte por mês"). Aqui "teto" pode aparecer como **explicação**, nunca como rótulo de botão.
- **Overspend**: barra cheia vermelha + "−R$ 50" + ícone de alerta; nunca verde.
- **Microcopy de ações**: `Definir limite de {categoria}`, `Editar limite`, `Remover limite`.

---

## 12. Arquitetura de informação proposta para a Casa

### Navegação (bottom nav, 4 abas + FAB)

```
┌─────────────────────────────────────────────┐
│  [ Casa | Empresa ]   seletor de contexto    │  ← topo, cor por contexto
│                                               │
│            (conteúdo da aba)                  │
│                                               │
├───────────────────────────────────────────── │
│  Início   Lançamentos   (+)   Contas   Mais   │  ← bottom nav + FAB center
└─────────────────────────────────────────────┘
```

- **Seletor Casa | Empresa** persistente no topo, com cor distinta por contexto (reforça a separação — core value). Com N empresas, vira seletor com rótulo + cor.
- **FAB "+"** center-dock, 56 dp → bottom sheet de novo lançamento; a conta já vem do contexto ativo.
- **4 abas** (≥44 px, rótulos curtos):

| Aba | Conteúdo |
|---|---|
| **Início** | Dashboard read-only: safe-to-spend (hero + pace), resumo de limites, próximos vencimentos, últimos lançamentos |
| **Lançamentos** | Lista de transações (filtro/busca), agrupada por data; drill-down e edição |
| **Contas** | Contas a pagar/receber e recorrentes: seções por status (vencidas/hoje/a vencer/pagas), marcar pago em 1 toque |
| **Mais** | Orçamento (→ Limites por categoria), metas/caixinhas, relatórios/gráficos, categorias, pró-labore, configurações |

- **Orçamento → Limites por categoria** fica em "Mais" (configuração deliberada), com resumo tocável no Início (progressive disclosure).
- **Gráficos/relatórios** em "Mais" ou numa seção própria — fora do fluxo de relance do Início.
- **Pró-labore** como fluxo dedicado (transferência Casa↔Empresa), com microcopy de cuidado reforçado.

### Por que essa IA

- Respeita "dashboard de relance" (Início enxuto, answer-first).
- Mantém a separação de contas sempre visível (seletor colorido no topo).
- Coloca edição/configuração atrás de intenção deliberada (FAB + "Mais"), não poluindo a leitura.
- 4 abas ficam dentro do consenso 3–5 e cabem em alvos ≥44 px.

---

## Fontes

**Nielsen Norman Group**
- Dashboards: Making Charts and Graphs Easier to Understand — https://www.nngroup.com/articles/dashboards-preattentive/
- Choosing Chart Types — https://www.nngroup.com/articles/choosing-chart-types/
- Vanity Metrics — https://www.nngroup.com/articles/vanity-metrics/
- Typography for Glanceable Reading — https://www.nngroup.com/articles/glanceable-fonts/
- Progressive disclosure (via UXPin) — https://www.uxpin.com/studio/blog/what-is-progressive-disclosure/
- Empty States — https://www.nngroup.com/articles/empty-state-interface-design/
- Mobile Navigation Patterns — https://www.nngroup.com/articles/mobile-navigation-patterns/
- Tabs, Used Right — https://www.nngroup.com/articles/tabs-used-right/
- Mobile Input Checklist — https://www.nngroup.com/articles/mobile-input-checklist/
- Indicators, Validations, Notifications — https://www.nngroup.com/articles/indicators-validations-notifications/
- UI Copy / Command Names — https://www.nngroup.com/articles/ui-copy/
- The 3 I's of Microcopy — https://www.nngroup.com/articles/3-is-of-microcopy/
- Color to Enhance Design — https://www.nngroup.com/articles/color-enhance-design/

**Safe-to-spend / dashboards / apps**
- Copilot Help — Dashboard Tab Overview — https://help.copilot.money/en/articles/6045480-dashboard-tab-overview
- Budgets Are Sexy — Simple Bank Review — https://budgetsaresexy.com/simple-bank-review/
- Monzo — How to budget with Monzo — https://monzo.com/blog/2018/08/21/budget-with-monzo
- Monzo Community — Daily left to spend — https://community.monzo.com/t/daily-left-to-spend/171076
- Money Minded Me — YNAB Age Your Money — https://www.moneymindedme.com/blog/ynab-age-your-money
- The College Investor — Monarch Review — https://thecollegeinvestor.com/35342/monarch-review/
- The Penny Hoarder — PocketGuard Review — https://www.thepennyhoarder.com/budgeting/pocketguard-review/
- The Penny Hoarder — Copilot Money Review — https://www.thepennyhoarder.com/budgeting/budgeting-copilot-money-review/
- Money with Katie — Copilot Review — https://moneywithkatie.com/copilot-review-a-budgeting-app-that-finally-gets-it-right/
- MacMagazine — nova home do Nubank — https://macmagazine.com.br/post/2021/07/20/app-do-nubank-agora-conta-com-tela-inicial-repaginada/

**Gauge vs. barra / progress**
- Stephanie Evergreen — The Gauge Diagram — https://stephanieevergreen.com/gauge-diagram/
- flylib — Ideal Library of Dashboard Display Media (Stephen Few) — https://flylib.com/books/en/2.412.1/an_ideal_library_of_dashboard_display_media.html
- Chartload — Gauge Chart Guide — https://chartload.com/blog/gauge-chart-guide/
- Domo — Progress Bars — https://www.domo.com/learn/charts/progress-bars

**Orçamento / overspend**
- EveryDollar — Spent vs Remaining — https://everydollar.help.ramseysolutions.com/hc/en-us/articles/360038327611-How-to-Change-Views-Between-Spent-and-Remaining
- EveryDollar — Planned/Spent/Remaining — https://everydollar.help.ramseysolutions.com/hc/en-us/articles/22368992992397-Differences-Between-Planned-Spent-and-Remaining
- Goodbudget — spent vs remaining — https://forums.goodbudget.com/t/how-to-view-envelopes-as-spent-vs-what-you-have-left/1794
- Monarch — Using Flex Budgeting — https://help.monarch.com/hc/en-us/articles/32125337244052-Using-Flex-Budgeting
- Finance PR #31 — never green when over budget — https://github.com/EgorChet/Finance/pull/31
- YNAB — Split Transactions — https://support.ynab.com/en_us/split-transactions-a-guide-SJLEKwY0q
- YNAB — Targets — https://support.ynab.com/en_us/getting-started-targets-in-ynab-r1FTiSaTbe

**Contas / recorrências / BR**
- Organizze — Contas a pagar e a receber — https://ajuda.organizze.com.br/hc/pt-br/articles/6106498502419-Web-Contas-a-pagar-e-a-receber
- Rocket Money — https://www.rocketmoney.com/
- Mobile Time — Nubank 3 abas — https://www.mobiletime.com.br/noticias/04/08/2022/nubank-atualiza-aplicativo-sintetiza-seus-servicos-e-produtos-em-tres-abas/
- Organizze — https://www.organizze.com.br/
- Mobills — https://www.mobills.com.br/

**Navegação / touch targets / microcopy BR**
- Apple HIG — Tab bars — https://developer.apple.com/design/human-interface-guidelines/tab-bars
- Material — FAB — https://m2.material.io/components/buttons-floating-action-button
- gov.br/ds — Microcopy — https://www.gov.br/ds/padroes/writing/microcopy

**Nota de transparência:** algumas páginas pt-BR (ajuda Organizze, gov.br/ds) e a página da Tableau sobre bullet graphs bloquearam fetch direto (403); os pontos foram ancorados em fontes equivalentes e os rótulos exatos confirmados por resultados de busca. Afirmações quantitativas não confirmadas em fonte primária (ex.: "−55% de carga cognitiva") foram deliberadamente omitidas.
