# Análise de lacunas + proposta de replanejamento — Duas Contas × Organizze

01/12/2026 · Baseado em: `MAPEAMENTO-ORGANIZZE.md` (seções 1–14) + `prints/` + benchmark de 28/11 (`2026-11-28-benchmark-detalhado/00-SINTESE-E-RECOMENDACOES.md`) + inventário do código atual (`prisma/schema.prisma`, `src/`).

> **Regra:** o Organizze é **referência, não cópia**. O foco do Duas Contas é **Casa + Empresa** separadas, com pró-labore como única ponte. Identidade, nome, cores e fontes próprias. Nada de código muda até o Thaylan escolher os itens.

---

## 1. Resumo executivo

O Duas Contas já está **à frente** do Organizze no que é o seu nicho (separação Casa/Empresa, pró-labore atômico, DAS do Simples, consolidado multi-empresa, orçamento Contas/Variável/Metas, "posso gastar"). O benchmark de 28/11 **já foi aplicado** no núcleo da Casa (3 blocos — Fase 12; Visão Geral limpa; marcar pago 1-toque — hoje).

Está **atrás** em duas frentes:
1. **Usabilidade de lançar e gerenciar** — lista sem filtros/busca, sem ações em lote, formulário pobre, sem "salvar e criar outra"/atalhos, sem relatórios/agenda/import, sem toasts/modo escuro/ocultar valores.
2. **Linguagem visual** — cantos pequenos + sombras + menu colado; o guia pede forma mais arejada (cartões 24px sem sombra, menu flutuante, lista em cartão único, hierarquia de texto).

A proposta é um replanejamento em **trilhas** (visual + usabilidade da Casa + usabilidade da Empresa + transversais), priorizando o que dá mais valor no uso diário sem quebrar os diferenciais.

---

## 2. Tabela de lacunas (Organizze § × o que temos)

Legenda: ✅ JÁ TEMOS · 🟡 PARCIAL · ❌ NÃO TEMOS · ⚪ NÃO SE APLICA (foco Casa+Empresa)

| # | Funcionalidade / padrão | Status | Onde está / o que falta |
|---|---|---|---|
| 1 | **Dashboard** resumo receita/despesa + saldo | ✅ | `visao-geral/_components/DashboardCards.tsx`, `HeroPossoGastar.tsx` |
| 1 | Próximos vencimentos / despesas a pagar | 🟡 | `ContasFixasBloco.tsx` lista EM_ABERTO; falta ordenação por urgência e receitas a receber como bloco |
| 1 | Maiores gastos (rosca) | 🟡 | temos **barras** por categoria (`VariavelCategoryChart.tsx`), não rosca |
| 1 | Cards modulares (ligar/arrastar/colapsar) · ocultar valores · atalhos no topo | ❌ | layout fixo; sem olho; criação mora em `/lancamentos` |
| 2 | Lista: navegador de mês · linha · marcar pago 1-toque · estado vazio | ✅ | `TransactionList.tsx`, `TransactionRow.tsx`, `MonthSelector.tsx`, `marcarPagoAction` |
| 2 | **Filtros** (origem/tipo/categoria/tags/busca) | ❌ | loader só filtra mês+empresa (`lancamentos/_lib/loader.ts`) |
| 2 | Agrupamento por data + "Hoje" · rodapé **Saldo × Previsto** · destaque do item novo | ❌ | lista é flat, sem cabeçalhos de dia nem totais no rodapé |
| 3 | Edição inline · **drawer de detalhes** · navegador de parcelas no detalhe | 🟡 | editar = reabrir o Sheet; parcelamento vive na Conta Fixa, não no lançamento |
| 4 | Formulário: máscara de valor · date picker · toggle pago · categoria inline · observação | ✅ | `TransactionSheet.tsx` |
| 4 | Abas D/R/T · **sugestão de categoria** · Repetir/Anexo/Tags no lançamento · **Salvar e criar outra** · atalhos D/R/T | ❌ | tipo via Select (Entrada/Saída/Pró-labore); repetição só via Conta Fixa |
| 5 | **Seleção em massa + barra de lote** | ❌ | nenhuma seleção múltipla |
| 6 | Modos de visualização (fluxo × todos) | ❌ | só status PAGO/EM_ABERTO; sem toggle na lista |
| 7 | Menu ⋮: imprimir · **importar extrato (CSV/OFX)** · exportar | ❌ | nenhum caminho de import/export |
| 8 | **Agenda/Calendário** (compromissos + pendências, linguagem natural) | ❌ | `/calendario` é placeholder |
| 9 | **Relatórios** (categorias rosca+evolução, entradas×saídas, por conta/tag, IA) | 🟡 | `/relatorio` placeholder; há P&L/consolidado embutidos em `canais`/`consolidado` |
| 10 | **Limite de gastos** por categoria | ✅ | `CategoryBudget`, aba Limites, `VariavelCategoryChart`; falta marcador "Hoje"/previsão/alertas |
| 11 | **Contas/Cartões** com saldo real, fatura, ajustar saldo, arquivar | ⚪/❌ | não há `Account`/`Card`; separação é por contexto, não por conta. **Mas** não há saldo bancário/conciliação |
| 12 | Categorias (CRUD) | ✅ | `ManageCategoriesSheet.tsx`, `Category` (kind/tipo/isDefault) |
| 12 | Subcategorias · ícone+cor por categoria · arquivar · **Tags** | ❌ | sem subcategoria; cor só em Empresa; só excluir; Tags não existem |
| 13 | Assistente IA: lançar por texto | 🟡 | WhatsApp (`src/lib/whatsapp/`) **pausado** (Fase 9) |
| 13 | IA: voz/foto · duplicados · explicar números · recorrências · lote | ❌ | — |
| 14 | Configurações · alertas · **audit log com diff** · chaves API · MCP | ❌ | sem `/configuracoes` nem auditoria |
| 15 | Modo escuro · menu recolhível · **toasts** · tooltips · estados vazios · multi-espaço | 🟡 | estados vazios ✅; multi-espaço ✅ (contexto Casa/Empresa); resto ❌ |

---

## 3. Itens que fazem sentido: a quem servem × impacto/esforço

| Item (NÃO TEMOS/PARCIAL) | Serve | Impacto | Esforço |
|---|---|---|---|
| Linguagem visual nova (forma/espaço/menu/lista) | Ambas | Alto | Médio |
| Filtros + busca na lista | Ambas | Alto | Médio |
| Rodapé Saldo × Previsto + agrupamento por data | Ambas | Médio | Baixo |
| Lançamento rápido (FAB, defaults, "salvar e criar outra", atalhos, memória por estabelecimento) | Ambas | Alto | Médio |
| Seleção em massa + barra de lote | Ambas | Médio | Médio |
| Contas a pagar/**receber da Empresa** + fluxo previsto×realizado | Empresa | Alto | Médio |
| DAS real (faixas/anexos + RBT12 + Fator R) + lembrete | Empresa | Médio | Médio |
| Drawer lateral de detalhes + navegador de parcelas | Ambas | Médio | Médio |
| Relatórios dedicados (categorias/entradas×saídas) | Ambas | Médio | Alto |
| Agenda/Calendário de vencimentos | Ambas | Médio | Alto |
| Import CSV/OFX | Ambas | Médio | Alto |
| Transversais: toasts, ocultar valores, modo escuro, tooltips | Ambas | Médio | Baixo→Médio |
| Tags · subcategorias · ícone+cor de categoria | Ambas | Baixo | Médio |
| Audit log com diff | Ambas | Baixo | Médio |

---

## 4. Cruzamento com o benchmark de 28/11

**Reforça (as duas pesquisas concordam):**
- **Lançamento rápido** é a maior oportunidade (benchmark §3.4; Organizze "Salvar e criar outra" + atalhos D/R/T).
- **Contas a pagar caprichada** (ordenar por urgência, chip status com cor+ícone+texto, marcar pago 1-toque reversível) — benchmark §3.2 + Organizze polegar/drawer. (Já começamos: selo + botão hoje.)
- **Contas a pagar/receber da Empresa + previsto×realizado** — benchmark §4 + Organizze §2.
- **Projeção honesta** ("se pagar tudo que vence, sobra R$ X") — já temos no Consolidado; estender à Casa.

**Contradiz / ajusta (onde divergir do Organizze):**
- **Rosca/pizza**: o Organizze usa rosca nos "maiores gastos"; o benchmark recomenda **evitar pizza no mobile** (barras/lista leem melhor). → manter barras, **não** copiar a rosca.
- **Excesso de IA/paywall**: Organizze empurra IA e upsell; o benchmark valoriza **memória por estabelecimento sem IA** (histórico lembra a categoria). → categoria provável por histórico primeiro; IA opcional.
- **Conta/cartão com saldo**: o Organizze é centrado em contas bancárias; o Duas Contas é centrado em **contexto Casa/Empresa**. Não adotar multi-conta bancária só por espelhar — avaliar só se agregar saldo real.

**Novo (o mapeamento trouxe que o benchmark não detalhou):**
- **Dividir × Repetir valor** no parcelamento (resolve confusão de "o valor é o total ou de cada parcela?").
- **Agenda em linguagem natural** com prévia ao vivo.
- **Audit log com diff antes/depois** — útil justamente para auditar o que mudou entre Casa e Empresa.
- **Ocultar valores** (olho) e **dashboard modular**.
- **Importar print/CSV de fatura**.

---

## 5. O que já fazemos melhor (manter como diferencial — não mexer)

1. Separação **Casa × Empresa** por contexto global (menu/dashboard mudam) — parede estrutural.
2. **Pró-labore atômico** (par `pairId`, origem rastreada) — o Organizze não formaliza transferência.
3. **DAS do Simples** por empresa (e espaço para liderar com Fator R).
4. **Consolidado multi-empresa + projeção**.
5. Orçamento **Contas (sem teto) × Variável (único com limite) × Metas (fora do "posso gastar")**.
6. **"Posso gastar ainda"** como número único de decisão.

---

## 6. Como evitar os pontos fracos do Organizze (mapeamento §13)

| Problema no Organizze | Como evitamos aqui |
|---|---|
| Excesso de upsell (4+ pontos de venda) | App pessoal, sem venda; manter interface limpa, zero banner |
| Categoria herdada indevida no "Salvar e criar outra" | Ao implementar, limpar categoria (ou só manter se o usuário fixar) — testar explicitamente |
| Limite não atualiza na hora | Nossos leitores recalculam server-side; garantir `revalidatePath` (já é o padrão) |
| Rota direta quebrando (assistente→investimentos) | Rotas placeholder honestas ("em breve"), sem redirects enganosos |
| Conexão bancária só web / conta conectada sem lançamento manual | Não dependemos de Open Finance; lançamento manual é o caminho primário |
| PJ só no plano caro, sem visão de empresa | **É a nossa casa** — já temos Empresa/DAS/consolidado |

---

## 7. Proposta de replanejamento (trilhas + fases)

Sugestão de organizar em **4 trilhas**; cada fase vira uma etapa no fluxo GSD (design → plano → build), uma por vez.

### Trilha A — Linguagem visual (forma, não cor)
- **A1. Tokens de forma** (globals.css: raios 24/28/14/12/pílula; espaçamentos).
- **A2. Layout** (menu lateral flutuante, barra superior em cartão, largura máxima; trocar `rounded-2xl`→`rounded-card` e remover `shadow-sm`).
- **A3. Componentes** (botões/campos/modal com segmented control; lista em cartão único com rodapé Saldo×Previsto e ícone redondo de categoria; selos/chips).
- **A4. Microinterações** (destaque do item novo, transições, tooltips em botões só-ícone).

### Trilha B — Usabilidade de lançar/gerenciar (Casa+Empresa)
- **B1. Filtros + busca** na lista (tipo, categoria, status, texto).
- **B2. Rodapé Saldo × Previsto + agrupamento por data** ("Hoje" destacado).
- **B3. Lançamento rápido** (FAB, defaults, "salvar e criar outra", memória por estabelecimento; atalhos no desktop).
- **B4. Seleção em massa + barra de lote** (marcar pago, recategorizar, excluir vários).
- **B5. Drawer de detalhes** + navegador de parcelas.

### Trilha C — Empresa (Simples)
- **C1. Contas a pagar/receber da Empresa** (hoje só Casa) + previsto×realizado.
- **C2. DAS real** (faixas/anexos, RBT12, Fator R) + lembrete de vencimento.
- **C3. Margem por canal/pedido** (lucro após taxas de marketplace + impostos).

### Trilha D — Transversais e módulos novos
- **D1. Toasts + ocultar valores + tooltips** (pequenos, alto retorno diário).
- **D2. Modo escuro**.
- **D3. Relatórios dedicados** (categorias, entradas×saídas).
- **D4. Agenda/Calendário de vencimentos**.
- **D5. Import CSV/OFX**, **Tags/subcategorias**, **Audit log** (quando fizer sentido).

**Ordem recomendada para começar:** A1→A2 (a cara nova aparece rápido e barato) · B1+B2 (lista utilizável) · B3 (lançar rápido) · depois C1/C2 (Empresa) e D1 (toasts/ocultar). O resto conforme prioridade.

---

## 8. Top candidatos para entrar agora (detalhados)

Cada um com: o que muda no uso · modelo de dados · telas · texto pro spec. **Você escolhe quais e a ordem.**

### (I) Linguagem visual nova — Trilha A
- **Uso:** app com cara mais arejada e moderna; menu flutuante; lista mais legível.
- **Dados:** nenhum (só `globals.css` + classes). Zero risco de dados.
- **Telas:** shell (layout/Sidebar/BottomNav) + todos os cartões + lista + modal.
- **Spec:** acrescentar à seção "Visual" os blocos Forma/Layout/Hierarquia/Microinterações (texto já proposto em `GUIA-VISUAL-UI.md` §6).

### (II) Filtros + busca na lista — Trilha B1
- **Uso:** achar "todas as despesas de Mercado", "só em aberto", buscar por texto.
- **Dados:** nenhum novo (consulta). Talvez índices.
- **Telas:** `TransactionList.tsx`, `loader.ts`, nova barra de chips de filtro.
- **Spec:** descrever filtros (tipo, categoria, status, busca) e o rodapé de total filtrado.

### (III) Rodapé Saldo × Previsto + agrupamento por data — Trilha B2
- **Uso:** bater o olho no realizado vs. previsto do mês; ver por dia.
- **Dados:** nenhum (deriva de lançamentos).
- **Telas:** `TransactionList.tsx` (cabeçalhos de dia + rodapé).
- **Spec:** definir "saldo" (pago) × "previsto" (inclui em aberto).

### (IV) Lançamento rápido — Trilha B3
- **Uso:** lançar em segundos; só valor+categoria; defaults; "salvar e criar outra".
- **Dados:** opcional — memória por estabelecimento (tabela `PayeeMemory` ou derivar do histórico de `description`→`categoryId`).
- **Telas:** FAB global + nova tela/modal enxuto; reusa `TransactionSheet`.
- **Spec:** descrever o fluxo rápido e os defaults.

### (V) Contas a pagar/receber da Empresa + previsto×realizado — Trilha C1
- **Uso:** a Empresa ganha o mesmo "pago/em aberto/vencido" que a Casa já tem.
- **Dados:** reusa `Transaction.status/dueDate` (já existe) no contexto empresa; talvez `FixedAccount` para empresa.
- **Telas:** `canais/` (ou nova aba), bloco a pagar/receber + previsto×realizado.
- **Spec:** estender o conceito "a pagar" à Empresa.

*(Alternativa de alto valor fiscal: **DAS real com Fator R** — Trilha C2 — se você quiser priorizar o lado Empresa.)*

---

## 9. O que decidir

1. **Entra agora:** começamos pela **Trilha A (visual)**? E já emendamos **B1+B2** (filtros + saldo/previsto)?
2. **Prioridade Casa vs Empresa:** depois do visual, seguimos na Casa (lançamento rápido) ou pulamos pra Empresa (contas a pagar/DAS real)?
3. **Formato:** tratar isto como um **novo milestone** no GSD (replanejamento oficial) ou ir fase a fase pelo fluxo atual?

Nada muda no código nem no spec até você escolher.
