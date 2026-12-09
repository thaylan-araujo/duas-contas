# Roadmap: Duas Contas

**Project:** Duas Contas
**Core Value:** A Casa e cada empresa nunca se misturam (nem as empresas entre si) — dinheiro só chega na família como pró-labore de cada empresa, registrado como transferência explícita. (Evoluiu de 1 empresa para N empresas em 25/11/2026 — ver docs/superpowers/specs/2026-11-25-multi-empresa-renda-familiar-design.md.)
**Created:** 28/10/2026
**Mode:** mvp

---

## Phases

- [ ] **Phase 1: Foundation** - Infraestrutura, autenticação e utilitários críticos antes de qualquer feature
- [x] **Phase 2: Core CRUD** - Lançamentos, pró-labore e dashboard da Casa (completed 2026-11-24)
- [x] **Phase 3: Planning** - Orçamento mensal, cartões semanais, contas fixas e metas (completed 2026-11-25)
- [x] **Phase 3.5: Casa — Acompanhamento (rework)** - substitui o planejamento semanal manual por barra "dinheiro do mês" + tetos por categoria + gasto semanal automático; remove PlanItem/WeeklySpend (ver docs/superpowers/specs/2026-11-25-casa-acompanhamento-design.md)
- [x] **Phase 4: Empresas (multi) e Renda Familiar** - Casa + N empresas independentes (P&L por empresa), pró-labore de cada → renda familiar, consolidado + projeção, dívidas e DAS por empresa (ver docs/superpowers/specs/2026-11-25-multi-empresa-renda-familiar-design.md)
- [ ] **Phase 5: Calendário e Alertas** - Calendário de vencimentos com notificações push
- [ ] **Phase 6: Relatório Mensal** - Relatório completo e exportação em PDF
- [ ] **Phase 7: Importação CSV/OFX** - Upload de extrato com categorização automática
- [ ] **Phase 8: PWA Polish** - Mobile refinado, lançamento rápido e instalação PWA
- [ ] **Phase 9: Assistente de WhatsApp (IA)** — **PRIORIDADE ATUAL** — lançar e consultar pelo WhatsApp via Evolution API + IA (ver docs/superpowers/specs/2026-11-26-whatsapp-assistant-design.md)
- [ ] **Phase 10: Pago e A Pagar (status de pagamento)** — construído 27/11/2026 (aguardando teste real) — status por lançamento `pago`/`em aberto` + vencimento; contas fixas entram em aberto todo mês; hero "posso gastar ainda" conta as fixas (ver docs/superpowers/specs/2026-11-27-casa-pago-a-pagar-design.md)
- [ ] **Phase 11: Reorganização da Casa (IA)** — Visão Geral só-leitura; editar tudo em Lançamentos (abas: Lançamentos · Contas fixas · Tetos); Metas vira item próprio; "Planejamento" sai do menu. Sem migração (ver docs/superpowers/specs/2026-11-27-casa-reorganizacao-ia-design.md)
- [ ] **Phase 12: Casa em 3 blocos (Contas/Variável/Metas)** — separa obrigações (sem limite) de gasto variável (com limite) de metas; `Category.tipo` CONTA/VARIAVEL; limite só no Variável; Visão Geral limpa (remove "gastos por semana" duplicado). Migração aditiva de 1 campo (ver docs/superpowers/specs/2026-11-30-casa-3-blocos-design.md)
- [ ] **Phase 13: Parcelamentos (conta fixa com fim)** — compra parcelada (N×) vira conta a pagar mensal rotulada "N/total", entra no "posso gastar", marca pago mês a mês e para na última; progresso "faltam X · termina em". Estende FixedAccount (migração aditiva) (ver docs/superpowers/specs/2026-11-30-parcelamentos-design.md)
- [x] **Phase 14: Categoria na conta fixa + "parcela X de N"** — conta fixa ganha categoria própria (ex.: "Despesas mãe") e o bloco Contas passa a listar toda despesa tipo CONTA; no cadastro de parcelamento pede "parcela atual" em vez de "mês da 1ª". Migração aditiva de 1 campo (FixedAccount.categoryId) (completed 2026-12-01)

---

## Milestone v2.0 — Cara nova + usabilidade

> Fases 15+ do milestone v2.0 (Organizze como referência, não cópia). Ordem obrigatória por trilha: **A Visual (VIS) → B Usabilidade Casa (USO) → C Empresa (NEG) → D Transversais (GER)**. Cores e fontes NÃO mudam; diferenciais (Casa/Empresa, pró-labore atômico, DAS, consolidado, Contas/Variável/Metas, "posso gastar") permanecem intactos. Base: `docs/research/2026-12-01-organizze-mapeamento/ANALISE-LACUNAS-E-REPLANEJAMENTO.md` + `GUIA-VISUAL-UI.md`.

### Trilha A — Linguagem visual (forma, não cor)

- [ ] **Phase 15: Tokens de forma + layout flutuante** — cantos novos (cartão 24 / menu 28 / item 14 / botões-campos 12 / pílula), espaçamento generoso, menu lateral em cartão flutuante, barra superior em cartão, cartões sem sombra. Zero risco de dados — entrega a "cara nova" cedo.
- [x] **Phase 16: Componentes + microinterações** — lista em cartão único com rodapé Saldo×Previsto e ícone redondo de categoria, modais com segmented control, botões/campos/chips/selos no novo padrão (≥44px); destaque do item novo, transições de hover/foco, tooltips em botões só-ícone. (completed 2026-12-02)

### Trilha B — Usabilidade de lançar e gerenciar (Casa)

- [x] **Phase 17: Filtros, busca e rodapé Saldo×Previsto** — filtrar a lista por tipo/categoria/status + busca por texto com total filtrado e limpar; rodapé saldo (realizado) × previsto (inclui em aberto) e agrupamento por data com "Hoje" destacado. (completed 2026-12-07)
- [ ] **Phase 18: Lançamento rápido** — FAB, foco no valor, só valor+categoria obrigatórios, defaults (data=hoje, última conta/contexto, categoria provável por histórico do estabelecimento), "salvar e criar outra" e atalhos de teclado no desktop.
- [ ] **Phase 19: Seleção em massa + drawer de detalhes** — selecionar vários lançamentos e agir em lote (marcar pago, recategorizar, excluir) por barra flutuante com a soma selecionada; painel lateral (drawer) de detalhes com navegador de parcelas.

### Trilha C — Empresa (Simples Nacional) — ❌ REMOVIDA (01/12/2026)

> **Descontinuada.** O Duas Contas passou a ser uma ferramenta **só de controle pessoal** (só a Casa). A Empresa foi retirada da interface (passo imediato — quick task) e será removida de código/dados depois, com backup. As fases 20–21 e os requisitos NEG-01/02/03 saem de escopo.

- [~] ~~**Phase 20: Contas a pagar/receber da Empresa**~~ — REMOVIDA (Empresa descontinuada).
- [~] ~~**Phase 21: DAS real + margem por canal**~~ — REMOVIDA (Empresa descontinuada).

### Trilha D — Transversais e módulos novos

- [ ] **Phase 22: Toasts, ocultar valores e tooltips** — toasts de sucesso no canto, botão olho para ocultar todos os valores e tooltips nos botões só-ícone.
- [ ] **Phase 23: Modo escuro** — alternar o app inteiro para tema escuro mantendo a semântica das cores de contexto (Casa/Empresa).
- [ ] **Phase 24: Relatórios dedicados da Casa** — relatórios de gastos por categoria e entradas × saídas por período.
- [ ] **Phase 25: Agenda/calendário de vencimentos** — agenda de contas a pagar e receitas previstas com marcar pago no próprio item.
- [ ] **Phase 26: Import CSV/OFX + tags/subcategorias + audit log** — importar extratos CSV/OFX, usar tags/subcategorias nos lançamentos e consultar um registro de atividades (audit log) com o que mudou.

---

## Milestone v3.0 — Fidelidade visual (Organizze)

> **Fidelidade, não inspiração.** O objetivo é deixar o Duas Contas **visualmente IGUAL ao Organizze** — mesmo layout, densidade, composição, espaçamento e componentes — mudando SÓ: cores (azul + branco do Duas Contas, nunca o verde), fontes (Manrope/IBM Plex Mono) e nome/logo ("Duas Contas", nunca o do Organizze). Referência direta: os 97 prints em `docs/research/2026-12-01-organizze-mapeamento/prints/` + `GUIA-VISUAL-UI.md`. App **Casa-only**. Onde a estrutura difere (abas Casa, Metas), aplica-se o MESMO padrão visual adaptado. Telas que o Organizze tem e nós não (Contas, Cartões, Tags, Conexão bancária, Investimentos, IA) **NÃO são replicadas**. Ordem obrigatória: Shell → Lançamentos → Visão Geral → Componentes → Demais telas. Sem mudar cálculos/dados/schema — é 100% visual/layout. Base: `docs/research/2026-12-01-organizze-mapeamento/MAPEAMENTO-ORGANIZZE.md` + `GUIA-VISUAL-UI.md`.

- [x] **Phase 27: Shell fiel (menu lateral + barra superior)** — menu lateral flutuante no padrão Organizze (grupos rotulados, cartão do usuário no rodapé, ícones alinhados, recolhível só-ícones) + barra superior em cartão (saudação/período/ações), em azul/branco. Prints 01/92/95. (completed 2026-12-08)
- [x] **Phase 28: Lançamentos fiel** — controles do topo em 1 linha, filtros em chip bar único, lista limpa SEM cabeçalho de colunas, linhas leves (ícone redondo + status discreto), SEM pílula "Casa", rodapé saldo/previsto. Prints 04/21/38. (completed 2026-12-08)
- [x] **Phase 29: Visão Geral fiel** — barra de resumo (receita/despesa + ocultar valores + Novo), cards em 2 colunas (masonry) colapsáveis, "maiores gastos" com rosca + lista %, despesas a pagar com prévia + "ver todas" em modal, muito respiro; conteúdo da Casa. Prints 92/93. (completed 2026-12-08)
- [x] **Phase 30: Componentes fiéis** — modal de lançamento (segmented control + ação circular), drawer de detalhes e barra de ações em lote no padrão Organizze. Prints 06/24/28. (completed 2026-12-08)
- [x] **Phase 31: Demais telas fiéis** — **Metas** e **Limites** no padrão visual fiel (prints 60/61/62). Contas fixas já feita na Fase 32. Calendário e Relatório são telas VAZIAS (stubs) → adiadas como features novas (mantidas com "em breve" no menu), fora do escopo visual da v3.0. (completed 2026-12-08)
- [x] **Phase 32: Contas fixas fiel** — aba Contas fixas vira só cadastro (listas limpas de contas fixas + gastos do ano, nota/status discretos); contas do mês ficam só na Visão Geral (leitura) e Lançamentos. Spun out da Phase 31 (VISFID-05 parcial). (completed 2026-12-08)
- [x] **Phase 33: Relatório mensal** — tela `/relatorio` (feature nova, Casa-only) com 4 blocos: Resumo do mês, Entradas × Saídas, Gastos por categoria (rosca + lista %) e Evolução dos últimos ~6 meses (receita vs despesa). Reusa getTotalEntradas/getTotalSpent/getCategorySpending/MaioresGastosCard/MonthSelector; única consulta nova = getEvolucaoMensal. (completed 2026-12-08)
- [x] **Phase 34: Tags** — etiquetas livres nos lançamentos (modelo Tag + M2M; migração aditiva), atribuir no modal (criar na hora), chips no drawer e na linha, filtro por tag na barra (rodapé vira total por tag) e "Gerenciar tags" no ⋮. Casa-only. (completed 2026-12-08)
- [x] **Phase 35: UX do lançamento** — toasts de sucesso (sonner), "Salvar e criar outra" (mantém o modal, preserva tipo+data) e atalhos de teclado (D=despesa, R=receita) em Lançamentos. Casa-only. (completed 2026-12-08)
- [x] **Phase 36: Metas & Reserva** — aportes/retiradas nas metas (GoalMovement + savedCents atômico, escopo userId, retirada ≤ saldo), card "Reserva total" (Σ guardado/Σ metas/barra/%), GoalCard repaginado (emoji + barra + % + selo + botões Aportar/Retirar), MovimentoMetaDialog, histórico de movimentos e campo emoji no GoalSheet. Schema/migração já aplicados (a6ad730) — só app. Casa-only. (completed 2026-12-09)

---

## Phase Details

### Phase 1: Foundation

**Goal**: Deploy funcionando na Vercel com autenticação, schema Prisma correto e utilitários que previnem os três bugs críticos de infraestrutura (pooler, float money, timezone)
**Mode:** mvp
**Depends on**: Nothing (first phase)
**Requirements**: AUTH-01, AUTH-02
**Success Criteria** (what must be TRUE):

  1. Usuário pode fazer login com email e senha e a sessão persiste ao recarregar o navegador
  2. A aplicação está acessível pela URL da Vercel sem erros 500 aleatórios
  3. Todos os valores monetários são armazenados como inteiros em centavos no banco (nunca Float)
  4. Datas são armazenadas como DATE no Postgres e exibidas em dd/mm/aaaa sem deslocamento de fuso horário
  5. `formatBRL()` e `formatDate()` existem como utilitários únicos e são usados em toda exibição de valores

**Plans**: 1/2 plans executed
Plans:

- [x] 01-01-PLAN.md — Scaffold + infraestrutura + schema Prisma + seed de categorias
- [ ] 01-02-PLAN.md — Login, middleware, shell de navegação e deploy na Vercel

**UI hint**: yes

### Phase 2: Core CRUD

**Goal**: Usuário pode registrar, editar, excluir e consultar todos os lançamentos financeiros de Casa e Empresa, incluindo transferências de pró-labore, e ver o resumo mensal no dashboard da Casa
**Mode:** mvp
**Depends on**: Phase 1
**Requirements**: LANC-01, LANC-02, LANC-03, LANC-04, LANC-05, LANC-06, DASH-01, DASH-02
**Success Criteria** (what must be TRUE):

  1. Usuário pode criar um lançamento com data, descrição, valor, tipo, categoria e conta (Casa ou Empresa) e vê-lo na lista filtrada por conta e mês
  2. Usuário pode editar qualquer campo de um lançamento existente e a alteração é refletida imediatamente
  3. Usuário pode excluir um lançamento e ele desaparece da lista
  4. Usuário pode registrar uma transferência de pró-labore: uma única operação cria saída na Empresa e entrada na Casa atomicamente
  5. Usuário vê o dashboard da Casa com teto do mês, total planejado, folga e gasto até hoje, além de barras por categoria e gráfico semanal

**Plans**: 4/4 plans complete
Plans:
**Wave 1**

- [x] 02-01-PLAN.md — Schema migration (pairId, MonthlyBudget, isDefault) + package installs

**Wave 2** *(blocked on Wave 1 completion)*

- [x] 02-02-PLAN.md — Transaction CRUD slice (list, Sheet form, delete Dialog, filters)
- [x] 02-04-PLAN.md — Casa dashboard (4 cards, inline ceiling editor, spending bars, Recharts weekly chart)

**Wave 3** *(blocked on Wave 2 completion)*

- [x] 02-03-PLAN.md — Pró-labore atomic pair + category management (create inline, Gerenciar Sheet)

**UI hint**: yes

### Phase 3: Planning

**Goal**: Usuário pode planejar o mês por categorias e acompanhar os gastos semana a semana, com contas fixas que entram automaticamente e metas de poupança com progresso visível
**Mode:** mvp
**Depends on**: Phase 2
**Requirements**: PLAN-01, PLAN-02, PLAN-03, PLAN-04, PLAN-05, PLAN-06, FIXA-01, FIXA-02, META-01, META-02
**Success Criteria** (what must be TRUE):

  1. Usuário pode definir o teto do mês e criar itens no plano com nome, grupo, valor e repetições; o sistema calcula total e percentual do teto
  2. Usuário vê 4 cartões semanais (sem 1–7, 8–14, 15–21, 22–fim) com o planejado, campo "Gastei R$" e restante por semana
  3. Contas fixas cadastradas aparecem automaticamente no grupo "Contas fixas" do plano do mês sem redigitar
  4. Usuário pode copiar o plano do mês anterior com um único botão
  5. Usuário vê metas de poupança (incluindo as pré-cadastradas "Reserva de emergência" e "Caixinha do carro") com barra de progresso e quanto guardar por mês

**Plans**: 4 plans
Plans:
**Wave 1**

- [x] 03-01-PLAN.md — Fundação: 5 modelos Prisma + Vitest + extração de src/lib/weeks.ts (testes de faixa de semana) + shadcn Checkbox/Switch/Progress/Table

**Wave 2** *(blocked on Wave 1 completion)*

- [x] 03-02-PLAN.md — Planejamento (core): tabela de itens + Resumo (teto/Planejado/Folga + barra segmentada) + pré-preenchimento do 1º mês + Copiar plano do mês anterior
- [x] 03-04-PLAN.md — Contas fixas, gastos do ano ÷12 e metas (3 cards, CRUD, seed de 2 metas, barra de progresso)

**Wave 3** *(blocked on Wave 2 completion)*

- [x] 03-03-PLAN.md — Cartões semanais com "Gastei R$" automático + override, contas fixas derivadas no plano e integração do dashboard (Planejado/Folga)

**UI hint**: yes

### Phase 3.5: Casa — Acompanhamento (rework)

**Goal**: As a pessoa que lança as despesas da Casa no dia a dia, I want to ver o dinheiro do mês diminuir, o gasto por categoria contra um teto de referência e o gasto semanal somado sozinho, so that eu acompanhe a Casa sem manter um plano manual.
**Mode:** mvp
**Depends on**: Phase 3
**Design**: `docs/superpowers/specs/2026-11-25-casa-acompanhamento-design.md` (fonte autoritativa)
**Requirements**: CASA-R-01, CASA-R-02, CASA-R-03, CASA-R-04, CASA-R-05 (descritivos desta rodada de rework)
**Success Criteria** (what must be TRUE):

  1. Usuário vê a barra "Dinheiro do mês" (MonthlyBudget.ceilingCents, editável inline) e o restante = dinheiro do mês − despesas da Casa no mês
  2. Categorias variáveis da Casa com teto definido mostram "gastei X de Y" como referência (nunca bloqueia); sem teto mostram só o gasto
  3. Gasto semanal (1–7/8–14/15–21/22–fim) por categoria é calculado automaticamente dos lançamentos, sem digitação
  4. PlanItem e WeeklySpend e os componentes do planejamento semanal manual foram removidos
  5. Dashboard da Casa mostra "Dinheiro do mês" / "Restante do mês" / "Gasto até hoje" e mantém o gráfico de gastos reais por semana

**Plans**: 3 plans
Plans:
**Wave 0**

- [x] 03b-01-PLAN.md — Backup (checkpoint bloqueante) + migração destrutiva: remove PlanItem/WeeklySpend, cria CategoryBudget

**Wave 1** *(blocked on Wave 0 completion)*

- [x] 03b-02-PLAN.md — Núcleo do acompanhamento: funções puras testadas + service/loader/actions/schema + tela /planejamento (barra do mês, tetos por categoria, semanal automático) + remoção dos componentes do plano manual

**Wave 2** *(blocked on Wave 1 completion)*

- [x] 03b-03-PLAN.md — Dashboard da Casa (Dinheiro do mês / Restante do mês / Gasto até hoje) + verificação ponta a ponta

**UI hint**: yes

### Phase 4: Empresas (multi) e Renda Familiar

**Goal**: Usuário gerencia **N empresas independentes** (hoje Elite Juris, Achadinhos, Infoproduto), cada uma com P&L próprio (receitas − custos categorizados = lucro); o pró-labore de cada empresa alimenta a **renda familiar**; e o usuário vê o **consolidado das empresas** e uma **projeção** de quanto vai sobrar, além das dívidas e DAS **por empresa**.
**Mode:** mvp
**Depends on**: Phase 3
**Design**: `docs/superpowers/specs/2026-11-25-multi-empresa-renda-familiar-design.md` (fonte autoritativa; leitura obrigatória antes de discutir/planejar esta fase)
**Requirements**: CHAN-01, CHAN-02, CHAN-03, CHAN-04, CHAN-05, DIV-01, DIV-02, DIV-03, DIV-04, DIV-05, DIV-06, DASH-03, DASH-04 (reinterpretados no contexto multi-empresa; EMPF-01, EMPF-02, EMPF-03, EMPF-04, EMPF-05, EMPF-06 (Fatia 1 - fundação, formalizados); CHAN-*/DIV-*/DASH-03/04 nas fatias seguintes)
**Nota de reorganização (25/11/2026)**: substitui a antiga "Fase 4: Empresa" (uma empresa). Provável divisão em sub-fases no planejamento: (4a) fundação multi-empresa — modelo de dados Casa + N empresas, CRUD de empresas, seletor; (4b) P&L por empresa; (4c) pró-labore multi-origem → renda familiar; (4d) consolidado + projeção. Multiusuário/orçamento por pessoa ficam adiados para a cauda do roadmap.
**Success Criteria** (what must be TRUE):

  1. Usuário pode criar/editar empresas e, em cada uma, registrar receitas e custos categorizados; o sistema exibe faturamento bruto/líquido e lucro. Para empresas de afiliado, registra comissões e anúncios (Meta) com lucro e ROAS.
  2. Pronampe e Parcelamento do Simples aparecem pré-cadastrados **na empresa dona**; usuário registra pagamentos e vê barra de progresso por dívida (dívidas e DAS são por empresa).
  3. Usuário "aplica" o pró-labore de cada empresa e ele cai automaticamente na **renda familiar**; a visão da família mostra renda − gastos = quanto sobra, caixa e cada caixinha de investimento (metas da Fase 3).
  4. Usuário vê o **consolidado das empresas** (quanto geram juntas) e uma **projeção** de caixa para 3–6 meses, com alerta de saldo negativo por empresa e no consolidado.
  5. Usuário vê o "caminho do dinheiro" por empresa (faturamento → impostos → dívidas → caixa → pró-labore → renda familiar).

**Plans**: 4 plans (Fatia 1 — Fundação multi-empresa; demais fatias 4b–4d serão planejadas em rodadas próprias)
Plans:
**Wave 1**

- [x] 04-01-PLAN.md — Wave 0: checkpoint de backup + versão PG>=15, instalar DropdownMenu, testes RED das funções puras

**Wave 2** *(blocked on Wave 1 completion)*

- [x] 04-02-PLAN.md — Migração ContaType→Empresa/empresaId (dados da Casa preservados, NULLS NOT DISTINCT) + store generalizado + refactor dos consumidores de account

**Wave 3** *(blocked on Wave 2 completion)*

- [x] 04-03-PLAN.md — CRUD de empresa (/empresas): service/actions/loader + Sheet/ColorPicker/Dialog + categorias por empresa + seed das 3 empresas

**Wave 4** *(blocked on Wave 3 completion)*

- [x] 04-04-PLAN.md — ContaSelector (dropdown Casa + empresas) global + lançamentos/visão geral por contexto + verificação ponta a ponta

#### Fatia 2 — P&L por empresa (`/canais`)

**Plans:** 1 plan (VISÃO derivada sobre lançamentos; sem migração, sem modelo novo)
Plans:
**Wave 1**

- [ ] 04b-01-PLAN.md — P&L da empresa ativa em `/canais`: funções puras testadas (bruto/líquido/lucro + agrupamento por categoria) + service/loader empresaId-aware + tela (cards + listas de receitas/custos por categoria) + placeholder da Casa + verificação ponta a ponta

**UI hint**: yes

#### Fatia 3 — Pró-labore multi-origem → Renda Familiar

**Plans:** 3 plans (reabilita o par de pró-labore no mundo multi-empresa + bloco Renda familiar por origem; migração aditiva de 1 campo)
Plans:
**Wave 0**

- [x] 04c-01-PLAN.md — Checkpoint de backup + migração aditiva `Transaction.origemEmpresaId` (rastreia a empresa de origem do pró-labore)

**Wave 1** *(blocked on Wave 0 completion)*

- [x] 04c-02-PLAN.md — Fluxo "Aplicar pró-labore" reabilitado (par atômico multi-empresa): service/schema/actions empresaId-aware + getOrCreate categoria "Pró-labore" + TransactionSheet com origem = contexto ativo + testes Vitest + verificação ponta a ponta

**Wave 2** *(blocked on Wave 1 completion)*

- [x] 04c-03-PLAN.md — Bloco "Renda familiar por origem" na Visão Geral da Casa: função pura testada (agrupamento por origem) + service/loader + componente + render no contexto Casa + verificação ponta a ponta

#### Fatia 4 — Consolidado + Projeção

**Plans:** 4 plans (DAS estimado por empresa + tela Consolidado + projeção simples com alerta de mês negativo; migração aditiva de 1 campo `Empresa.aliquotaDasPercent`)
Plans:
**Wave 0**

- [x] 04d-01-PLAN.md — Checkpoint de backup + migração aditiva `Empresa.aliquotaDasPercent` (alíquota do DAS por empresa, nullable) [CONS-02]

**Wave 1** *(blocked on Wave 0 completion)*

- [x] 04d-02-PLAN.md — DAS estimado por empresa (fatia vertical): função pura `computeDasEstimado` + Vitest + alíquota editável no CRUD de empresa + card "DAS estimado" no P&L (/canais) [CONS-02]

**Wave 2** *(blocked on Wave 1 completion)*

- [x] 04d-03-PLAN.md — Tela "Consolidado" (fatia vertical): funções puras de agregação + Vitest + loader reusando P&L/DAS por empresa + tabela por empresa + totais + item de menu context 'empresa' [CONS-01]

**Wave 3** *(blocked on Wave 2 completion)*

- [x] 04d-04-PLAN.md — Projeção simples + alerta de saldo negativo (fatia vertical): funções puras de média/projeção/mês negativo + Vitest + loader da série histórica + tabela de projeção por mês com destaque de negativo e rótulo de estimativa [CONS-03, CONS-04]

### Phase 5: Calendário e Alertas

**Goal**: Usuário vê todos os vencimentos de Casa e Empresa em um calendário mensal e recebe notificações push do navegador 3 dias antes e no dia de cada vencimento
**Mode:** mvp
**Depends on**: Phase 4
**Requirements**: CAL-01, CAL-02, CAL-03, CAL-04
**Success Criteria** (what must be TRUE):

  1. Usuário vê calendário mensal com vencimentos da Casa (azul) e Empresa (laranja) em cores distintas
  2. Usuário vê lista lateral com todos os compromissos do mês e seus valores
  3. Navegador exibe notificação push 3 dias antes de um vencimento (ex.: DAS dia 20 → alerta dia 17)
  4. Navegador exibe notificação push às 9h no dia do vencimento

**Plans**: TBD
**UI hint**: yes

### Phase 6: Relatório Mensal

**Goal**: Usuário pode gerar e baixar um relatório mensal completo em PDF com comparação Casa vs planejado, histórico de 6 meses e destaques automáticos
**Mode:** mvp
**Depends on**: Phase 5
**Requirements**: REL-01, REL-02, REL-03, REL-04, REL-05
**Success Criteria** (what must be TRUE):

  1. Usuário seleciona um mês e vê relatório com cartões: gasto da Casa vs planejado, comparação com mês anterior, faturamento da Empresa e lucro após dívidas
  2. Usuário vê tabela da Casa com planejado, gasto, diferença e comparação por categoria com o mês anterior
  3. Usuário vê gráfico dos últimos 6 meses de gasto da Casa e faturamento da Empresa
  4. Sistema destaca automaticamente o que ficou dentro do plano, o que passou e o maior gasto do mês
  5. Usuário clica em "Baixar PDF" e recebe o arquivo sem erros de timeout

**Plans**: TBD
**UI hint**: yes

### Phase 7: Importação CSV/OFX

**Goal**: Usuário pode importar extratos bancários CSV ou OFX com categorização automática por regras, revisão antes de salvar e proteção contra duplicados
**Mode:** mvp
**Depends on**: Phase 6
**Requirements**: IMP-01, IMP-02, IMP-03, IMP-04, IMP-05, IMP-06
**Success Criteria** (what must be TRUE):

  1. Usuário faz upload de arquivo .CSV ou .OFX e escolhe se é da Casa ou da Empresa; a tabela de prévia aparece com data, descrição, valor, categoria sugerida e conta
  2. Linhas sem categoria ficam marcadas como "revisar" e o usuário pode corrigir a categoria antes de salvar
  3. Usuário seleciona quais lançamentos importar e os demais são descartados
  4. Ao corrigir uma categoria durante a importação, o sistema oferece criar uma regra automática para descrições futuras semelhantes
  5. O sistema não importa lançamentos duplicados (mesmo valor, data e descrição já existente no banco)

**Plans**: TBD

### Phase 8: PWA Polish

**Goal**: Usuário pode instalar o app no celular via PWA, usar a tela de Lançamento Rápido otimizada para toque e acessar o sistema offline
**Mode:** mvp
**Depends on**: Phase 7
**Requirements**: AUTH-03, LANC-07
**Success Criteria** (what must be TRUE):

  1. Usuário no iOS/Android vê prompt de instalação e o app aparece na tela inicial como app standalone
  2. Usuário pode abrir a tela de Lançamento Rápido no celular, digitar valor com teclado numérico nativo e ver o saldo restante na categoria antes de salvar
  3. Todos os botões interativos têm no mínimo 44 px de altura em qualquer tela
  4. O app carrega a última tela visitada mesmo sem conexão (service worker Serwist ativo)

**Plans**: TBD
**UI hint**: yes

### Phase 9: Assistente de WhatsApp (IA)

**Goal**: O usuário lança gastos/receitas e consulta relatórios pelo WhatsApp (número dedicado do bot). Uma frase em PT-BR vira lançamento no destino certo (Casa ou empresa), respeitando a regra de ouro Casa × Empresa (na dúvida, pergunta); o bot confirma e responde consultas do mês.
**Mode:** mvp
**Depends on**: Phase 4 (lançamentos, pró-labore, P&L já existem e são reusados)
**Design**: `docs/superpowers/specs/2026-11-26-whatsapp-assistant-design.md` (fonte autoritativa; leitura obrigatória antes de planejar)
**Transporte**: Evolution API (self-hosted na VPS do usuário) — webhook recebe, REST envia; app serverless na Vercel. IA: Claude Haiku.
**Success Criteria** (what must be TRUE):

  1. O usuário manda "gastei 50 de gasolina na Casa" e o bot cria o lançamento no destino certo e confirma com um resumo ("✓ R$ 50 · Combustível · Casa")
  2. Quando o destino (Casa × empresa) não fica claro, o bot pergunta antes de lançar — nunca adivinha
  3. Só o número autorizado do usuário consegue lançar/consultar; webhooks repetidos não duplicam lançamento
  4. O usuário consulta pelo chat (gasto por categoria, restante da Casa, P&L de uma empresa, resumo do mês) e recebe a resposta formatada em PT-BR (R$ 1.234,56, dd/mm/aaaa)
  5. O pró-labore pelo WhatsApp cria o par atômico (saída da empresa + entrada na Casa) com confirmação reforçada

**Fatias** (planejadas uma por vez):

- **Fatia 1** — Texto → lançar simples (webhook + segurança + allowlist + idempotência + IA + regra de destino + multi-turno + criar lançamento + confirmação). *Pró-labore fora.*
- **Fatia 2** — Pró-labore por chat (par atômico, confirmação reforçada)
- **Fatia 3** — Relatórios por chat
- **Fatia 4** — Foto de cupom (OCR via Claude visão) — spike antes
- **Fatia 5** — Áudio (transcrição) — spike antes

**Plans**: Fatia 1 — 3 plans (em waves 1→2→3)

- [x] 09-01-PLAN.md — Fundação: migração aditiva (3 tabelas) + SDK Anthropic + exclusão de /api/whatsapp no middleware + funções puras parse/resolve/schema (Wave 0 RED) — completo 2026-11-27
- [x] 09-02-PLAN.md — Caminho feliz ponta-a-ponta: webhook (segredo+allowlist+dedupe) → Claude Haiku → resolve → createTransactionService (reuso) → confirmação (C-1, C-3) — completo 2026-11-27
- [ ] 09-03-PLAN.md — Multi-turno (pergunta quando incerto + completa na próxima msg, C-2) + setup externo (env/instância Evolution/allowlist) + verificação ponta-a-ponta real

**UI hint**: no (canal é o WhatsApp; sem telas novas — só setup/env)

### Phase 10: Pago e A Pagar (status de pagamento)

**Goal**: Cada lançamento (Casa e empresa) tem um status de pagamento — `pago` ou `a pagar`/`a receber` — com data de vencimento, para o usuário distinguir o que já saiu/entrou de verdade do que ainda está pendente, e ver quanto ainda falta pagar/receber no mês.
**Mode:** mvp
**Depends on**: Phase 2 (lançamentos); conversa direta com a Fase 5 (Calendário de vencimentos) e a projeção de caixa (um "a pagar" com vencimento é uma obrigação futura datada)
**Status**: Em planejamento (prioridade após pausar a Fase 9) — desenho aprovado em 27/11/2026
**Design**: `docs/superpowers/specs/2026-11-27-casa-pago-a-pagar-design.md` (autoritativo) + mockup aprovado em `.superpowers/brainstorm/.../casa-mes.html`
**Success Criteria** (what must be TRUE):

  1. Toda despesa da Casa tem status `pago`/`em aberto` + vencimento; o formulário de lançamento permite marcar como "em aberto" com vencimento
  2. As contas fixas entram sozinhas como "em aberto" todo mês (aluguel com valor; luz/água "a definir" com estimativa do mês anterior), sem duplicar, via ação explícita
  3. "Marcar como pago" numa despesa em aberto (informando o valor real nas "a definir") muda o status sem contar o valor duas vezes
  4. O número "posso gastar ainda" = dinheiro do mês − (fixas pagas + fixas em aberto + variável); as fixas passam a contar no cálculo (conserta a queixa)
  5. Gasto real/semanal/tetos por categoria continuam contando só o pago; empresas (P&L/consolidado) não são afetadas
  6. A Casa aparece no formato do mockup aprovado (hero "posso gastar", contas fixas com status/vencimento, variável da semana com teto)

**Decisão de escopo (travada)**: status por lançamento (abordagem A do design); **fixas + despesas avulsas** podem ficar em aberto nesta versão.

**Plans**: 3 plans (1 fatia por plano)
Plans:
**Wave 1**

- [x] 10-01-PLAN.md — Fatia 1: migração aditiva (status/dueDate/estimatedCents/fixedAccountId + isVariableAmount) + funções puras comprometido/posso gastar + filtro status=PAGO (R-1) + hero "posso gastar ainda" na Casa (C4, C5) — completo 2026-11-27

**Wave 2** *(blocked on Wave 1 — depende da migração)*

- [x] 10-02-PLAN.md — Fatia 2: toggle isVariableAmount + geração mensal idempotente das fixas em aberto + "marcar pago" + bloco Contas fixas com pílula de status (C2, C3, C6) — completo 2026-11-27
- [x] 10-03-PLAN.md — Fatia 3: toggle pago/em aberto + vencimento no formulário de lançamento (despesas avulsas) (C1) — completo 2026-11-27

### Phase 11: Reorganização da Casa (IA)

**Goal**: Separar claramente "ver" de "editar" na Casa: a Visão Geral vira um painel só-leitura; toda edição (incluindo contas fixas e tetos) mora em Lançamentos (em abas); Metas vira item próprio; "Planejamento" sai do menu. Reaproveita os componentes existentes — sem migração de banco, sem mudar o cálculo "posso gastar".
**Mode:** mvp
**Depends on**: Phase 10 (usa os componentes de status/contas-fixas/hero já construídos)
**Design**: `docs/superpowers/specs/2026-11-27-casa-reorganizacao-ia-design.md` (autoritativo)
**Success Criteria** (what must be TRUE):

  1. A Visão Geral da Casa não tem nenhum botão/ação de editar (só leitura): hero "posso gastar", resumo das contas fixas com status, variável da semana + tetos, renda familiar, gráficos
  2. Lançamentos tem abas: "Lançamentos" (lista + criar/editar/excluir), "Contas fixas" (cadastrar + gerar o mês + marcar pago + valor variável) e os tetos por categoria
  3. "Marcar pago" e "gerar contas do mês" agora acontecem em Lançamentos (saíram da Visão Geral)
  4. Metas é um item próprio do menu (metas/reservas), separado das contas fixas
  5. "Planejamento" não aparece mais como item de menu; o acompanhamento (ver) está na Visão Geral e definir tetos está em Lançamentos; as rotas antigas redirecionam
  6. Nenhuma funcionalidade da Fase 10 foi perdida; o cálculo "posso gastar" não mudou; sem migração de banco

**Plans**: 3 plans (1 fatia por plano; sem migração — só mover/compor + readOnly + wiring de rota/menu)
Plans:
**Wave 1**

- [ ] 11-01-PLAN.md — Fatia 1: menu da Casa = Visão Geral · Lançamentos · Metas (Sidebar + BottomNav) + nova rota /metas reaproveitando loadContasFixasData + GoalCard (C4, parte de C5)

**Wave 2** *(blocked on Wave 1)*

- [ ] 11-02-PLAN.md — Fatia 2: Lançamentos vira hub em abas (Lançamentos · Contas fixas · Tetos & categorias) com estado em ?aba=; move ContasFixasBloco interativo + CRUD FixedAccount + tetos para as abas; redirects de /contas-fixas e /planejamento (C2, C3, resto de C5)

**Wave 3** *(blocked on Wave 2)*

- [ ] 11-03-PLAN.md — Fatia 3: Visão Geral só-leitura (prop readOnly em ContasFixasBloco + CategoriaTetoList, sem botões de ação, link para a aba de edição); cálculo posso-gastar e serviços da Fase 10 inalterados (C1, C6)

### Phase 12: Casa em 3 blocos (Contas/Variável/Metas)

**Goal**: Reorganizar a Casa em três blocos conceituais claros — Contas (obrigações com vencimento, sem limite), Variável (gasto do dia a dia, único lugar com limite) e Metas (acompanhamento) — consertando a confusão de aplicar "teto" a tudo. Classificação por `Category.tipo` (CONTA/VARIAVEL); limite só em VARIAVEL; Visão Geral limpa. Mantém o cálculo "posso gastar" da Fase 10.
**Mode:** mvp
**Depends on**: Phase 10 (status/limites) + Phase 11 (abas de edição)
**Design**: `docs/superpowers/specs/2026-11-30-casa-3-blocos-design.md` (autoritativo) + mockup aprovado `casa-3blocos.html`
**Success Criteria** (what must be TRUE):

  1. Cada categoria da Casa tem um tipo (Conta ou Variável); categorias novas nascem Variável; migração aditiva (Category.tipo) com backfill sensato
  2. Definir "limite" só é possível em categoria Variável; nunca aparece "definir limite" numa categoria de Conta (conserta a confusão)
  3. A Visão Geral mostra 3 blocos separados — 📄 Contas (status+vencimento, sem limite), 🛒 Variável (com limite/gasto), 🎯 Metas (progresso) — no formato do mockup
  4. O "gastos por semana" duplicado foi removido da Visão Geral; no máximo 1 gráfico
  5. "Posso gastar = Renda − Contas − Variável" (Metas NÃO descontam — só acompanhamento); o total não muda em relação à Fase 10
  6. A aba de edição "Tetos & categorias" vira "Limites", lista só categorias Variável, e permite marcar o tipo da categoria; nenhuma função das Fases 10/11 foi perdida

**Plans**: 3 plans (migração-primeiro; 1 fatia por plano)
Plans:
**Wave 0**

- [ ] 12-01-PLAN.md — Núcleo: checkpoint de backup + migração aditiva Category.tipo (enum CONTA/VARIAVEL + default + backfill) + seed + tipo no CRUD de categoria + filtro VARIAVEL na origem (getCasaCategorySpending) + função pura partition3Blocos (dedup por transaction.id; total idêntico à Fase 10) + Vitest [C1, C5]

**Wave 1** *(blocked on Wave 0 — depende da migração + partição)*

- [ ] 12-02-PLAN.md — Visão Geral em 3 blocos (📄 Contas · 🛒 Variável · 🎯 Metas) só-leitura: hero via partition3Blocos, bloco Metas read-only, remover a duplicata "gastos por semana" (≤1 gráfico) [C3, C4]
- [ ] 12-03-PLAN.md — Aba "Tetos & categorias" → "Limites" (value limites): lista só VARIAVEL, microcopy "Definir limite de <categoria>", toggle de tipo Conta/Variável por categoria da Casa em Gerenciar categorias [C2, C6]

### Phase 13: Parcelamentos (conta fixa com fim)

**Goal**: Permitir cadastrar uma compra parcelada (N parcelas) que se comporta como uma conta fixa COM FIM: cada mês gera a parcela como conta "a pagar" rotulada "Descrição N/total", entra no "posso gastar", marca pago mês a mês, e para sozinha após a última. Mostra progresso (faltam X de N · termina em mmm/aaaa). Reaproveita a geração mensal + bloco Contas (Fases 10/12).
**Mode:** mvp
**Depends on**: Phase 10 (geração mensal/marcar pago) + Phase 12 (tipo CONTA/bloco Contas)
**Design**: `docs/superpowers/specs/2026-11-30-parcelamentos-design.md` (autoritativo)
**Success Criteria** (what must be TRUE):

  1. No cadastro de conta fixa há um "É parcelado?"; ligado, pede nº de parcelas e mês da 1ª; migração aditiva em FixedAccount (recorrencia FIXA/PARCELADA + totalParcelas + parcelaInicioMonth + local)
  2. Um parcelamento gera a parcela do mês como conta "a pagar" rotulada "Descrição N/total", com vencimento, no bloco Contas, entrando no "posso gastar"
  3. A geração para após a última parcela (nunca gera parcela > totalParcelas) e é idempotente (não duplica)
  4. O usuário marca pago a parcela do mês (reusa o fluxo da Fase 10) e vê o progresso "faltam X de N · termina em mmm/aaaa"
  5. Contas fixas "para sempre" (FIXA) seguem funcionando como hoje; campo opcional "Onde" (local) disponível
  6. Lado Empresa e o cálculo "posso gastar" não mudam de mecânica (a parcela é só mais uma conta a pagar da Casa)

**Plans**: 3 plans

Plans:

- [ ] 13-01-PLAN.md — Migração aditiva (FixedAccount) + motor de geração PARCELADA (STOP após N, rótulo N/total, idempotente; FIXA inalterada) — C2, C3
- [ ] 13-02-PLAN.md — Cadastro: toggle "É parcelado?" + nº/mês da 1ª/local no FixedAccountSheet + schema refine — C1, C5
- [ ] 13-03-PLAN.md — Progresso no bloco 📄 Contas: "N/total" + "faltam X de N · termina em mmm/aaaa" + local; marcar pago reusado — C4, C6

### Phase 14: Categoria na conta fixa + "parcela X de N"

**Goal**: (a) Conta fixa pode ter categoria própria (não cair tudo em "Contas fixas") — ex.: tagar as despesas da mãe como "Despesas mãe" — e o bloco Contas passa a listar toda despesa tipo CONTA; (b) no cadastro de parcelamento, pedir "parcela atual (X de N)" em vez de "mês da 1ª parcela", calculando o início sozinho (evita o erro de número).
**Mode:** mvp
**Depends on**: Phase 10 (geração) + Phase 12 (tipo/bloco Contas) + Phase 13 (parcelamento)
**Success Criteria** (what must be TRUE):

  1. `FixedAccount.categoryId` (opcional, categoria da Casa) — migração aditiva; a geração mensal usa essa categoria (fallback "Contas fixas" quando vazio)
  2. O bloco 📄 Contas passa a listar toda despesa da Casa com categoria tipo=CONTA (não só a categoria "Contas fixas"), para que fixas etiquetadas (ex.: "Despesas mãe") apareçam; o total "posso gastar" não muda
  3. O formulário da conta fixa tem um seletor de categoria (categorias da Casa)
  4. No cadastro de parcelamento, o campo é "parcela atual (X de N)"; o app calcula `parcelaInicioMonth` = mês atual − (X−1); editar/criar funciona
  5. As despesas da mãe ficam com categoria "Despesas mãe" e aparecem no bloco Contas
  6. FIXA, empresa e o cálculo "posso gastar" seguem intactos; nada de contagem dupla

**Plans**: 2/2 plans complete
Plans:

- [x] 14-01-PLAN.md — Migração FixedAccount.categoryId + geração com fallback + leitor do bloco Contas por tipo=CONTA (C1, C2, C6)
- [x] 14-02-PLAN.md — Form: seletor de categoria + "parcela atual (X de N)" com inicioDaParcelaAtual (C3, C4)

### Phase 15: Tokens de forma + layout flutuante

**Goal**: Usuário vê o app com a "cara nova" — cantos maiores, cartões sem sombra, mais respiro e o menu/barra em cartões flutuantes — usando só os tokens de cor e fontes que já existem.
**Mode:** mvp
**Milestone:** v2.0
**Depends on**: Phase 14 (estado atual do app)
**Design**: `docs/research/2026-12-01-organizze-mapeamento/GUIA-VISUAL-UI.md` (seção 6 — de-para de tokens; autoritativo para forma)
**Requirements**: VIS-01, VIS-02
**Success Criteria** (what must be TRUE):

  1. Usuário vê os cartões com cantos de 24px, menu 28px, itens 14px e botões/campos 12px, pílulas totalmente arredondadas e espaçamento mais generoso, sem nenhuma cor ou fonte nova
  2. Usuário vê o menu lateral como cartão flutuante (margem da borda, altura total) e a barra superior em cartão, com o conteúdo em largura máxima centralizada
  3. Cartões não têm mais sombra — a separação vem do contraste entre fundo e cartão; bordas só em campos, botões de contorno e divisórias
  4. Botões e campos continuam com no mínimo 44px de altura no celular e o formato pt-BR (R$ 1.234,56, dd/mm/aaaa) permanece intacto

**Plans**: 1/2 plans executed
Plans:
**Wave 1**

- [x] 15-01-PLAN.md — Fatia 1: tokens de forma no `@theme` (globals.css) + shell flutuante (menu lateral cartão sem `border-r`, barra superior em cartão sem `border-b`, conteúdo em largura máxima) + alinhar BottomNav (VIS-01, VIS-02)

**Wave 2** *(blocked on Wave 1 — usa o utilitário `rounded-card` definido na Fatia 1)*

- [ ] 15-02-PLAN.md — Fatia 2: troca mecânica `rounded-2xl`→`rounded-card` (24 arquivos) + remover `shadow-sm` dos cartões de conteúdo (15 arquivos) + atualizar spec.md §Visual (VIS-01, VIS-02)

**UI hint**: yes

### Phase 16: Componentes + microinterações

**Goal**: Usuário vê os componentes-chave (lista, modais, botões, campos, chips, selos) no novo padrão de forma e percebe microinterações sutis que confirmam suas ações, sem cor nova.
**Mode:** mvp
**Milestone:** v2.0
**Depends on**: Phase 15 (tokens de forma e layout flutuante já aplicados)
**Design**: `docs/research/2026-12-01-organizze-mapeamento/GUIA-VISUAL-UI.md` (seção 4 — componentes e microinterações)
**Requirements**: VIS-03, VIS-04
**Success Criteria** (what must be TRUE):

  1. Usuário vê a lista de lançamentos em um cartão único (cabeçalho, grupos por data, rodapé de totais) com ícone redondo de categoria
  2. Usuário vê os modais com abas em segmented control e botões/campos/chips/selos no novo padrão de forma, mantendo ≥44px de toque
  3. Ao criar um lançamento, o item recém-criado ganha um destaque temporário na cor-clara do contexto (Casa/Empresa), sem introduzir cor nova
  4. Usuário vê transições suaves de hover/foco e tooltips nos botões que só têm ícone

**Plans**: 3/3 plans complete

- [x] 16-01-PLAN.md
- [x] 16-02-PLAN.md
- [x] 16-03-PLAN.md

**UI hint**: yes

### Phase 17: Filtros, busca e rodapé Saldo×Previsto

**Goal**: Usuário consegue achar lançamentos rapidamente (filtros + busca) e bater o olho no realizado versus o previsto do mês, com a lista agrupada por dia.
**Mode:** mvp
**Milestone:** v2.0
**Depends on**: Phase 16 (lista em cartão único já construída)
**Requirements**: USO-01, USO-02
**Success Criteria** (what must be TRUE):

  1. Usuário pode filtrar a lista de lançamentos por tipo, categoria e status e buscar por texto na descrição
  2. Com um filtro ativo, usuário vê o total filtrado e um botão "limpar" que remove os filtros
  3. Usuário vê o rodapé da lista com o saldo (realizado/pago) e o previsto (inclui em aberto) no mesmo cartão
  4. Usuário vê os lançamentos agrupados por data com cabeçalhos de dia e "Hoje" destacado

**Plans**: 2/2 plans complete

- [x] 17-01-PLAN.md — Função pura `filtrarLancamentos` (tipo/categoria/status/busca) + testes (TDD, wave 1)
- [x] 17-02-PLAN.md — Barra de filtros/busca + "Limpar" + rodapé filtrado na TransactionList (wave 2)

**UI hint**: yes

### Phase 18: Lançamento rápido

**Goal**: Usuário registra um lançamento em segundos — abre pelo FAB, digita só o valor e a categoria, aproveita defaults inteligentes e pode encadear vários com "salvar e criar outra".
**Mode:** mvp
**Milestone:** v2.0
**Depends on**: Phase 17 (lista com filtros/totais) + reusa TransactionSheet existente
**Requirements**: USO-03
**Success Criteria** (what must be TRUE):

  1. Usuário abre o lançamento rápido por um FAB, o foco já está no valor e só valor + categoria são obrigatórios
  2. O formulário vem com defaults: data = hoje, última conta/contexto usado e categoria provável pelo histórico do estabelecimento (sem IA)
  3. Usuário pode usar "salvar e criar outra" e lançar vários seguidos sem fechar o formulário; a categoria não é herdada indevidamente entre lançamentos
  4. No desktop, usuário dispara o lançamento rápido e navega os campos por atalhos de teclado

**Plans**: 1/3 plans executed
Plans:
**Wave 1**

- [x] 18-01-PLAN.md — Fundação pura (TDD): extrair parseBRLInput p/ valor.ts + `categoriaProvavel`/`construirHistoricoCategoria` (memória por estabelecimento, sem IA) + loader `getHistoricoCategoriasCasa` (USO-03)

**Wave 2** *(blocked on Wave 1)*

- [ ] 18-02-PLAN.md — QuickAddSheet enxuto (Casa-only): foco no valor, defaults (hoje/SAÍDA/PAGO), sugestão de categoria, "Salvar" + "Salvar e criar outra" sem herdar categoria (USO-03)

**Wave 3** *(blocked on Wave 2)*

- [ ] 18-03-PLAN.md — QuickAddFab flutuante + atalhos de teclado desktop (abrir/salvar/salvar-e-criar-outra) + montagem em /lancamentos com histórico da Casa (USO-03)

**UI hint**: yes

### Phase 19: Seleção em massa + drawer de detalhes

**Goal**: Usuário gerencia muitos lançamentos de uma vez (ações em lote) e inspeciona um lançamento em um painel lateral — incluindo o navegador de parcelas — sem trocar de página.
**Mode:** mvp
**Milestone:** v2.0
**Depends on**: Phase 17 (lista com filtros) + Phase 13 (parcelamentos, para o navegador de parcelas)
**Requirements**: USO-04, USO-05
**Success Criteria** (what must be TRUE):

  1. Usuário pode selecionar vários lançamentos e uma barra flutuante aparece mostrando a soma dos selecionados
  2. Pela barra de lote, usuário pode marcar pago, recategorizar e excluir vários lançamentos de uma vez
  3. Usuário abre um painel lateral (drawer) de detalhes do lançamento em vez de trocar de página
  4. Quando o lançamento é parcelado, o drawer mostra um navegador de parcelas (parcela atual, faltam X de N, quando termina)

**Plans**: 1/3 plans executed
Plans:
**Wave 1**

- [x] 19-01-PLAN.md — Fatia 1 (TDD): soma pura dos selecionados + actions de lote (marcar pago/recategorizar/excluir) escopadas por userId, edges "a definir"/pró-labore (USO-04)

**Wave 2** *(blocked on Wave 1 — usa a soma pura + as actions de lote)*

- [ ] 19-02-PLAN.md — Fatia 2: modo seleção na lista (checkboxes + "selecionar todos") + BatchActionBar (pílula escura flutuante: contador + soma + 3 ações) + RecategorizarDialog (USO-04)

**Wave 3** *(blocked on Wave 2 — reusa a Row/List do modo seleção)*

- [ ] 19-03-PLAN.md — Fatia 3: drawer de detalhes (Sheet side=right) + navegador de parcelas (derivarParcela, TDD) + clique→drawer; loader traz campos da fixa por select leve (USO-05)

**UI hint**: yes

### Phase 20: Contas a pagar/receber da Empresa

**Goal**: A Empresa ganha o mesmo controle de pago/em aberto/vencido que a Casa já tem — contas a pagar e a receber com baixa — e o usuário vê previsto × realizado lado a lado por empresa.
**Mode:** mvp
**Milestone:** v2.0
**Depends on**: Phase 10 (status/dueDate em Transaction, reusado no contexto empresa) + Phase 4 (P&L por empresa)
**Requirements**: NEG-01
**Success Criteria** (what must be TRUE):

  1. Usuário cadastra contas a pagar e a receber da Empresa com status pago / em aberto / vencido
  2. Usuário pode marcar a baixa de uma conta a pagar ou receber da Empresa (reusando o fluxo "marcar pago" da Casa)
  3. Usuário vê, por empresa, o previsto e o realizado lado a lado no mês
  4. A separação Casa/Empresa permanece intacta — as contas da Empresa não afetam o "posso gastar" da Casa

**Plans**: TBD
**UI hint**: yes

### Phase 21: DAS real + margem por canal

**Goal**: Usuário vê o DAS do Simples calculado de forma realista (faixas/anexos, RBT12, alíquota efetiva, Fator R) com previsão e lembrete, e enxerga a margem real por canal após taxas de marketplace e impostos.
**Mode:** mvp
**Milestone:** v2.0
**Depends on**: Phase 4 (DAS estimado por empresa, aliquotaDasPercent) + Phase 20 (contas a pagar da Empresa)
**Requirements**: NEG-02, NEG-03
**Success Criteria** (what must be TRUE):

  1. Usuário vê o DAS calculado pelas faixas/anexos do Simples com RBT12 e alíquota efetiva (não só percentual fixo), incluindo o Fator R quando aplicável
  2. Usuário vê a previsão do DAS do mês e recebe um lembrete do vencimento
  3. Usuário vê a margem por canal: lucro por venda após as taxas do marketplace e os impostos
  4. O consolidado e a projeção multi-empresa continuam coerentes com o DAS real

**Plans**: TBD
**UI hint**: yes

### Phase 22: Toasts, ocultar valores e tooltips

**Goal**: Pequenos ajustes transversais de alto retorno diário — confirmação por toast no canto, um botão olho para ocultar todos os valores e tooltips nos botões só-ícone.
**Mode:** mvp
**Milestone:** v2.0
**Depends on**: Phase 16 (padrão de componentes/tooltips já definido)
**Requirements**: GER-01
**Success Criteria** (what must be TRUE):

  1. Ao concluir uma ação (criar, marcar pago, excluir), usuário vê um toast de sucesso no canto que some sozinho
  2. Usuário pode clicar no olho e ocultar todos os valores em R$ da tela, e revelá-los de novo
  3. Todos os botões que só têm ícone exibem tooltip ao passar o mouse / foco

**Plans**: TBD
**UI hint**: yes

### Phase 23: Modo escuro

**Goal**: Usuário pode usar o app inteiro em modo escuro, mantendo a legibilidade dos valores e a semântica das cores de contexto (Casa/Empresa).
**Mode:** mvp
**Milestone:** v2.0
**Depends on**: Phase 15 (tokens) + Phase 16 (componentes) — o tema escuro recai sobre o sistema de tokens
**Design**: `docs/research/2026-12-01-organizze-mapeamento/GUIA-VISUAL-UI.md` (seção 5 — modo escuro estimado)
**Requirements**: GER-02
**Success Criteria** (what must be TRUE):

  1. Usuário alterna entre claro e escuro e a preferência persiste entre sessões
  2. No escuro, fundo, cartões, texto e bordas trocam para a paleta escura mantendo contraste legível
  3. As cores de contexto Casa (azul) e Empresa (laranja) e as semânticas (positivo/atenção/despesa) continuam distinguíveis no escuro

**Plans**: 2 plans
- [ ] 37-01-PLAN.md — refatorar globals.css p/ :root/.dark + @theme inline via var() + paleta dark (claro inalterado)
- [ ] 37-02-PLAN.md — ThemeToggle sol/lua na TopBar + persistência (localStorage) + script no-flash no layout
**UI hint**: yes

### Phase 24: Relatórios dedicados da Casa

**Goal**: Usuário vê relatórios próprios da Casa — gastos por categoria e entradas × saídas por período — substituindo o placeholder de `/relatorio`.
**Mode:** mvp
**Milestone:** v2.0
**Depends on**: Phase 12 (categorias Conta/Variável) + Phase 17 (filtros/período)
**Requirements**: GER-03
**Success Criteria** (what must be TRUE):

  1. Usuário escolhe um período e vê os gastos da Casa por categoria
  2. Usuário vê entradas × saídas da Casa no período escolhido
  3. Os relatórios respeitam a separação Casa/Empresa e usam as cores já existentes (barras, não rosca — conforme benchmark)

**Plans**: TBD
**UI hint**: yes

### Phase 25: Agenda/calendário de vencimentos

**Goal**: Usuário vê uma agenda/calendário dos compromissos — contas a pagar e receitas previstas — e pode marcar pago direto no item, substituindo o placeholder de `/calendario`.
**Mode:** mvp
**Milestone:** v2.0
**Depends on**: Phase 10 (status/vencimento) + Phase 20 (contas a pagar/receber da Empresa)
**Requirements**: GER-04
**Success Criteria** (what must be TRUE):

  1. Usuário vê um calendário/agenda com as contas a pagar e as receitas previstas de Casa e Empresa nos seus dias de vencimento
  2. Casa e Empresa aparecem em cores distintas (azul/laranja) na agenda
  3. Usuário pode marcar pago direto no item da agenda, reusando o fluxo de baixa existente

**Plans**: TBD
**UI hint**: yes

### Phase 26: Import CSV/OFX + tags/subcategorias + audit log

**Goal**: Usuário importa extratos CSV/OFX com revisão e proteção de duplicados, enriquece lançamentos com tags/subcategorias e consulta um registro de atividades que mostra o que mudou.
**Mode:** mvp
**Milestone:** v2.0
**Depends on**: Phase 12 (categorias) + Phase 17 (filtros/busca) — import e tags alimentam a lista
**Requirements**: GER-05
**Success Criteria** (what must be TRUE):

  1. Usuário envia um arquivo CSV ou OFX, escolhe Casa ou Empresa e revisa a prévia antes de salvar, sem importar duplicados
  2. Usuário pode adicionar tags e subcategorias aos lançamentos e filtrá-los por elas
  3. Usuário consulta um registro de atividades (audit log) que mostra o que mudou (antes/depois) nos lançamentos

**Plans**: TBD
**UI hint**: yes

### Phase 27: Shell fiel (menu lateral + barra superior)

**Goal**: Usuário vê o menu lateral e a barra superior **iguais aos do Organizze** — menu flutuante com grupos rotulados, cartão do usuário no rodapé e ícones alinhados (recolhível só-ícones); barra superior em cartão com saudação/período/ações — tudo em azul/branco.
**Mode:** mvp
**Milestone:** v3.0
**Depends on**: Phase 15 (shell flutuante já existente — esta fase o eleva à fidelidade)
**Design**: `docs/research/2026-12-01-organizze-mapeamento/MAPEAMENTO-ORGANIZZE.md` (§0 mapa de navegação) + `GUIA-VISUAL-UI.md` (§3 layout, §4 componentes de menu)
**Requirements**: VISFID-01
**Success Criteria** (what must be TRUE):

  1. O menu lateral é um cartão creme/branco flutuante (margem da borda, altura total, cantos ~28px) com os itens de navegação divididos em **grupos rotulados**, exatamente na densidade do print 01 — mas em azul/branco (item ativo em azul-claro, não verde)
  2. O rodapé do menu tem o **cartão do usuário em pílula** (avatar + nome) no mesmo lugar e proporção do print 92, com o nome/logo "Duas Contas" (nunca o do Organizze)
  3. O menu é **recolhível para só ícones** como no print 95, mantendo os ícones alinhados e os grupos preservados
  4. A **barra superior** é um cartão com saudação ("Boa tarde, Thaylan"), período atual (dd/mm – dd/mm) e ações (ex.: personalizar/ocultar), na composição do print 01/92, em azul/branco
  5. Alvos de toque ≥44px no celular, formato pt-BR e as fontes Manrope/IBM Plex Mono permanecem intactos; nenhuma tela do Organizze ausente no app (Contas/Cartões/Tags/IA) é adicionada ao menu

**Prints de referência**: 01 (visão geral — topo + menu), 92 (visão geral com dados — barra + rodapé do menu), 95 (menu recolhido)

**Plans**: 2/2 plans complete

- [x] 27-01-PLAN.md — Barra superior fiel (saudação + período) + helpers puros testados (saudação/iniciais/mês)
- [x] 27-02-PLAN.md — Menu lateral fiel (topo nome+recolher, grupos rotulados, item ativo em pílula) + cartão do usuário no rodapé

**UI hint**: yes

### Phase 28: Lançamentos fiel

**Goal**: Usuário vê a tela de Lançamentos **igual à do Organizze** — controles do topo em uma linha, filtros em um chip bar único, lista limpa (sem cabeçalho de colunas) com linhas leves (ícone redondo + status discreto), sem a pílula "Casa", e rodapé saldo/previsto no mesmo cartão — em azul/branco.
**Mode:** mvp
**Milestone:** v3.0
**Depends on**: Phase 27 (shell fiel) + Phase 17 (filtros/rodapé já construídos) + Phase 16 (lista em cartão único)
**Design**: `docs/research/2026-12-01-organizze-mapeamento/MAPEAMENTO-ORGANIZZE.md` (§2 Lançamentos) + `GUIA-VISUAL-UI.md` (§4 linha de lista, chips, rodapé)
**Requirements**: VISFID-02
**Success Criteria** (what must be TRUE):

  1. Os **controles do topo** (botão + Lançamento, navegador de mês, selecionar, ⋮) ficam em **uma única linha** na composição do print 04, com o botão primário em azul/escuro
  2. Os filtros aparecem em um **chip bar único** (tipo/categoria/status/busca) como no print 38; com filtro ativo surge "Limpar" e o rodapé mostra o total filtrado
  3. A lista é **limpa, sem cabeçalho de colunas**: cada linha tem ícone redondo de categoria + descrição + status discreto + valor à direita, na densidade leve do print 21 — **sem a pílula "Casa"** (app Casa-only)
  4. O **rodapé** mostra `saldo` (realizado) e `previsto` (inclui em aberto) alinhados à direita no mesmo cartão, como no print 21
  5. Receita/despesa seguem a semântica de cor do Duas Contas (não o verde do Organizze); valores em R$ 1.234,56 (IBM Plex Mono), datas dd/mm/aaaa, toque ≥44px

**Prints de referência**: 04 (lançamentos — lista + controles do topo), 21 (lista com parcela e previsto — linha + rodapé), 38 (filtro de categoria aplicado — chip bar + Limpar)

**Plans**: 2/3 plans executed

- [x] 28-01-PLAN.md — Controles do topo em 1 linha (Novo · mês · Selecionar · ⋮) + "Gerenciar categorias" no ⋮
- [x] 28-02-PLAN.md — Filtros em chip bar único (Tipo/Categoria/Status + busca), lógica da Fase 17 intacta
- [ ] 28-03-PLAN.md — Lista leve: sem cabeçalho de colunas, sem pílula "Casa", status discreto (1 clique), editar/excluir no drawer, rodapé saldo/previsto

**UI hint**: yes

### Phase 29: Visão Geral fiel

**Goal**: Usuário vê a Visão Geral **igual à do Organizze** — barra de resumo (receita/despesa + ações), cards em 2 colunas (masonry) colapsáveis, "maiores gastos" com gráfico rosca + lista com %, bloco de despesas a pagar/próximos vencimentos e muito respiro — com o conteúdo da Casa, em azul/branco.
**Mode:** mvp
**Milestone:** v3.0
**Depends on**: Phase 27 (shell fiel) + Phase 12 (3 blocos da Casa — conteúdo que alimenta os cards)
**Design**: `docs/research/2026-12-01-organizze-mapeamento/MAPEAMENTO-ORGANIZZE.md` (§1 Visão geral) + `GUIA-VISUAL-UI.md` (§3 dashboard masonry, §4 gráfico rosca)
**Requirements**: VISFID-03
**Success Criteria** (what must be TRUE):

  1. Uma **barra de resumo** no topo mostra receita/despesa do mês com ícones + ações rápidas (Despesa/Receita/+), na composição do print 92, em azul/branco
  2. Os cards ficam em **grid de 2 colunas (masonry, alturas livres) e são colapsáveis**, com o respiro generoso do print 92 (padding 32–40px, cartões sem sombra)
  3. O card **"Maiores gastos"** tem **gráfico rosca** com as cores das categorias + lista ao lado com valor e % em cinza, como no print 92 — usando a paleta do Duas Contas
  4. Há um bloco **"Despesas a pagar / próximos vencimentos"** com descrição, data e valor por item (conteúdo da Casa: contas fixas em aberto), na composição do print 93
  5. O conteúdo é o da Casa (posso gastar, 3 blocos, renda familiar) reaproveitado; nenhum card de tela ausente (Minhas contas/Cartões/Investimentos) é replicado; R$/datas pt-BR e toque ≥44px preservados

**Prints de referência**: 92 (visão geral com dados — barra de resumo + masonry + rosca), 93 (visão geral próximos vencimentos — bloco de despesas a pagar)

**Plans**: 4 plans

- [ ] 29-01-PLAN.md — Fundação: wrapper client CardColapsavel (card branco colapsável) + destravar categorySpending do loader na página
- [ ] 29-02-PLAN.md — Barra de resumo do topo (ResumoMesBar: Receita/Despesa + olho + + Novo lançamento) + mecanismo client "ocultar valores"
- [ ] 29-03-PLAN.md — Card "Maiores gastos": rosca (recharts donut) + lista valor/%/cor por categoria
- [ ] 29-04-PLAN.md — Recompor page.tsx no padrão Organizze: barra no topo + 2 colunas masonry re-embrulhando os blocos existentes (checkpoint visual)

**UI hint**: yes

### Phase 30: Componentes fiéis

**Goal**: Usuário vê os componentes-chave **iguais aos do Organizze** — modal de lançamento (abas em segmented control + ação principal circular), drawer de detalhes e barra de ações em lote — no padrão exato dos prints, em azul/branco.
**Mode:** mvp
**Milestone:** v3.0
**Depends on**: Phase 28 (Lançamentos fiel) + Phase 16 (segmented control já existente) + Phase 19 (drawer + barra de lote já construídos — esta fase os eleva à fidelidade)
**Design**: `docs/research/2026-12-01-organizze-mapeamento/MAPEAMENTO-ORGANIZZE.md` (§2.3 drawer, §2.4 modal, §2.5 seleção em massa) + `GUIA-VISUAL-UI.md` (§4 modal/drawer/barra de lote)
**Requirements**: VISFID-04
**Success Criteria** (what must be TRUE):

  1. O **modal de lançamento** tem título, abas em **segmented control** (trilho cinza, aba ativa em cartão) e a **ação principal em círculo** grande (✓) ladeada por ações secundárias circulares, na composição do print 06 — com o azul do Duas Contas no lugar do verde
  2. O **drawer de detalhes** é um painel à direita com a lista de propriedades em bloco cinza-claro (cada linha com "›") e rodapé com CTA + ícones, exatamente como no print 24
  3. A **barra de ações em lote** é uma pílula escura flutuante com contador em selo, soma e ícones de ação, na composição do print 28
  4. Campos com foco, toggles e selos seguem o padrão de forma do print 06, mas na paleta do Duas Contas; toque ≥44px, R$/datas pt-BR intactos

**Prints de referência**: 06 (novo lançamento despesa — modal + segmented + ação circular), 24 (painel lateral de detalhes — drawer), 28 (barra de ações em lote)

**Plans:** 4 plans

- [ ] 30-01-PLAN.md — SegmentedControl compartilhado (trilho cinza + aba ativa azul, print 06)
- [ ] 30-02-PLAN.md — Modal de lançamento Sheet→Dialog centralizado + segmented Despesa|Receita + grid Valor/Data + botão circular (print 06; checkpoint humano)
- [ ] 30-03-PLAN.md — Drawer de detalhes no padrão do print 24 (valor grande + selo + lista com divisórias + rodapé CTA/ícones)
- [ ] 30-04-PLAN.md — Barra de ações em lote para o topo + ações em ícone (print 28)

**UI hint**: yes

### Phase 31: Demais telas fiéis

**Goal**: Usuário vê as telas restantes (Metas, Contas fixas, Limites, Calendário, Relatório) **no mesmo padrão visual fiel ao Organizze** — mesma densidade, composição e componentes — adaptando o padrão onde a estrutura da Casa difere, em azul/branco.
**Mode:** mvp
**Milestone:** v3.0
**Depends on**: Phase 27 (shell), Phase 29 (cards/rosca), Phase 30 (componentes) — reaproveita todos os padrões já fiéis
**Design**: `docs/research/2026-12-01-organizze-mapeamento/MAPEAMENTO-ORGANIZZE.md` (§5 Limite de gastos, §3 Agenda, §4 Relatórios) + `GUIA-VISUAL-UI.md` (§4 barra de progresso, calendário)
**Requirements**: VISFID-05
**Success Criteria** (what must be TRUE):

  1. **Limites** (categorias Variável) usa a composição do print 60/62: barra geral + uma barra por categoria com trilho/preenchimento e marcador "Hoje", popover de "definir valor" no padrão do print 61 — em azul/branco
  2. **Contas fixas** e **Metas** usam o mesmo padrão de cartão/linha/barra de progresso das telas fiéis (ícone redondo, respiro, sem sombra), com o conteúdo próprio da Casa
  3. **Calendário** usa a grade em cartão com "Hoje" destacado e eventos como pílulas coloridas, no padrão do mapeamento (§3 Agenda), adaptado ao conteúdo de vencimentos da Casa
  4. **Relatório** usa a composição de relatório do Organizze (lista com valor e %, gráfico), respeitando a paleta do Duas Contas
  5. Todas as telas ficam visualmente coerentes entre si (mesma densidade/espaçamento/componentes); R$/datas pt-BR, fontes Manrope/IBM Plex Mono e toque ≥44px preservados; nenhuma tela ausente do app é inventada

**Prints de referência**: 59 (limite vazio), 60 (limite por categorias), 61 (limite definir valor), 62 (limite com previsão) e os prints relacionados de cada tela (Agenda, Relatórios) no MAPEAMENTO-ORGANIZZE.md

**Escopo (narrowed 08/12/2026)**: desta fase só **Metas** e **Limites** recebem fidelidade visual. **Contas fixas** foi coberta na Fase 32. **Calendário** e **Relatório** são telas VAZIAS ("em breve") — construí-las é feature nova (dados/cálculo/gráficos), fora do escopo "só visual" da v3.0 → adiadas e mantidas com "em breve" no menu.

**Plans**: 2 plans

- [ ] 31-01-PLAN.md — Metas: elevar GoalCard + metas/page ao padrão fiel (respiro, barra azul/verde, +Nova meta dashed) — só apresentação
- [ ] 31-02-PLAN.md — Limites: reescrever CategoriaTetoList no padrão "Limite de gastos" (ícone redondo + nome + barra largura total + gastei X de Y + editor inline), preservando o modo readOnly da Visão Geral — só apresentação

**UI hint**: yes

---

### Phase 32: Contas fixas fiel

**Goal**: Usuário vê a aba **Contas fixas** (dentro do hub Lançamentos) limpa e no mesmo padrão da Fase 28 (Lançamentos fiel): nota/`local` truncada (sem despejar), tabelas viram listas limpas (sem cabeçalho de colunas, selo "Débito automático" só quando ligado), status discreto e a aba organizada em seções com respiro — em azul/branco, SÓ apresentação.
**Mode:** mvp
**Milestone:** v3.0
**Depends on**: Phase 28 (padrão de linha leve/status discreto reaproveitado). Spun out da Phase 31 (cobre VISFID-05 parcial — Contas fixas).
**Design**: `32-UI-SPEC.md` + `GUIA-VISUAL-UI.md` §3/§4 + prints 59–62
**Requirements**: VISFID-05
**Success Criteria** (what must be TRUE):

  1. A nota longa do campo `local` (ex.: a nota da Chácara) NÃO despeja mais na lista — fica truncada em uma linha com o texto completo no hover
  2. `FixedAccountTable` e `AnnualExpenseTable` são listas limpas, sem cabeçalho de colunas (`<thead>`), com o selo "Débito automático" só quando `autoDebit=true` e editar/excluir discretos
  3. Status das contas do mês fica discreto (selo pequeno + "Marcar pago" leve), no padrão da Fase 28
  4. A aba fica organizada em seções com respiro, na ordem Contas do mês → Contas fixas cadastradas → Gastos do ano
  5. Nenhuma lógica/cálculo/dado/schema muda; build + vitest verdes; pt-BR, R$/datas e toque ≥44px preservados

**Plans**: 1/3 plans executed

- [ ] 32-01-PLAN.md — ContasFixasBloco: truncar nota/`local` + status discreto (o mais crítico)
- [x] 32-02-PLAN.md — FixedAccountTable + AnnualExpenseTable viram listas limpas (sem thead; selo autoDebit condicional)
- [ ] 32-03-PLAN.md — ContasFixasTabContent: organização em seções com respiro

**UI hint**: yes

---

### Phase 33: Relatório mensal

**Goal**: Usuário abre `/relatorio`, escolhe o mês e vê um relatório da Casa com 4 blocos — Resumo do mês (Receita, Despesa, Saldo "sobrou/faltou"), Entradas × Saídas (barras + saldo), Gastos por categoria (rosca + lista com valor e %, todas as categorias juntas, maior→menor) e Evolução dos últimos ~6 meses (receita vs despesa por mês) — no padrão visual Organiza+ (azul/off-white, Inter, cards), pt-BR, R$ 1.234,56.
**Mode:** mvp
**Milestone:** pós-v3.0
**Depends on**: Phase 29 (MaioresGastosCard/rosca + padrão de cards e recharts client) e as funções de mês da Visão Geral (getTotalEntradas/getTotalSpent/getCategorySpending). Feature nova (dados/cálculo/gráficos) — era stub "em breve" adiado na Phase 31.
**Design**: `33-UI-SPEC.md` + `33-CONTEXT.md` + prints Organizze 51/53/54 (inspiração de layout)
**Requirements**: VISFID-05
**Success Criteria** (what must be TRUE):

  1. `/relatorio` deixa de ser o stub "em breve" e vira um Server Component com MonthSelector no topo e os 4 blocos, Casa-only, escopado por userId
  2. Resumo: Receita (verde) = getTotalEntradas, Despesa (vermelho) = getTotalSpent (SAIDA PAGO), Saldo = Receita − Despesa (verde ≥0 "sobrou" / vermelho <0 "faltou")
  3. Entradas × Saídas e Evolução são gráficos recharts (client) com cores semânticas (verde receita / vermelho despesa); evolução com rótulo "Mês/AA" pt-BR via getEvolucaoMensal
  4. Gastos por categoria reusa MaioresGastosCard (getCategorySpending) com o link interno "Ver relatório completo" oculto; a única consulta nova é getEvolucaoMensal (helpers de meses puros e testados)
  5. Nenhum schema novo; lógica das funções reusadas intacta; build + vitest verdes; pt-BR, R$/datas e toque ≥44px preservados; spec.md §8 atualizado

**Plans**: 3/3 plans complete

- [x] 33-01-PLAN.md — camada de dados: getEvolucaoMensal + helpers puros (evolucao.ts: montarMesesAte/rotuloMesAno) + testes
- [x] 33-02-PLAN.md — gráficos client (recharts): EntradasSaidasChart (barras Entrou×Saiu + saldo) + EvolucaoMensalChart (receita vs despesa por mês)
- [x] 33-03-PLAN.md — montar /relatorio (Server Component, 4 blocos + MonthSelector, reuso MaioresGastosCard com link oculto) + spec.md

**UI hint**: yes

---

### Phase 36: Metas & Reserva

**Goal**: Usuário abre `/metas` e, em cada meta, pode **aportar** e **retirar** dinheiro (movimento + saldo atualizados atomicamente, escopo userId, retirada nunca negativa) com toast de confirmação; vê um card **"Reserva total"** no topo (Σ guardado, Σ metas, barra geral, %), um **GoalCard repaginado** (emoji opcional + barra + % + selo "Concluída" + botões Aportar/Retirar ≥44px) e o **histórico** de movimentos da meta; o GoalSheet ganha um campo emoji opcional. Aportes/retiradas são caixinhas à parte — NÃO viram lançamento nem mexem no "posso gastar". Padrão visual Organiza+ (azul/off-white, Inter), pt-BR, R$ 1.234,56, datas dd/mm/aaaa.
**Milestone:** pós-v3.0
**Depends on**: Fase 3 (Goal/GoalCard/GoalSheet/computeGoalMonthly/DeleteEntityDialog), Fase 11 (rota /metas + loadContasFixasData) e Fase 35 (sonner/toast). Schema (GoalMovement + Goal.icon) e migração aditiva já aplicados fora desta fase (commit a6ad730) — esta fase é SÓ camada de app.
**Design**: `36-UI-SPEC.md` + `36-CONTEXT.md`
**Requirements**: META-01 (estende a feature de metas entregue na Fase 3; sem requisito novo próprio)
**Success Criteria** (what must be TRUE):

  1. `aportarMeta`/`retirarMeta` criam um GoalMovement e atualizam `savedCents` numa **transação Prisma** (aporte: increment; retirada: decrement), escopadas por userId (IDOR) com `revalidatePath('/metas')`; retirada valida `valor ≤ savedCents` e devolve erro amigável pt-BR sem negativar o saldo
  2. Aportes/retiradas **não** criam Transaction nem alteram o "posso gastar" — metas seguem como caixinhas separadas
  3. `/metas` mostra um card **"Reserva total"** (Σ guardado em destaque azul, Σ metas, barra geral + %, nº de metas) e o GoalCard repaginado (emoji quando houver, barra azul/verde, %, selo "Concluída", botões Aportar/Retirar ≥44px além de editar/excluir)
  4. O **MovimentoMetaDialog** (valor com máscara R$, data default hoje, nota opcional) chama a action e dá toast "Aporte registrado"/"Retirada registrada" (sonner); o histórico lista os movimentos da meta (tipo, valor, data, nota) do mais recente ao mais antigo, com estado vazio pt-BR; o GoalSheet ganha campo emoji opcional via `getGoalMovements(goalId, userId)`
  5. Nenhum schema novo; lógica pura (cálculo da reserva total Σ e validação de retirada ≤ saldo) testada em vitest (node); build (sem turbopack) + vitest verdes; pt-BR, R$ 1.234,56, datas dd/mm/aaaa e toque ≥44px preservados

**Plans**: 3/3 plans complete

- [x] 36-01-PLAN.md — camada de dados: actions aportarMeta/retirarMeta ($transaction + savedCents increment/decrement, escopo userId, retirada ≤ saldo) + getGoalMovements + goalMovementSchema (zod) + helpers puros computeReservaTotal/podeRetirar com testes vitest
- [x] 36-02-PLAN.md — UI: card "Reserva total" (Σ guardado/Σ metas/barra/%) + GoalCard repaginado (emoji + botões Aportar/Retirar ≥44px) + MovimentoMetaDialog (valor R$/data/nota → action → toast sonner) + campo emoji no GoalSheet
- [x] 36-03-PLAN.md — histórico de movimentos: HistoricoMeta (tipo/valor/data/nota, recente→antigo, estado vazio pt-BR) via listarMovimentosMetaAction (escopo userId), montado no MovimentoMetaDialog

**UI hint**: yes

---

## Progress

| Phase | Plans Complete | Status | Completed |
|-------|----------------|--------|-----------|
| 1. Foundation | 1/2 | In Progress|  |
| 2. Core CRUD | 4/4 | Complete   | 2026-11-24 |
| 3. Planning | 4/4 | Complete   | 2026-11-25 |
| 3.5. Casa — Acompanhamento (rework) | 0/3 | Planned | - |
| 4. Empresa | 0/? | Not started | - |
| 5. Calendário e Alertas | 0/? | Not started | - |
| 6. Relatório Mensal | 0/? | Not started | - |
| 7. Importação CSV/OFX | 0/? | Not started | - |
| 8. PWA Polish | 0/? | Not started | - |
| 9. Assistente de WhatsApp (IA) | 2/3 (Fatia 1) | **Em progresso — Ondas 1–2 completas; falta 09-03 (multi-turno + setup externo)** | - |
| 10. Pago e A Pagar (status de pagamento) | 3/3 | **Construído — aguardando teste real do usuário** | - |
| 11. Reorganização da Casa (IA) | 0/3 | **Planejado (3 fatias — nav+/metas, abas em Lançamentos, Visão Geral só-leitura)** | - |
| 12. Casa em 3 blocos (Contas/Variável/Metas) | 3/3 | **Construído — aguardando teste real** | - |
| 13. Parcelamentos (conta fixa com fim) | 0/3 | **Planejado (3 fatias — migração+motor, cadastro, progresso)** | - |
| 14. Categoria na conta fixa + "parcela X de N" | 2/2 | Complete | 2026-12-01 |
| 15. Tokens de forma + layout flutuante | 1/2 | In Progress|  |
| 16. Componentes + microinterações | 3/3 | Complete   | 2026-12-02 |
| 17. Filtros, busca e rodapé Saldo×Previsto | 2/2 | Complete   | 2026-12-07 |
| 18. Lançamento rápido | 1/3 | In Progress|  |
| 19. Seleção em massa + drawer de detalhes | 1/3 | In Progress|  |
| 20. Contas a pagar/receber da Empresa | 0/? | Not started | - |
| 21. DAS real + margem por canal | 0/? | Not started | - |
| 22. Toasts, ocultar valores e tooltips | 0/? | Not started | - |
| 23. Modo escuro | 0/? | Not started | - |
| 24. Relatórios dedicados da Casa | 0/? | Not started | - |
| 25. Agenda/calendário de vencimentos | 0/? | Not started | - |
| 26. Import CSV/OFX + tags/subcategorias + audit log | 0/? | Not started | - |
| 27. Shell fiel (menu lateral + barra superior) | 2/2 | Complete   | 2026-12-08 |
| 28. Lançamentos fiel | 2/3 | In Progress|  |
| 29. Visão Geral fiel | 0/? | Not started | - |
| 30. Componentes fiéis | 0/? | Not started | - |
| 31. Demais telas fiéis | 0/? | Not started | - |
| 32. Contas fixas fiel | 1/3 | In Progress|  |
| 33. Relatório mensal | 3/3 | Complete   | 2026-12-08 |

---

## Coverage

**v1 requirements:** 48 total
**Mapped:** 48/48
**Orphans:** 0

| Requirement | Phase |
|-------------|-------|
| AUTH-01 | Phase 1 |
| AUTH-02 | Phase 1 |
| AUTH-03 | Phase 8 |
| LANC-01 | Phase 2 |
| LANC-02 | Phase 2 |
| LANC-03 | Phase 2 |
| LANC-04 | Phase 2 |
| LANC-05 | Phase 2 |
| LANC-06 | Phase 2 |
| LANC-07 | Phase 8 |
| PLAN-01 | Phase 3 |
| PLAN-02 | Phase 3 |
| PLAN-03 | Phase 3 |
| PLAN-04 | Phase 3 |
| PLAN-05 | Phase 3 |
| PLAN-06 | Phase 3 |
| FIXA-01 | Phase 3 |
| FIXA-02 | Phase 3 |
| META-01 | Phase 3 |
| META-02 | Phase 3 |
| DASH-01 | Phase 2 |
| DASH-02 | Phase 2 |
| CHAN-01 | Phase 4 |
| CHAN-02 | Phase 4 |
| CHAN-03 | Phase 4 |
| CHAN-04 | Phase 4 |
| CHAN-05 | Phase 4 |
| DIV-01 | Phase 4 |
| DIV-02 | Phase 4 |
| DIV-03 | Phase 4 |
| DIV-04 | Phase 4 |
| DIV-05 | Phase 4 |
| DIV-06 | Phase 4 |
| DASH-03 | Phase 4 |
| DASH-04 | Phase 4 |
| CAL-01 | Phase 5 |
| CAL-02 | Phase 5 |
| CAL-03 | Phase 5 |
| CAL-04 | Phase 5 |
| REL-01 | Phase 6 |
| REL-02 | Phase 6 |
| REL-03 | Phase 6 |
| REL-04 | Phase 6 |
| REL-05 | Phase 6 |
| IMP-01 | Phase 7 |
| IMP-02 | Phase 7 |
| IMP-03 | Phase 7 |
| IMP-04 | Phase 7 |
| IMP-05 | Phase 7 |
| IMP-06 | Phase 7 |

**v2.0 requirements:** 17 total
**Mapped:** 17/17
**Orphans:** 0

| Requirement | Phase | Trilha |
|-------------|-------|--------|
| VIS-01 | Phase 15 | A — Visual |
| VIS-02 | Phase 15 | A — Visual |
| VIS-03 | Phase 16 | A — Visual |
| VIS-04 | Phase 16 | A — Visual |
| USO-01 | Phase 17 | B — Usabilidade Casa |
| USO-02 | Phase 17 | B — Usabilidade Casa |
| USO-03 | Phase 18 | B — Usabilidade Casa |
| USO-04 | Phase 19 | B — Usabilidade Casa |
| USO-05 | Phase 19 | B — Usabilidade Casa |
| NEG-01 | Phase 20 | C — Empresa |
| NEG-02 | Phase 21 | C — Empresa |
| NEG-03 | Phase 21 | C — Empresa |
| GER-01 | Phase 22 | D — Transversais |
| GER-02 | Phase 23 | D — Transversais |
| GER-03 | Phase 24 | D — Transversais |
| GER-04 | Phase 25 | D — Transversais |
| GER-05 | Phase 26 | D — Transversais |

**v3.0 requirements:** 5 total
**Mapped:** 5/5
**Orphans:** 0

| Requirement | Phase | Tela alvo | Prints |
|-------------|-------|-----------|--------|
| VISFID-01 | Phase 27 | Shell (menu lateral + barra superior) | 01, 92, 95 |
| VISFID-02 | Phase 28 | Lançamentos | 04, 21, 38 |
| VISFID-03 | Phase 29 | Visão Geral | 92, 93 |
| VISFID-04 | Phase 30 | Componentes (modal, drawer, barra de lote) | 06, 24, 28 |
| VISFID-05 | Phase 31 | Demais telas (Metas, Contas fixas, Limites, Calendário, Relatório) | 59, 60, 61, 62, + relacionados |

---

*Created: 28/10/2026*
*Last updated: 08/12/2026 — milestone v3.0 (Fidelidade visual Organizze) adicionado: Fases 27–31 apendadas (numeração iniciada em 27 para não colidir com 20–26 do v2.0), 5/5 requisitos VISFID mapeados (1 requisito por fase), ordem Shell→Lançamentos→Visão Geral→Componentes→Demais telas; 1–26 preservadas intactas*
