# Phase 27 — UI-SPEC (design contract) — Shell fiel

**Status:** Approved (08/12/2026). Fidelidade ao Organizze (prints 01/92/95) em **azul/branco** + fontes do Duas Contas. Nome "Duas Contas" (nunca o logo/nome do Organizze). Mobile-first; ≥44px; pt-BR.

## Menu lateral (desktop lg+) — fiel ao print 01/95
- **Cartão flutuante** branco (`bg-card`), margem da borda, `rounded-sidebar`, altura total, sem borda à direita (já da Fase 15).
- **Topo:** "Duas Contas" (nome, peso semibold) + **botão de recolher** (ícone) à direita.
- **Grupos** com rótulo pequeno em maiúsculas, cinza (`text-text-secondary`), espaçados:
  - *Principal*: Visão geral · Lançamentos
  - *CASA*: Metas
  - *GERAL*: Calendário · Relatório mensal
- **Item:** ícone (esquerda) + rótulo; `rounded-item`; padding confortável; `min-h-[44px]`; hover `bg-bg` suave. **Ativo:** pílula `bg-casa-light` + `text-casa` (ícone e texto azuis).
- **Rodapé — cartão do usuário:** avatar circular (iniciais do email) + nome + email, num container arredondado discreto (`rounded-item`/`rounded-card`), separado por um respiro do menu.
- **Recolhido (print 95):** só ícones centralizados + o toggle no topo; rótulos somem. (À discrição desta fase.)

## Barra superior — fiel ao print 92
- Cartão flutuante (Fase 15), agora com conteúdo fiel: à esquerda **saudação** "Bom dia/Boa tarde/Boa noite, <primeiro nome>" + **"Período atual: <mês/ano>"** (separador discreto). À direita, espaço reservado (modo escuro na Trilha D).
- pt-BR; mês por extenso (ex.: "Dezembro 2026").

## Regras
- Só cores azul/branco + tinta-clara do contexto; nenhuma cor nova; fontes atuais. Nome/logo próprios.
- ≥44px nos itens/toggles; nenhuma rota/cálculo/dado/schema muda (é visual/layout).
- Não replicar itens que não existem (Contas/Cartões/Tags/Conexão/Investimentos/IA/Agenda).

## Fora do contrato (builder)
- Implementar o recolher nesta fase ou deixar anotado; formato do avatar/iniciais; derivação do período (mês corrente vs store); ajustes finos p/ casar com o print; evolução do BottomNav.

## Fora de escopo
Modo escuro; conteúdo das páginas; telas inexistentes do Organizze.
