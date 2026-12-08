# Mapeamento completo — Organizze (app web)

> Engenharia reversa funcional da ferramenta, para servir de base à construção de uma ferramenta própria.
> Coletado em 01/12/2026 na conta em período de teste (Plano Manual, 7 dias). 97 prints em [`prints/`](prints/).

---

## 0. Visão geral do produto

**O que é:** gestor de finanças pessoais (PF, com plano PJ), focado em lançamentos manuais + conexão bancária via Open Finance (parceiro Belvo) nos planos pagos.

**Arquitetura percebida**
- Dois front-ends: `app.organizze.com.br` (núcleo: lançamentos, relatórios, configurações) e `app2.organizze.com.br` (conexão bancária, investimentos, planos). Mesmo menu lateral nos dois; a transição é transparente.
- URL padrão: `/{id_do_espaço}/...` → o sistema é **multi-espaço** (cada espaço = uma "conta Organizze" separada, criada do zero).
- Tem **API REST** (chave legada) e **servidor MCP** (`https://mcp.organizze.com.br/mcp`) para conectar Claude/ChatGPT/Manus via OAuth.

**Mapa de navegação (menu lateral)**

| Grupo | Item | Rota |
|---|---|---|
| Principal | Visão geral | `/a/inicio` |
| | Lançamentos | `/a/lancamentos` |
| | Agenda | `/agenda` |
| | Relatórios | `/relatorios/{modo-ia, categorias, entradas-e-saidas, contas, tags}` |
| | Limite de gastos | `/limite-de-gastos` |
| | Conexão bancária | `app2/conexoes-bancarias` |
| | Investimentos | `app2/investimentos` |
| Cadastros | Contas (badge com quantidade) | `/configuracoes/contas` |
| | Cartões | `/configuracoes/cartoes-de-credito` |
| | Categorias | `/a/configuracoes/categorias` |
| | Tags | `/a/configuracoes/tags` |
| Sistema | Assistente de IA | `/configuracoes/assistente-de-ia` |
| | Configurações | `/configuracoes/preferencias` (+ alertas, atividades, chaves de API, apps conectados) |
| | Fale conosco | (abre chat/suporte) |
| Rodapé | Card do usuário → Minha conta | `/configuracoes/minha-conta` |
| | Status do teste ("7 dias restantes") + barra de progresso | — |
| | Card promocional (Black Friday) minimizável | → `app2/planos` |

Menu recolhível (vira só ícones) — [95-menu-recolhido](prints/95-menu-recolhido.jpg).

---

## 1. Visão geral (dashboard)

![](prints/92-visao-geral-com-dados.jpg)

**Topo:** saudação ("Boa tarde, Nome") · período atual (1 Dez – 31 Dez) · toggle **Modo escuro** · botão **Personalizar dashboard** · botão **Compactar**.

**Banner promocional** dispensável (X).

**Barra de resumo:**
- Ícone de olho → **oculta todos os valores** (`R$ -----`) — [96](prints/96-ocultar-valores.jpg)
- Receita mensal / Despesa mensal (com ícones coloridos)
- Atalhos: **Despesa**, **Receita**, **Transferência**, **Importar extrato**, **+** (novo)

**Cards (widgets) — todos colapsáveis e reordenáveis por arrastar:**
1. **Minhas contas** — saldo geral + lista de contas com saldo; botões configurar e "Adicionar conta"
2. **Lista de cartões de crédito** — estado vazio com CTA "Adicionar cartão"
3. **Despesas a pagar** — "Próximos vencimentos (N)" com descrição, data, valor e botão de marcar pago — [93](prints/93-visao-geral-proximos-vencimentos.jpg)
4. **Receitas a receber**
5. **Maiores gastos** — lista por categoria (valor + %) + gráfico rosca + "Ver relatório completo"
6. **Limite de gastos – mês** — por categoria: %, limite, gasto mensal, disponível + "Ver análise completa"

**Personalizar dashboard** ([97](prints/97-personalizar-dashboard.jpg)): toggles para ligar/desligar cada card; posição por drag-and-drop.

**Modo escuro:** [94](prints/94-modo-escuro.jpg).

---

## 2. Lançamentos (coração do sistema)

![](prints/21-lista-com-parcela-e-previsto.jpg)

### 2.1 Lista
- **Cabeçalho:** botão "+ Lançamento" (menu: Nova Despesa `D`, Nova Receita `R`, Nova Transferência `T` — **atalhos de teclado funcionam**), navegador de mês `< Dezembro 2026 >`, **Selecionar** (modo lote), **Modo de visualização**, menu **⋮**.
- Clicar no nome do mês → **Hoje / Esta semana / Este mês / Escolher período** — [40](prints/40-seletor-periodo.jpg)
- **Filtros (barra):** Origem (contas/cartões) · Tipo · Categorias · Tags · busca por descrição (lupa). Com filtro ativo aparece "Limpar" e o rodapé vira "Total na categoria X" — [38](prints/38-filtro-categoria-aplicado.jpg)
  - Tipo: todos, receitas, receitas recebidas, receitas não recebidas, despesas, despesas pagas, despesas não pagas, transferências (pagas/não pagas), lançamentos fixos, lançamentos parcelados, lançamentos com marcadores — [36](prints/36-filtro-tipo.jpg), [37](prints/37-filtro-tipo-2.jpg)
- **Agrupamento por data** (datas futuras primeiro, "Hoje" destacado; ordem configurável).
- **Linha:** ícone colorido da categoria · descrição (+ "1/3" se parcelado) · conta (logo do banco) · valor (verde receita / preto despesa) · **polegar** de status (👍 verde = pago, 👎 cinza = pendente).
- **Rodapé:** `saldo` (realizado) e `previsto` (inclui pendentes) + botão "+".
- Linha recém-criada fica **destacada em amarelo** por alguns segundos — [13](prints/13-despesa-salva-destaque.jpg)

### 2.2 Interações na linha
| Ação | Resultado |
|---|---|
| Clicar no **polegar** | Alterna pago/não pago na hora; saldo recalcula — [22](prints/22-marcar-pago-um-clique.jpg) |
| Clicar na **descrição** | **Edição inline** do texto — [23](prints/23-edicao-inline-descricao.jpg) |
| Clicar em área vazia da linha | Abre **painel lateral (drawer) de detalhes** — [24](prints/24-painel-lateral-detalhes.jpg) |

### 2.3 Painel lateral de detalhes
- Tag do tipo (Despesa) · título · valor grande · pill de status ("Vence em 10/12")
- **Navegador de parcelas**: "Parcela 1 de 3" com setas, barra de progresso, "Total R$ 3.000 · Restante R$ 3.000" — [25](prints/25-painel-parcela-2-de-3.jpg)
- Linhas editáveis (cada uma abre um sub-painel): Categoria (com selo IA) · Conta · Data · Tags · Anexos (+ Adicionar anexo) · Observação — [26](prints/26-painel-editar-conta.jpg)
- Rodapé: **Marcar como paga** (CTA) · Recorrência (desabilitado em parcelado: "edite a série") · Duplicar · Excluir

### 2.4 Formulário "Novo lançamento" (modal)
![](prints/06-novo-lancamento-despesa.jpg)

- Abas: **Despesa / Receita / Transferência**
- Campos: Descrição · Valor (máscara: digita só números, preenche centavos) · Data (date picker com botão "Hoje") · toggle **Lançamento pago/recebido** · Conta/Cartão · Categoria (busca + **sugestão automática por IA** a partir da descrição: "Almoço restaurante" → *Bares e restaurantes*, marcada "Sugerida pela IA") — [11](prints/11-despesa-preenchida-ia-categoria.jpg), [12](prints/12-lista-categorias-sugerida-ia.jpg)
- 4 botões que expandem seções extras: **Repetir** · **Observação** · **Anexo** · **Tags** — [07](prints/07-novo-lancamento-tags-obs-repetir.jpg)
- **Repetir:**
  - *Lançamento fixo* → período: Anual, Semestral, Trimestral, Bimestral, Mensal, Quinzenal, Semanal, Diário — [10](prints/10-lancamento-fixo-periodos.jpg)
  - *Lançamento parcelado* → nº de parcelas (2…N) + período (Anos, Semestres, Trimestres, Bimestres, Meses, Quinzenas, Semanas, Dias) + resumo "Serão lançadas 3 parcelas de R$ 1.000" com seletor **Dividir o valor** (valor = total) / **Repetir o valor** (valor = cada parcela). Sobra de divisão vai para a 1ª parcela — [19](prints/19-parcelas-periodos.jpg), [20](prints/20-dividir-ou-repetir-valor.jpg)
- Rodapé: Cancelar (lixeira) · **Salvar** (✓ grande) · **Salvar e criar outra** (mantém tipo, data e conta; mostra toast "Lançamento adicionado com sucesso!") — [18](prints/18-toast-sucesso-form-mantido.jpg)

> ⚠️ Comportamento observado: ao usar "Salvar e criar outra", a **categoria** do lançamento anterior pode ficar preenchida.

### 2.5 Seleção em massa
- "Selecionar" adiciona checkboxes + "Selecionar todos (N visíveis)" — [27](prints/27-modo-selecao.jpg)
- **Barra flutuante escura**: "N selecionados" + soma (R$ 500) · Categoria · Tags · Descrição · Excluir · Mais — [28](prints/28-barra-acoes-em-lote.jpg)
- Mais: Remover indicador de Novo · Alterar data · Marcar como pago · Marcar como não pago · Aplicar/Remover marcador especial (só p/ conectados) — [29](prints/29-acoes-em-lote-mais.jpg)

### 2.6 Modo de visualização
- **Fluxo de caixa**: só dinheiro que entra/sai das contas; compras de cartão não aparecem, faturas sim; rodapé com saldo e previsão — [30](prints/30-modo-visualizacao-fluxo-caixa.jpg)
- **Todos os lançamentos**: cada compra, inclusive cartão; faturas ficam de fora (evita duplicar); rodapé com entradas e saídas — [31](prints/31-modo-visualizacao-todos.jpg)

### 2.7 Menu ⋮
Imprimir · **Importar arquivo** (escolhe conta → área de upload para extrato, planilha, CSV, TXT ou **print da fatura**) · Exportar para arquivo — [32](prints/32-menu-mais-opcoes.jpg), [33](prints/33-importacao-escolher-conta.jpg), [34](prints/34-importacao-upload.jpg)

---

## 3. Agenda

![](prints/44-agenda-compromisso-criado.jpg)

- Calendário mensal que mistura **compromissos pessoais** e **pendências financeiras**.
- **Adição rápida em linguagem natural**: "TESTE CLAUDE reunião com cliente amanhã às 15h" → preview ao vivo "Vai criar: [título] · quarta, 2 dez · 15:00" · Enter salva · "Ajustar detalhes" abre o form — [42](prints/42-agenda-adicao-rapida-nlp.jpg)
- **Novo compromisso** (drawer): O que é · Local (endereço ou link) · Data + atalhos (Hoje, Amanhã, Próx. segunda) · Hora · Repetir (Não repete, Toda semana, Todo mês, Todo ano) · Lembrar (Sem lembrete, 15 min, 1 h, 1 dia antes) — [43](prints/43-agenda-novo-compromisso.jpg)
- Chips/filtros com contador: Compromissos · Contas e faturas · Receitas previstas · Concluídos. Links "Como funciona" e "Imprimir".
- 3 cards de resumo: Hoje (compromissos e contas que vencem) · Ainda a pagar no mês · A receber no mês.
- Cores: azul = compromisso, laranja = conta a pagar, verde = receita.
- Clicar no item → popover com ações: compromisso (Concluir/Editar/Excluir); conta (valor, "Vence em 9 dias", **Marcar como paga**, Ver detalhes) — [45](prints/45-agenda-card-compromisso.jpg), [46](prints/46-agenda-card-conta-pagar.jpg)
- Tutorial de 4 telas (carrossel) — [47](prints/47-agenda-tutorial-1.jpg)–[50](prints/50-agenda-tutorial-4.png)

---

## 4. Relatórios

Abas: **Modo IA · Categorias · Entradas x Saídas · Contas · Tags**. Todos com navegação por mês, imprimir e PDF.

- **Categorias**: despesas e receitas separadas, lista com valor e %, gráfico rosca; alternância para gráfico de **evolução** (linhas) com granularidade diário/semanal/mensal e tabela dia × categoria; opção "Gastos de cartão com base na: data da parcela" — [51](prints/51-relatorio-categorias.jpg), [53](prints/53-relatorio-categorias-evolucao.jpg)
- **Filtros (modal)**: grid de categorias com ícones (selecionar todas), contas e cartões, status (Pagos/Não pagos), "Aplicar seleção" — [52](prints/52-relatorio-filtros.jpg)
- **Entradas x Saídas**: diário/semanal/mensal/acumulado · checkbox "Considerar movimentações não pagas" · gráfico de barras + área de saldo · tabela Entradas/Saídas/Resultado/Saldo por período — [54](prints/54-relatorio-entradas-saidas.jpg)
- **Contas**: escolher uma conta → entradas, saídas e evolução do saldo — [55](prints/55-relatorio-contas.jpg)
- **Tags**: análogo, por tag — [56](prints/56-relatorio-tags.jpg)
- **Modo IA**: "Pergunte o que quiser sobre o seu dinheiro" + perguntas sugeridas (onde gasto mais, quanto das faturas está comprometido com parcelas, limites, tarifas). No plano gratuito mostra **esqueleto borrado da resposta + paywall** ("500 créditos grátis ao assinar") — [57](prints/57-relatorio-modo-ia.jpg), [58](prints/58-modo-ia-paywall.jpg)

---

## 5. Limite de gastos (orçamento por categoria)

- Estado vazio com CTA "Definir limite de gastos" — [59](prints/59-limite-vazio.jpg)
- Barra geral "despesas X de Y" com marcador **Hoje** (linha vertical do dia do mês).
- Uma barra por categoria de despesa; botão **+** abre popover com valor + Ok — [61](prints/61-limite-definir-valor.jpg)
- Toggle "mostrar/esconder previsão no gráfico" — [62](prints/62-limite-com-previsao.jpg)
- Alertas quando se aproxima do limite (configuráveis em Alertas).

> ⚠️ Bug observado: na tela de Limite o gasto da categoria ficou 0,00 logo após criar o limite, enquanto o card do dashboard já mostrava corretamente R$ 45,90 (23%).

---

## 6. Conexão bancária e Investimentos (pagos)

- Landing interna de venda: "Conectar seu primeiro banco", selo "Regulamentado por Open Finance", bancos suportados (Nubank, Itaú, Bradesco, Caixa, BB, Santander, Sicredi, Mercado Pago, XP, Sicoob, BTG, PicPay), passo a passo em 4 etapas, card de plano e FAQ — [65](prints/65-conexao-bancaria.jpg)
- Atualização automática a cada 6 h (1/dia no plano + extras manuais).
- Regra de negócio: **conta conectada não aceita lançamento manual**.
- Popup promocional ao entrar + carrossel de onboarding de Investimentos — [63](prints/63-conexao-popup-promo.jpg), [64](prints/64-conexao-onboarding-investimentos.jpg)
- Investimentos: estado vazio "assim que o banco enviar as posições via Open Finance" — [66](prints/66-investimentos-vazio.jpg)

---

## 7. Cadastros

### Contas
- Lista com logo + tipo ("Conta manual") + botão "Nova conta" — [67](prints/67-contas-lista.jpg)
- Nova conta: escolher **conectada** (Open Finance) ou **manual** — [68](prints/68-contas-tipo.jpg)
- Form manual: ícone · Nome* · Saldo inicial (botão ± para negativo) · toggle "Não somar no Saldo Geral" — [69](prints/69-conta-manual-form.jpg)
- Seletor de ícone: aba **Instituições financeiras** (logos com busca) e **Ícones personalizados** (Banco/Carteira/Cofrinho + paleta de cores) — [70](prints/70-icone-instituicoes.jpg), [71](prints/71-icone-personalizado.jpg)
- Detalhe da conta: saldo atual, **Ajustar saldo** (gera ajuste), Editar, **Arquivar**, atalhos Ver lançamentos / Relatórios / Importação e conciliação — [72](prints/72-conta-detalhe.jpg), [73](prints/73-ajustar-saldo.jpg)

### Cartões de crédito
- Mesmo padrão (conectado/manual). Form manual: ícone · Nome* · Limite · **Fecha dia** · **Vence dia** · Conta de pagamento padrão — [76](prints/76-cartao-manual-form.jpg)

### Categorias
- Abas Despesas/Receitas; cada linha: ícone colorido, nome, **arquivar**, **+ sub-categoria** — [77](prints/77-categorias.jpg)
- Criar: nome + grade de ícones + paleta de cores; aba Subcategoria (categoria pai + nome) — [78](prints/78-nova-categoria.jpg), [79](prints/79-nova-subcategoria.jpg)
- **Padrão de despesa (21):** Alimentação, Assinaturas e serviços, Bares e restaurantes, Casa, Compras, Cuidados pessoais, Dívidas e empréstimos, Educação, Família e filhos, Impostos e Taxas, Investimentos, Lazer e hobbies, Mercado, Outros, Pets, Presentes e doações, Roupas, Saúde, Trabalho, Transporte, Viagem.
- **Padrão de receita (4):** Empréstimos, Investimentos, Outras receitas, Salário.

### Tags
- Lista simples + "Nova tag"; estado vazio explicativo — [80](prints/80-tags-vazio.jpg)

---

## 8. Assistente de IA (pago)
Página vitrine com bento grid de recursos — [81](prints/81-assistente-ia-topo.jpg), [82](prints/82-assistente-ia-recursos.jpg), [83](prints/83-assistente-ia-seguranca.jpg):
- **Fale, ele lança** (voz/texto livre: "paguei 89 de luz hoje" → lançamento)
- **Foto vira lançamento** (recibos, cupons, PDFs)
- **Identificar duplicados** (mesmo valor, mesmo dia)
- **Explica seus números** (insights tipo "Restaurantes subiu 15%")
- **De olho na fatura** (detecta cobrança nova)
- **Atualize em lote** (marcar pagas, padronizar descrições, aplicar tags)
- **Identificar recorrências** (assinaturas)
- Argumento de privacidade: "Mais seguro que ChatGPT/Claude" (anônimo para a IA, sem treinamento, sem compartilhamento).

---

## 9. Configurações

Abas: **Preferências · Alertas · Atividades · Chaves de API · Apps conectados**

- **Preferências**: ordenação dos lançamentos (crescente/decrescente) · período de navegação padrão (diário/semanal/mensal) · saldo diário na lista (sim/não) · **Começar do zero** (apaga transações, mantém cadastros) · Excluir conta — [84](prints/84-config-preferencias.jpg)
- **Alertas**: notificações desktop (push do navegador) · e-mail em dias da semana escolhidos · celular (no app) — [85](prints/85-config-alertas.jpg)
- **Atividades (audit log, 90 dias)**: filtros por conta/categoria; cada evento "Fulano criou/atualizou X hh:mm"; expandir mostra **diff ANTES × DEPOIS** dos campos — [86](prints/86-config-atividades.jpg), [87](prints/87-atividades-diff.jpg)
- **Chaves de API**: tabela nome, chave mascarada, permissão (leitura e escrita), última utilização, criada em, status, ações (Regenerar/Revogar) + "Nova chave" — [88](prints/88-config-chaves-api.jpg)
- **Apps conectados**: conector MCP remoto para Claude/ChatGPT/Manus via OAuth (somente leitura por padrão; escrita opcional) — [89](prints/89-config-apps-conectados-mcp.jpg)

**Minha conta**: avatar, nome, e-mail, Editar perfil, Alterar senha, Sair, plano atual, **Meus espaços** (+ Adicionar novo espaço) — [90](prints/90-minha-conta.jpg)

---

## 10. Monetização

| Plano | Preço anual (BF) | Diferencial |
|---|---|---|
| Manual | R$ 20,99/mês (de 29,90) | Contas/cartões à mão, limites e alertas, relatórios do mês |
| **Conectado** (recomendado) | R$ 27,91/mês (de 39,90) | Até 3 bancos, 1 atualização auto/dia + 2 extras |
| Plus | R$ 49,99/mês (de 69,90) | 10 bancos, PF + PJ, 4 extras/dia |

Toggle Anual/Mensal; CTA fixo "Continuar com Conectado · 12x". Gatilhos de upsell espalhados: card no menu, banner no dashboard, popup em Conexão bancária, paywall no Modo IA, contador de dias de teste — [91](prints/91-planos.jpg).

---

## 11. Modelo de dados inferido

```
Usuario ─┬─< Espaco (workspace) ─┬─< Conta (manual|conectada; saldo_inicial; somar_no_saldo_geral; icone; arquivada)
         │                       ├─< Cartao (limite; dia_fechamento; dia_vencimento; conta_pagamento_padrao)
         │                       ├─< Categoria (tipo: despesa|receita; icone; cor; arquivada) ─< Subcategoria
         │                       ├─< Tag
         │                       ├─< Lancamento
         │                       │     tipo: despesa|receita|transferencia
         │                       │     descricao, valor, data, pago(bool)
         │                       │     conta_id | cartao_id, categoria_id, tags[], observacao, anexos[]
         │                       │     serie_id + recorrencia: fixo(periodicidade) | parcelado(n, periodicidade, modo: dividir|repetir)
         │                       │     parcela_atual / total_parcelas
         │                       │     origem: manual|importado|conexao ; flag "novo"; marcador_especial
         │                       ├─< LimiteGasto (categoria_id, mes, valor)
         │                       ├─< Compromisso (titulo, local, data, hora, repeticao, lembrete, concluido)
         │                       ├─< Atividade (ator, acao, entidade, antes{}, depois{}, timestamp)
         │                       └─< ChaveAPI / AppConectado (OAuth)
         └── Preferencias (ordenacao, periodo_padrao, saldo_diario, alertas)
```

Regras-chave: **saldo** = saldo inicial + lançamentos pagos · **previsto** = saldo + pendentes do período · fatura de cartão agrega compras do ciclo (fechamento → vencimento) e é paga pela conta padrão · editar recorrência só pela série.

---

## 12. Padrões de UX que valem copiar

1. **Atalhos de teclado** (D/R/T) e "Salvar e criar outra" → lançar em sequência muito rápido.
2. **Categoria sugerida por IA** a partir da descrição.
3. **Marcar pago com 1 clique** (polegar) e saldo recalculado ao vivo.
4. **Edição inline** + **drawer lateral** em vez de navegar para outra página.
5. **Navegador de parcelas** dentro do detalhe.
6. **Dividir × Repetir valor** no parcelamento (resolve confusão comum).
7. **Ações em lote** com barra flutuante mostrando a soma selecionada.
8. **Saldo × Previsto** sempre visíveis no rodapé.
9. **Agenda com linguagem natural** e preview ao vivo do que será criado.
10. **Audit log com diff** antes/depois.
11. **Dashboard modular** (liga/desliga, arrasta, colapsa) e **ocultar valores**.
12. **Estados vazios** sempre com explicação + CTA.
13. Modo escuro, menu recolhível, destaque amarelo no item recém-criado, toasts.

## 13. Pontos fracos / oportunidades

- Excesso de upsell (4+ pontos de venda na mesma sessão) — oportunidade de experiência mais limpa.
- Categoria herdada indevidamente no "Salvar e criar outra".
- Tela de Limite não atualizou o gasto imediatamente (dashboard sim).
- Rota `/configuracoes/assistente-de-ia` acessada direto redirecionou para Investimentos (só funcionou pelo menu).
- Conexão bancária só na web; conta conectada não aceita lançamento manual.
- Módulo PJ é apenas "Plus" — não há visão de empresa dedicada (fluxo de caixa PJ, centro de custo, DRE) → **grande diferencial possível**, especialmente para escritórios/profissionais liberais.

## 14. Sugestão de MVP para a sua ferramenta

**Fase 1 (núcleo):** auth + espaços · contas · categorias/subcategorias padrão · lançamentos (despesa, receita, transferência, pago/pendente, fixo, parcelado) · lista mensal com filtros, saldo e previsto · dashboard com 4 cards.
**Fase 2:** cartões com fatura · limites por categoria · relatórios (categorias, entradas×saídas) · importação CSV/OFX · tags · anexos.
**Fase 3:** agenda · alertas · audit log · IA (categoria automática, lançamento por texto/voz/foto, perguntas) · API/MCP · Open Finance.

---

## Anexo — dados de teste criados na conta

| O quê | Onde | Detalhe |
|---|---|---|
| TESTE CLAUDE - Almoço restaurante | Lançamentos | Despesa R$ 45,90 · 01/12/2026 · Bares e restaurantes · paga |
| TESTE CLAUDE - Honorários cliente | Lançamentos | Receita R$ 1.500,00 · 10/12/2026 · Outras receitas · marcada como recebida |
| TESTE CLAUDE - Notebook parcelado | Lançamentos | Despesa R$ 3.000 em 3x de R$ 1.000 (10/12, 10/01, 10/02) · Compras · pendente |
| TESTE CLAUDE reunião com cliente | Agenda | 02/12/2026 15:00 · lembrete 1 h antes |
| Limite Bares e restaurantes | Limite de gastos | R$ 200,00 (dez/2026) |

Também liguei e desliguei o modo escuro, recolhi e expandi o menu e alternei o "mostrar previsão" do limite (ficou ligado). O modo de visualização da lista pode ter passado para "Todos os lançamentos" ao fechar o modal. Nenhuma conta, cartão, categoria ou tag foi criada.
