# Requirements: Duas Contas

**Defined:** 28/10/2026
**Core Value:** A Casa e a Empresa nunca se misturam — dinheiro só passa de uma para outra como pró-labore, registrado como transferência explícita.

## v1 Requirements

### Autenticação

- [ ] **AUTH-01**: Usuário pode fazer login com senha simples (uso pessoal)
- [ ] **AUTH-02**: Sessão persiste entre recargas do navegador
- [ ] **AUTH-03**: Usuário pode acessar o sistema no celular via PWA instalável

### Contas e Lançamentos

- [x] **LANC-01**: Usuário pode criar lançamento com data, descrição, valor, tipo (entrada/saída), categoria e conta (Casa ou Empresa)
- [x] **LANC-02**: Usuário pode editar qualquer campo de um lançamento existente
- [x] **LANC-03**: Usuário pode excluir um lançamento
- [x] **LANC-04**: Usuário pode listar lançamentos filtrados por conta e mês
- [x] **LANC-05**: Usuário pode registrar transferência de pró-labore da Empresa para a Casa (cria saída na Empresa e entrada na Casa em uma única operação)
- [x] **LANC-06**: Usuário pode criar, editar e excluir categorias além das categorias padrão
- [ ] **LANC-07**: Usuário pode registrar lançamento na tela de Lançamento Rápido (otimizada para celular: botões grandes, teclado numérico no campo de valor, mostra saldo restante na categoria após escolher)

### Planejamento e Semanas (Casa)

- [x] **PLAN-01**: Usuário pode definir o teto de gastos do mês (padrão R$ 3.000)
- [x] **PLAN-02**: Usuário pode criar itens no plano do mês com nome, grupo, valor por vez e número de repetições; sistema calcula total e % do teto
- [x] **PLAN-03**: Usuário vê resumo do plano com total planejado, folga (ou quanto passou do teto) e barra dividida por grupo
- [x] **PLAN-04**: Usuário vê 4 cartões semanais (sem 1–7, 8–14, 15–21, 22–fim) com itens planejados para cada semana, campo "Gastei R$" e restante por item e por semana
- [x] **PLAN-05**: Usuário pode copiar o plano do mês anterior com um botão
- [x] **PLAN-06**: Contas fixas cadastradas entram automaticamente no plano do mês no grupo Contas fixas, sem redigitar

### Contas Fixas, Gastos Anuais e Metas (Casa)

- [x] **FIXA-01**: Usuário pode cadastrar conta fixa com nome, dia de vencimento, valor e flag de débito automático
- [x] **FIXA-02**: Usuário pode cadastrar gasto anual (IPVA, licenciamento, manutenção, presentes) com valor total e mês de vencimento; sistema calcula quanto guardar por mês
- [x] **META-01**: Usuário pode criar meta de poupança com nome, valor da meta, valor guardado e prazo; sistema mostra barra de progresso e quanto guardar por mês
- [x] **META-02**: Sistema começa com metas "Reserva de emergência" e "Caixinha do carro" pré-cadastradas

### Dashboard (Casa)

- [x] **DASH-01**: Usuário vê painel da Casa com cartões: teto do mês, total planejado, folga e gasto até hoje
- [x] **DASH-02**: Usuário vê barras de distribuição por categoria e gráfico de gastos semana a semana

### Consolidado + Projeção (Fase 4 · Fatia 4 — entregue 26/11/2026)

- [x] **CONS-01**: Tela Consolidado (soma das empresas: faturamento/lucro/DAS/pró-labore + total)
- [x] **CONS-02**: Estimativa de DAS por empresa (alíquota % × faturamento)
- [x] **CONS-03**: Projeção simples de "quanto vai sobrar" (família + por empresa, próximos meses)
- [x] **CONS-04**: Alerta de saldo negativo (família + por empresa)

### Pró-labore → Renda Familiar (Fase 4 · Fatia 3 — entregue 26/11/2026)

- [x] **PL-01**: Aplicar pró-labore manual (empresa origem → Casa) como par atômico
- [x] **PL-02**: Categoria "Pró-labore" garantida por empresa e na Casa
- [x] **PL-03**: Pró-labore reduz o lucro da empresa (custo)
- [x] **PL-04**: Pró-labore soma no "Dinheiro do mês" da Casa
- [x] **PL-05**: Bloco "Renda familiar por origem" na Visão Geral da Casa
- [x] **PL-06**: Par de pró-labore bloqueado para edição individual; exclusão atômica

### Casa — Acompanhamento (rework, Fase 3.5 — entregue 25/11/2026)

- [x] **CASA-R-01**: Dinheiro do mês = soma automática das entradas da Casa no mês
- [x] **CASA-R-02**: Teto mensal opcional por categoria (referência, não bloqueia)
- [x] **CASA-R-03**: Gasto semanal por categoria calculado automaticamente dos lançamentos
- [x] **CASA-R-04**: Removidos PlanItem/WeeklySpend e o planejamento semanal manual
- [x] **CASA-R-05**: Dashboard mostra Dinheiro do mês / Restante do mês / Gasto até hoje

### P&L por empresa (Fase 4 · Fatia 2 — entregue 26/11/2026)

- [x] **PNL-01**: Tela /canais mostra o P&L da empresa ativa por mês
- [x] **PNL-02**: Faturamento bruto = soma das receitas da empresa no mês
- [x] **PNL-03**: Faturamento líquido = bruto − impostos
- [x] **PNL-04**: Lucro = receitas − todos os custos
- [x] **PNL-05**: Receitas e custos por categoria (derivados dos lançamentos)

### Fundação Multi-Empresa (Fase 4 — formalizado 25/11/2026)

Requisitos da Fatia 1 (fundação) do bloco multi-empresa. Ver `docs/superpowers/specs/2026-11-25-multi-empresa-renda-familiar-design.md`.

- [x] **EMPF-01**: Entidade Empresa (nome, tipo, cor) e migração do modelo Casa/Empresa para Casa + empresaId, preservando os dados da Casa
- [x] **EMPF-02**: CRUD de empresa (criar/editar/remover) com proteção de exclusão quando houver lançamentos vinculados
- [x] **EMPF-03**: Categorias de receita/custo por empresa, com conjunto padrão semeado por tipo
- [x] **EMPF-04**: Seed re-executável das 3 empresas (Elite Juris, Achadinhos, Infoproduto)
- [x] **EMPF-05**: Seletor dropdown "Casa + empresas" no topo + contexto ativo generalizado (Casa | empresa)
- [x] **EMPF-06**: Lançamentos e visão geral passam a funcionar pela empresa selecionada

### Canais e Fluxo de Caixa (Empresa)

- [ ] **CHAN-01**: Usuário pode registrar comissões do mês por canal (Dicas da Liz / Shopee, Achadinhos da Mel / Shein)
- [ ] **CHAN-02**: Usuário pode registrar gasto com anúncios Meta por canal no mês
- [ ] **CHAN-03**: Sistema calcula lucro do canal (comissões − anúncios) e ROAS (comissões ÷ anúncios) por canal
- [ ] **CHAN-04**: Usuário vê projeção de fluxo de caixa da empresa para os próximos 3 ou 6 meses (saldo inicial → comissões previstas → DAS → Simples parcelamento → Pronampe → anúncios → pró-labore → saldo final)
- [ ] **CHAN-05**: Sistema alerta quando o saldo final projetado de algum mês for negativo, indicando o mês e quanto falta

### Dívidas (Empresa)

- [ ] **DIV-01**: Usuário pode cadastrar dívida com nome, credor, saldo devedor, valor da parcela, total de parcelas, dia de vencimento e status
- [ ] **DIV-02**: Usuário vê cartão por dívida com parcelas pagas/total, barra de progresso, saldo devedor atual e dia de vencimento
- [ ] **DIV-03**: Usuário vê resumo de dívidas: total devido, parcelas por mês e mês previsto para quitar tudo
- [ ] **DIV-04**: Usuário pode registrar pagamento de parcela; sistema cria automaticamente o lançamento de saída na conta Empresa
- [ ] **DIV-05**: Sistema mostra status por dívida: Em dia, Acompanhar ou Atrasada (com dias de atraso)
- [ ] **DIV-06**: Sistema vem com Pronampe (Itaú) e Parcelamento do Simples pré-cadastrados como dívidas ativas

### Dashboard (Empresa)

- [ ] **DASH-03**: Usuário vê painel da Empresa com cartões: faturamento, DAS do mês, parcelas de dívidas e sobra para pró-labore
- [ ] **DASH-04**: Usuário vê "caminho do dinheiro" (faturamento → impostos → dívidas → caixa → pró-labore) e tabela de compromissos

### Calendário de Vencimentos

- [ ] **CAL-01**: Usuário vê calendário mensal com vencimentos e gastos programados da Casa e Empresa (cores diferentes por conta)
- [ ] **CAL-02**: Usuário vê lista lateral com compromissos do mês e seus valores
- [ ] **CAL-03**: Sistema avisa 3 dias antes dos vencimentos via notificação no navegador
- [ ] **CAL-04**: Sistema avisa no dia do vencimento às 9h via notificação no navegador

### Relatório Mensal

- [ ] **REL-01**: Usuário pode selecionar o mês e visualizar relatório com cartões (gasto da casa vs planejado, comparação com mês anterior, faturamento da empresa, lucro após dívidas)
- [ ] **REL-02**: Usuário vê tabela da casa: planejado, gasto, diferença e comparação com mês anterior por categoria
- [ ] **REL-03**: Usuário vê gráfico dos últimos 6 meses (gasto da casa e faturamento da empresa)
- [ ] **REL-04**: Sistema destaca o que ficou dentro do plano, o que passou e o maior gasto do mês
- [ ] **REL-05**: Usuário pode baixar o relatório em PDF

### Importação de Extrato

- [ ] **IMP-01**: Usuário pode enviar arquivo .CSV ou .OFX e escolher se é da Casa ou da Empresa
- [ ] **IMP-02**: Sistema exibe tabela com data, descrição, valor, categoria sugerida (editável) e conta; linhas sem categoria ficam marcadas como "revisar"
- [ ] **IMP-03**: Usuário pode selecionar quais lançamentos salvar da importação
- [ ] **IMP-04**: Sistema aplica regras automáticas de categorização ("se descrição contém X → categoria Y, conta Z")
- [ ] **IMP-05**: Quando usuário corrige uma categoria durante a importação, sistema oferece criar uma regra automática
- [ ] **IMP-06**: Sistema não importa duplicados (mesmo valor, data e descrição de lançamento já existente)

## v2 Requirements

### UX e Acessibilidade

- **UX-01**: Modo escuro
- **UX-02**: Atalhos de teclado para lançamento rápido no desktop

### Empresa

- **EMP-01**: Suporte a múltiplos usuários (multi-tenant) para compartilhar acesso com sócio ou contador
- **EMP-02**: Canal "Infoproduto" ativo com métricas próprias
- **EMP-03**: Notificação de DAS via WhatsApp

### Integração

- **INT-01**: Open Finance (depois de MPV validado — requer certificação Bacen)

## v2.0 Milestone — Cara nova + usabilidade (Organizze como referência, não cópia)

> Base: `docs/research/2026-12-01-organizze-mapeamento/ANALISE-LACUNAS-E-REPLANEJAMENTO.md`. Cores e fontes NÃO mudam. Diferenciais (Casa/Empresa, pró-labore, DAS, consolidado, Contas/Variável/Metas, "posso gastar") permanecem intactos. Absorve e detalha os itens v1 adiados CAL-*/REL-*/IMP-* e o UX-01/UX-02.

### VIS — Linguagem visual (forma, não cor)

- [ ] **VIS-01**: Usuário vê o app com tokens de forma novos — cantos maiores (cartões 24px, menu 28px, item 14px, botões/campos 12px), pílulas totalmente arredondadas e espaçamento mais generoso, usando só os tokens de cor existentes.
- [ ] **VIS-02**: Usuário vê o menu lateral como cartão flutuante (margem da borda, altura total) e a barra superior em cartão, com conteúdo em largura máxima; cartões sem sombra (separação pelo contraste fundo×cartão).
- [x] **VIS-03**: Usuário vê a lista de lançamentos em um cartão único (cabeçalho, grupos por data, rodapé de totais) com ícone redondo de categoria, e os modais com segmented control nas abas; botões, campos, chips e selos no novo padrão de forma (≥44px mantidos).
- [x] **VIS-04**: Usuário percebe microinterações — destaque temporário do item recém-criado (na cor-clara do contexto, sem cor nova), transições suaves de hover/foco e tooltips nos botões que só têm ícone.

### USO — Usabilidade de lançar e gerenciar (Casa)

- [x] **USO-01**: Usuário pode filtrar a lista de lançamentos por tipo, categoria e status, e buscar por texto na descrição; com filtro ativo, vê o total filtrado e um botão limpar.
- [x] **USO-02**: Usuário vê o rodapé da lista com saldo (realizado/pago) e previsto (inclui em aberto) e os lançamentos agrupados por data, com "Hoje" destacado.
- [ ] **USO-03**: Usuário pode registrar um lançamento rápido (FAB, foco no valor, só valor+categoria obrigatórios) com defaults (data=hoje, última conta/contexto, categoria provável por histórico do estabelecimento) e "salvar e criar outra"; atalhos de teclado no desktop.
- [x] **USO-04**: Usuário pode selecionar vários lançamentos e agir em lote (marcar pago, recategorizar, excluir) por uma barra flutuante que mostra a soma selecionada.
- [ ] **USO-05**: Usuário pode abrir um painel lateral (drawer) de detalhes do lançamento, com navegador de parcelas quando for parcelado, em vez de trocar de página.

### NEG — Empresa (Simples Nacional) — ❌ FORA DE ESCOPO (01/12/2026)

> **Empresa descontinuada.** O Duas Contas virou ferramenta **só de controle pessoal**. NEG-01/02/03 saem de escopo; a Empresa foi escondida da interface (passo imediato — quick task) e será removida de código/dados depois, com backup.

- [~] ~~**NEG-01**~~: contas a pagar/receber da Empresa — REMOVIDO (Empresa descontinuada).
- [~] ~~**NEG-02**~~: DAS real (faixas/RBT12/Fator R) — REMOVIDO (Empresa descontinuada).
- [~] ~~**NEG-03**~~: margem por canal — REMOVIDO (Empresa descontinuada).

### GER — Transversais e módulos

- [ ] **GER-01**: Usuário recebe toasts de sucesso no canto, pode ocultar todos os valores (olho) e vê tooltips nos botões só-ícone.
- [ ] **GER-02**: Usuário pode usar o app em modo escuro.
- [ ] **GER-03**: Usuário pode ver relatórios dedicados da Casa (gastos por categoria e entradas × saídas por período).
- [ ] **GER-04**: Usuário pode ver uma agenda/calendário de vencimentos (contas a pagar e receitas previstas) com marcar pago no item.
- [ ] **GER-05**: Usuário pode importar extratos CSV/OFX, usar tags/subcategorias nos lançamentos e consultar um registro de atividades (audit log) com o que mudou.

## v3.0 Milestone — Fidelidade visual (Organizze)

> **Decisão (08/12/2026):** o objetivo passou de "inspiração" para **fidelidade visual** ao Organizze — layout, densidade, composição, espaçamento e componentes IGUAIS, mudando SÓ: cores (azul + branco do Duas Contas, não o verde), fontes (Manrope/IBM Plex Mono) e nome/logo ("Duas Contas", nunca o do Organizze). Referência direta: os 97 prints em `docs/research/2026-12-01-organizze-mapeamento/prints/` + `GUIA-VISUAL-UI.md`. Onde a estrutura difere (abas Casa, Metas), aplica-se o MESMO padrão visual adaptado. Telas que o Organizze tem e nós não (Contas, Cartões, Tags, Conexão bancária, Investimentos, IA) NÃO são replicadas. App Casa-only; sem mudar cálculos/dados/schema (é 100% visual/layout). Mapeado para as Fases 27–31 (ver Traceability).

- [x] **VISFID-01**: Usuário vê o menu lateral e a barra superior fiéis ao Organizze — menu flutuante com grupos rotulados, cartão do usuário no rodapé, ícones alinhados; barra superior com saudação/período/ações (prints 01/92/95), nas cores azul/branco. → **Fase 27**
- [ ] **VISFID-02**: Usuário vê a tela de Lançamentos fiel — controles do topo em uma linha, filtros em chip bar único, lista limpa (sem cabeçalho de colunas), linhas leves com ícone redondo + status discreto, sem pílula "Casa", rodapé saldo/previsto (prints 04/21/38). → **Fase 28**
- [x] **VISFID-03**: Usuário vê a Visão Geral fiel — barra de resumo (receita/despesa + ações), cards em 2 colunas (masonry) colapsáveis, "maiores gastos" com gráfico rosca + lista com %, bloco de despesas a pagar/próximos vencimentos, muito respiro (prints 92/93), com o conteúdo da Casa. → **Fase 29**
- [x] **VISFID-04**: Usuário vê os componentes fiéis — modal de lançamento (segmented control, ação circular), drawer de detalhes e barra de ações em lote no padrão Organizze (prints 06/24/28). → **Fase 30**
- [x] **VISFID-05**: Usuário vê as demais telas (Metas, Contas fixas, Limites, Calendário, Relatório) no mesmo padrão visual fiel (prints 59–62 e relacionados). → **Fase 31**

## Out of Scope

| Feature | Motivo |
|---------|--------|
| App nativo iOS/Android | PWA é suficiente para uso pessoal; loja é overhead desnecessário |
| Login OAuth (Google/GitHub) | Uso pessoal; senha simples é suficiente |
| Emissão de NF-e | Fora do escopo de controle financeiro pessoal |
| Multi-empresa | Começa com uma empresa só; arquitetura permite evolução futura |
| Open Finance (Bacen) | 12–16 semanas de engenharia + certificação; CSV/OFX cobre a necessidade |
| Chat/comentários em lançamentos | Não é core; observação no lançamento basta |
| Telas do Organizze sem par no app (Contas, Cartões, Tags, Conexão bancária, Investimentos, IA) | v3.0 é fidelidade visual do que já existe (Casa-only); não se inventam telas novas |

## Traceability

| Requisito | Fase | Status |
|-----------|------|--------|
| AUTH-01 | Fase 1 | Pendente |
| AUTH-02 | Fase 1 | Pendente |
| AUTH-03 | Fase 8 | Pendente |
| LANC-01 | Fase 2 | Pendente |
| LANC-02 | Fase 2 | Pendente |
| LANC-03 | Fase 2 | Pendente |
| LANC-04 | Fase 2 | Pendente |
| LANC-05 | Fase 2 | Pendente |
| LANC-06 | Fase 2 | Pendente |
| LANC-07 | Fase 8 | Pendente |
| PLAN-01 | Fase 3 | Entregue |
| PLAN-02 | Fase 3 | Entregue |
| PLAN-03 | Fase 3 | Entregue |
| PLAN-04 | Fase 3 | Entregue |
| PLAN-05 | Fase 3 | Entregue |
| PLAN-06 | Fase 3 | Entregue |
| FIXA-01 | Fase 3 | Entregue |
| FIXA-02 | Fase 3 | Entregue |
| META-01 | Fase 3 | Entregue |
| META-02 | Fase 3 | Entregue |
| DASH-01 | Fase 2 | Pendente |
| DASH-02 | Fase 2 | Pendente |
| EMPF-01 | Fase 4 | Entregue |
| EMPF-02 | Fase 4 | Entregue |
| EMPF-03 | Fase 4 | Entregue |
| EMPF-04 | Fase 4 | Entregue |
| EMPF-05 | Fase 4 | Entregue |
| EMPF-06 | Fase 4 | Entregue |
| CHAN-01 | Fase 4 | Pendente |
| CHAN-02 | Fase 4 | Pendente |
| CHAN-03 | Fase 4 | Pendente |
| CHAN-04 | Fase 4 | Pendente |
| CHAN-05 | Fase 4 | Pendente |
| DIV-01 | Fase 4 | Pendente |
| DIV-02 | Fase 4 | Pendente |
| DIV-03 | Fase 4 | Pendente |
| DIV-04 | Fase 4 | Pendente |
| DIV-05 | Fase 4 | Pendente |
| DIV-06 | Fase 4 | Pendente |
| DASH-03 | Fase 4 | Pendente |
| DASH-04 | Fase 4 | Pendente |
| CAL-01 | Fase 5 | Pendente |
| CAL-02 | Fase 5 | Pendente |
| CAL-03 | Fase 5 | Pendente |
| CAL-04 | Fase 5 | Pendente |
| REL-01 | Fase 6 | Pendente |
| REL-02 | Fase 6 | Pendente |
| REL-03 | Fase 6 | Pendente |
| REL-04 | Fase 6 | Pendente |
| REL-05 | Fase 6 | Pendente |
| IMP-01 | Fase 7 | Pendente |
| IMP-02 | Fase 7 | Pendente |
| IMP-03 | Fase 7 | Pendente |
| IMP-04 | Fase 7 | Pendente |
| IMP-05 | Fase 7 | Pendente |
| IMP-06 | Fase 7 | Pendente |
| VIS-01 | Fase 15 | Pendente |
| VIS-02 | Fase 15 | Pendente |
| VIS-03 | Fase 16 | Pendente |
| VIS-04 | Fase 16 | Pendente |
| USO-01 | Fase 17 | Pendente |
| USO-02 | Fase 17 | Pendente |
| USO-03 | Fase 18 | Pendente |
| USO-04 | Fase 19 | Pendente |
| USO-05 | Fase 19 | Pendente |
| NEG-01 | Fase 20 | Pendente |
| NEG-02 | Fase 21 | Pendente |
| NEG-03 | Fase 21 | Pendente |
| GER-01 | Fase 22 | Pendente |
| GER-02 | Fase 23 | Pendente |
| GER-03 | Fase 24 | Pendente |
| GER-04 | Fase 25 | Pendente |
| GER-05 | Fase 26 | Pendente |
| VISFID-01 | Fase 27 | Pendente |
| VISFID-02 | Fase 28 | Pendente |
| VISFID-03 | Fase 29 | Concluído |
| VISFID-04 | Fase 30 | Concluído |
| VISFID-05 | Fase 31/32 | Concluído (visual; Calendário/Relatório adiados como features) |

**Coverage:**

- v1 requirements: 48 total → mapeados para fases 1–8: 48 ✓
- v2.0 requirements: 17 total (VIS 4 · USO 5 · NEG 3 · GER 5) → mapeados para fases 15–26: 17 ✓
- v3.0 requirements: 5 total (VISFID-01..05) → mapeados para fases 27–31 (1 requisito por fase): 5 ✓
- Não mapeados: 0 ✓

---
*Requirements defined: 28/10/2026*
*Last updated: 08/12/2026 — milestone v3.0 (Fidelidade visual Organizze) adicionado à traceability: VISFID-01→Fase 27, VISFID-02→Fase 28, VISFID-03→Fase 29, VISFID-04→Fase 30, VISFID-05→Fase 31 (5/5 mapeados, 1 requisito por fase, ordem Shell→Lançamentos→Visão Geral→Componentes→Demais telas). Fases iniciam em 27 para não colidir com 20–26 do v2.0.*
