# Design — Casa em 3 blocos: Contas / Variável / Metas

**Data:** 30/11/2026
**Status:** Aprovado (modelo + mockup confirmados pelo Thaylan)
**Fase:** 12 (roadmap)
**Base:** `docs/research/2026-11-28-benchmark-detalhado/00-SINTESE-E-RECOMENDACOES.md` · mockup aprovado `.superpowers/brainstorm/.../casa-3blocos.html`

---

## 1. Intenção e o porquê

O app ficou confuso porque mistura **três coisas diferentes** num balde só de "categorias com teto": obrigações
fixas (aluguel, luz), gastos flexíveis do dia a dia (mercado, lazer) e poupança. O sintoma: "Definir teto de
Contas fixas" — que não faz sentido ("qual conta?"). A pesquisa de benchmark (Simplifi/Monarch) mostrou o
modelo certo, **subtrativo**, que bate com o jeito do Thaylan pensar. Esta fase reorganiza a Casa em **3 blocos
claros** com uma regra de ouro: **limite só existe no Variável.** É o que falta pra usar o app sem confusão.

## 2. Objetivos

- **Número de topo (fórmula única):** `Posso gastar = Renda do mês − Contas (pagas + a pagar) − Variável gasto − Metas`.
- **Três blocos separados na Casa:**
  - **📄 Contas** — obrigações (aluguel, luz, água, internet, cartão, parcelas): valor + vencimento + **pago/em aberto**; luz/água "a definir". **Sem limite.**
  - **🛒 Variável** — gasto do dia a dia por categoria (mercado, combustível, lazer, farmácia): **é o único lugar com "limite"** (semanal e/ou por categoria). Categoria sem limite mostra só o gasto.
  - **🎯 Metas** — reserva e caixinhas.
- **Classificação por tipo de categoria:** cada categoria da Casa é **Conta** ou **Variável**. Limites só em categorias **Variável**. Nunca mais aparece "definir limite" numa categoria de Conta.
- **Visão Geral só-leitura e limpa** (mockup aprovado): hero + 3 blocos; **cortar a duplicação "Gastos por semana"**; no máximo 1 gráfico. Editar continua em Lançamentos (Fase 11).
- **Microcopy:** "Definir teto" → "Definir limite de Mercado" (verbo + objeto). Vocabulário: **limite** (variável), **meta** (poupança).

## 3. Não-objetivos (fora desta fase)

- Lançamento rápido novo (FAB/teclado próprio/memória por estabelecimento) — fase futura (está na pesquisa).
- Calendário de vencimentos / lembretes push — Fase 5 (Calendário).
- Qualquer mudança no lado **Empresa** (contas a pagar/receber, DAS real, fluxo previsto×realizado) — fases futuras (pesquisa §4).
- Mudar a mecânica de "contas fixas gerando em aberto" (Fase 10) — continua; só é reenquadrada no bloco Contas.

## 4. Anti-objetivos

- Deixar "limite" aparecer em categoria de **Conta** (a confusão que estamos consertando).
- Perder funcionalidade das Fases 10/11 (status pago/em aberto, gerar mês, marcar pago, abas de edição).
- Quebrar o cálculo "posso gastar" (só o reorganizamos em 3 parcelas legíveis; o total não muda).
- Virar "lista tipo Notion" — a Visão Geral é visual.

## 5. Restrições

- Reaproveitar Fases 10/11: status/vencimento, ContasFixasBloco, limites por categoria (CategoryBudget), metas (Goal), hero "posso gastar", abas de Lançamentos.
- pt-BR; R$ 1.234,56; dd/mm/aaaa; centavos Int; formatação via `src/lib/format.ts`; mobile-first ≥44px.
- Casa = empresaId null. Migração **aditiva** (campo novo de tipo em Category); backup antes; DIRECT_URL/5432; nunca shadow-db no banco real.

## 6. Desenho decidido

### Dados (migração aditiva)
- `Category`: novo campo **`tipo` enum `CategoriaTipo { CONTA, VARIAVEL }`**, aplicável às categorias **da Casa** (empresaId null). Nullable ou com default `VARIAVEL`. Backfill sensato: "Contas fixas", "Cartão", "Parcelas" → `CONTA`; "Alimentação", "Combustível", "Lazer", "Farmácia", "Outros" → `VARIAVEL`. (Categorias de empresa: campo ignorado — o tipo é conceito da Casa; manter null/irrelevante lá.)
- **Limite (CategoryBudget) só é permitido em categoria `VARIAVEL`.** A UI de limites lista apenas categorias `VARIAVEL`; definir limite numa `CONTA` fica impossível (não aparece).

### Como cada bloco é alimentado
- **📄 Contas** = despesas da Casa que são obrigações: lançamentos gerados de conta fixa (Fase 10) + lançamentos **em aberto** (com vencimento) + lançamentos em **categoria `CONTA`**. Mostra por item (nome, vencimento, valor/"a definir", pílula de status). Subtotais pago / em aberto. **Sem barra de limite.**
- **🛒 Variável** = gasto por categoria `VARIAVEL` do mês. Categoria com limite → barra gasto/limite (verde/amarelo/vermelho + ritmo); sem limite → só o gasto. Inclui o acompanhamento semanal (teto R$ 500) reaproveitado.
- **🎯 Metas** = Goals, com barra de progresso.

### Cálculo (mesmo total, 3 parcelas legíveis)
- `Contas comprometido` = Σ despesas-conta pagas (amountCents) + Σ em aberto (amountCents ou estimatedCents).
- `Variável gasto` = Σ gasto `PAGO` das categorias `VARIAVEL`.
- `Metas` = **só acompanhamento** (TRAVADO com o Thaylan 30/11): NÃO descontam do "posso gastar"; aparecem apenas com barra de progresso. Você guarda quando sobra.
- `Posso gastar = Renda − Contas − Variável`. **Não muda o resultado da Fase 10**, só reparticiona os chips (Metas fica fora da subtração). Leitores de gasto real/semanal continuam `PAGO` (R-1 da Fase 10).

### Telas (upgrade da Fase 11)
- **Visão Geral** (só-leitura): hero + 3 blocos (Contas, Variável, Metas) + renda familiar + 1 gráfico. **Remover o bloco "gastos por semana" duplicado.** Links "Gerir contas" → aba Contas; "Definir limites" → aba Tetos (agora "Limites"); "Ver metas" → /metas.
- **Lançamentos › aba "Limites"** (hoje "Tetos & categorias"): lista **só categorias `VARIAVEL`** para definir limite; renomear para **"Limites"**; gerenciar categorias (incl. marcar tipo Conta/Variável) aqui.
- **Lançamentos › aba "Contas"**: inalterada na função (cadastrar fixas, gerar mês, marcar pago).

## 7. O que fica a critério do builder / a confirmar no planejamento

- Onde o usuário marca o **tipo** de uma categoria (no "Gerenciar categorias", na aba Limites).
- Nome final da aba: "Tetos & categorias" → **"Limites"** (ou "Limites & categorias").
- Exato backfill de tipos no seed/migração; comportamento de categorias novas (default `VARIAVEL`).
- Layout fino dos blocos e qual gráfico fica na Visão Geral.

## 8. Decisões travadas com o Thaylan
- 3 blocos **Contas / Variável / Metas**; **limite só no Variável** (regra de ouro).
- Classificação por **tipo de categoria (Conta/Variável)** — ideia aprovada.
- Hero "posso gastar"; Visão Geral só-leitura e **sem o "gastos por semana" duplicado**.
- Mockup `casa-3blocos.html` aprovado como direção visual.

---

*Nada é construído até a aprovação. Depois: UI-SPEC (refinar os 3 blocos) → plano → execução, uma fatia por vez. Migração aditiva de 1 campo (Category.tipo).*
