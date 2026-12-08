# Phase 31 — UI-SPEC — Demais telas fiéis (Metas + Limites)

**Status:** Approved (08/12/2026). Fidelidade ao padrão Organizze (Limites: prints 60/61/62; Metas: padrão de cartão das fases anteriores) em **azul/branco** + fontes atuais; nome "Duas Contas". ≥44px; pt-BR (R$ 1.234,56, dd/mm/aaaa). Casa-only. SÓ apresentação — **nenhuma lógica/cálculo/dado/schema/action muda**. Escopo: só **Metas** e **Limites** (Contas fixas = Fase 32; Calendário/Relatório adiados como features).

## 1. Metas (`/metas` + `GoalCard`)
- **Header:** "CASA" (rótulo pequeno) + "Metas" — manter.
- **Section card** do grid, no padrão fiel (branco `rounded-card`, respiro generoso, sem sombra): título "Metas e reserva" + subtítulo discreto.
- **Grid** 1/2/3 colunas (mobile/md/lg) com **gap maior** (respiro).
- **GoalCard** elevado ao padrão fiel:
  - Cartão `rounded-card` com **padding maior** (p-6), hierarquia clara: **nome** destacado + selo "Concluída" discreto quando 100%.
  - **Guardado / meta** em rótulo cinza + valor **mono**.
  - **Barra de progresso** de largura total: azul (`--color-casa`), **verde** (`--color-positive`) quando concluída; trilho `bg-border`. Sem teto → trilho tracejado (como hoje).
  - "Guardar R$/mês até [mês/ano]" em texto discreto.
  - **Editar/Excluir** em ícone no hover (≥44px) — mantém (GoalSheet/DeleteEntityDialog).
- **"+ Nova meta"**: card dashed consistente (abre GoalSheet criação).

## 2. Limites (aba "Limites" → `TetosTabContent` + `CategoriaTetoList`)
- **Header da aba:** "Limites" + subtítulo + "Gerenciar categorias" (mantém).
- **Lista fiel ao "Limite de gastos"** (prints 60/61/62) — reescrever a APRESENTAÇÃO de `CategoriaTetoList`:
  - **Sem cara de planilha / sem moldura pesada.** Muito respiro entre linhas; divisória sutil ou só espaço (discrição).
  - **Cada categoria (linha):** **ícone redondo colorido** (reusa `CategoriaIcone`) + **nome** (cinza/legível) à esquerda; **barra de progresso de largura total** abaixo; à direita o **valor** — "gastei X de Y" quando há limite (mono), ou só o gasto quando não há — e o **editor inline** de limite (`InlineCategoriaTetoEditor`): **"+"/"Definir"** quando sem limite, **valor/lápis** quando com limite.
  - **Barra:** azul (`--color-casa`); **estourou** = âmbar (`--color-warning`) — como hoje. Opcional: % textual (discrição).
  - **Estado vazio** discreto (pt-BR).
- **Preservar `readOnly`** (uso na Visão Geral): sem editor inline, mantém ícone/nome/barra/valor. Não quebrar aquele uso.
- Opcional (discrição, só com dado já disponível): resumo "despesas Σgasto de Σlimite" no topo. Não inventar cálculo.

## Regras
- Só azul/branco + tinta-clara; nenhuma cor nova; fontes atuais; nome próprio. ≥44px; pt-BR.
- Reusa GoalCard/GoalSheet/DeleteEntityDialog, CategoriaTetoList/InlineCategoriaTetoEditor/CategoriaIcone, ManageCategoriesButton + actions. NÃO mudar lógica/cálculo/dado/schema/action. Testes de service/acompanhamento/goal não mudam.

## Fora do contrato (builder)
- Densidade/padding; ícone/emoji em Metas; % textual na barra; divisória vs. espaço nas linhas de Limites; resumo "despesas X de Y" (só com dado existente); layout mobile; tooltips.

## Fora de escopo
- Calendário e Relatório (features novas — adiadas); gráfico de previsão do Limite; modo escuro; contexto de empresa; mudança de lógica/dado.
