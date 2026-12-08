# Phase 31 — Demais telas fiéis (Metas + Limites) — Context

**Gathered:** 2026-12-08
**Status:** Ready for planning

<domain>
## Phase Boundary
Última tela da fidelidade visual (Shell→Lançamentos→Visão Geral→Componentes→**Demais**). Deixa **Metas** e **Limites** fiéis ao padrão Organizze em **azul/branco** + fontes atuais. App Casa-only. Só apresentação/layout — **nenhuma lógica/cálculo/dado/schema/action muda**. Requisito: VISFID-05 (parte visual restante; Contas fixas já coberta na Fase 32).

**Decisão de escopo (08/12/2026):** das 5 telas que VISFID-05 listava, só **Metas** e **Limites** existem e recebem fidelidade visual aqui. **Contas fixas** já foi feita (Fase 32). **Calendário** e **Relatório** são telas VAZIAS ("em breve") — construí-las é FEATURE NOVA (dados/cálculo/gráficos), fora do escopo "só visual" da v3.0; ficam **adiadas** e **mantidas com "em breve" no menu** (decisão do usuário). Não são tocadas nesta fase.

**Telas desta fase:**
1. **Metas** (`/metas`) — grid de cartões de meta (nome · guardado/meta · barra de progresso · "guardar R$/mês até [mês]") + card "+ Nova meta" (dashed). Hoje já é cartão, mas "cru": padding pequeno, hierarquia fraca. O Organizze NÃO tem Metas → aplica-se o MESMO padrão de cartão das fases anteriores (respiro, raio, hierarquia, barra azul).
2. **Limites** (aba "Limites" em Lançamentos → `TetosTabContent` + `CategoriaTetoList` + `InlineCategoriaTetoEditor`) — lista de categorias VARIAVEL com "gastei X de Y" + barra + editor inline de limite. Alvo: fiel ao "Limite de gastos" do Organizze (prints 60/61/62): **ícone redondo colorido da categoria + nome + barra de progresso de largura total + valor/"+" para definir inline**, muito respiro, sem cara de planilha.

**Inclui (VISFID-05 visual):** polimento visual fiel de Metas e Limites, mantendo 100% dos fluxos (editar/excluir meta; definir/limpar limite inline; gerenciar categorias).

**NÃO inclui (fora):**
- Qualquer mudança de lógica/cálculo/dado/schema/action.
- Construir Calendário/Relatório (features novas — adiadas).
- Resumo "despesas X de Y"/gráfico de previsão do topo do print 60 se exigir novo cálculo (opcional/discrição apenas com dado já disponível).
- Modo escuro; contexto de empresa.
</domain>

<decisions>
## Implementation Decisions
- **Fidelidade de layout, cor nossa:** azul `--color-casa`/`casa-light` (onde o Organizze usa verde), branco/`--color-bg`/`--color-card`, tinta-clara, cinza. Sem cor nova. Nome próprio.
- **Metas (GoalCard + metas/page):** manter o grid de cartões; elevar ao padrão fiel — mais respiro (p-6), raio `rounded-card`, hierarquia clara (nome destacado, valores mono, rótulos cinza), barra de progresso azul (verde quando concluída, como hoje), selo "Concluída" discreto, editar/excluir em ícone no hover (já é assim). Card "+ Nova meta" dashed consistente. Sem gráfico novo.
- **Limites (CategoriaTetoList):** reescrever a APRESENTAÇÃO da lista no padrão print 60/61/62 — cada categoria = **ícone redondo** (reusa `CategoriaIcone`) + **nome** + **barra de progresso de largura total** + à direita **"gastei X de Y"** (ou só gasto quando sem limite) e o **editor inline de limite** (reusa `InlineCategoriaTetoEditor`; "+" quando sem limite, lápis/valor quando com limite). Muito respiro entre linhas; sem moldura pesada de "planilha". Barra azul; estourou = âmbar (`--color-warning`) como hoje.
  - **Atenção (compartilhado):** `CategoriaTetoList` também é usada na Visão Geral em `readOnly`. A reescrita visual deve preservar o modo `readOnly` (sem editor) e não quebrar aquele uso.
- **Preservar fluxos:** GoalSheet/DeleteEntityDialog (metas), InlineCategoriaTetoEditor + actions de limite, ManageCategoriesButton. Nada de lógica/dado novo.

### Claude's Discretion
- Densidade/padding exatos; se Metas ganha um ícone/emoji ou fica só texto; se a barra de Limites mostra % textual; se adiciona o resumo "despesas X de Y" no topo (só se usar dado já disponível, sem novo cálculo); se as linhas de Limites têm divisória sutil ou só espaço; layout mobile; tooltips.
</decisions>

<canonical_refs>
- Prints: `docs/research/2026-12-01-organizze-mapeamento/prints/{60,61,62}*.jpg` (Limite de gastos). Metas não tem print (padrão de cartão das Fases 27/29).
- `GUIA-VISUAL-UI.md` (cartões §3, listas §4, tokens de forma §6) + padrões fiéis das Fases 27/28/29/30.
- `31-UI-SPEC.md`.
</canonical_refs>

<code_context>
- `src/app/(authed)/metas/page.tsx` — header + section card do grid de metas.
- `src/app/(authed)/contas-fixas/_components/GoalCard.tsx` — cartão de meta (Client; editar/excluir já em ícone no hover).
- `src/app/(authed)/lancamentos/_components/TetosTabContent.tsx` — header da aba Limites + ManageCategoriesButton + CategoriaTetoList.
- `src/app/(authed)/planejamento/_components/CategoriaTetoList.tsx` — lista de categorias (SERVER; COMPARTILHADA com Visão Geral readOnly — preservar).
- `src/app/(authed)/planejamento/_components/InlineCategoriaTetoEditor.tsx` — editor inline do limite (Client) — reusar.
- `src/app/(authed)/lancamentos/_components/CategoriaIcone.tsx` — ícone redondo da categoria — reusar na lista de Limites.
- Reusa GoalSheet/DeleteEntityDialog/ManageCategoriesButton/actions existentes. NÃO mudar lógica/dado/schema.
- Verificação: build + vitest verdes (testes de service/acompanhamento/goal intactos — é só apresentação).
</code_context>

<deferred>
Calendário e Relatório (features novas — construir depois, fora da fidelidade visual); resumo/gráfico de previsão do topo do Limite de gastos se exigir cálculo novo; modo escuro; contexto de empresa.
</deferred>

---
*Phase: 31 — Demais telas fiéis (Metas + Limites)*
