# Phase 27 — Shell fiel (Organizze) — Context

**Gathered:** 2026-12-08
**Status:** Ready for planning

<domain>
## Phase Boundary
Primeira fase do milestone v3.0 (fidelidade visual). Deixa o **menu lateral** e a **barra superior** fiéis ao Organizze (layout/composição/densidade), em **azul/branco** (não o verde) e com o nome "Duas Contas". App Casa-only. Referência: prints **01** (menu expandido), **92** (dashboard+topo), **95** (menu recolhido) + `GUIA-VISUAL-UI.md` §3.

**Inclui (VISFID-01):**
- **Menu lateral** no padrão Organizze: cartão flutuante, **topo com o nome do app + botão de recolher**, **grupos rotulados** de navegação, **itens com ícone + rótulo** (ativo = pílula de tinta-clara do contexto), **cartão do usuário no rodapé** (avatar + nome + email). Recolhível para só ícones (print 95) — à discrição (bônus de fidelidade).
- **Barra superior** no padrão: **saudação** ("Bom dia/Boa tarde/Boa noite, <nome>") + **período atual** ("Período atual: <mês>"); lado direito reservado (modo escuro vem na Trilha D). Hoje mostra só "Duas Contas" — vira a barra fiel.

**NÃO inclui (fora):**
- Modo escuro (Fase 23). Replicar telas/itens que não temos (Contas/Cartões/Tags/Conexão/Investimentos/IA/Agenda-IA). Mudança de rota, cálculo, dado ou schema. O conteúdo das páginas (é a Fase 28+).
</domain>

<decisions>
## Implementation Decisions
- **Fidelidade de LAYOUT, cor nossa:** onde o Organizze usa verde/creme, usamos **branco/`--color-bg`/`--color-card`** e **azul (`--color-casa`)** como ação/ativo; tinta-clara ativa = `--color-casa-light`. Fontes Manrope/IBM Plex Mono. Sem token de cor novo.
- **Sidebar (`Sidebar.tsx`):** manter o cartão flutuante (Fase 15) e elevar à fidelidade: topo com "Duas Contas" + ícone de recolher; **grupos** com rótulo pequeno em maiúsculas (nossos grupos: Principal [Visão geral, Lançamentos] · CASA [Metas] · GERAL [Calendário, Relatório mensal]); item = ícone à esquerda + rótulo, `rounded-item`, ≥44px, hover suave; **ativo = pílula `bg-casa-light` + texto/ícone `text-casa`**. **Cartão do usuário no rodapé**: avatar circular (iniciais do email), nome e email, num container arredondado discreto. (Dados do usuário via Supabase — já disponível no shell.)
- **Recolher (print 95):** toggle que colapsa para só-ícones (centralizados) e expande. À discrição do builder — se couber no esforço, entra; senão, fica como melhoria anotada (não é critério bloqueante).
- **Barra superior (`layout.tsx` header):** vira a barra fiel — **saudação dependente da hora** + **período atual (mês selecionado/corrente)**. Lado direito reservado (placeholder para modo escuro). Reaproveita o cartão flutuante da Fase 15.
- **Mobile:** o BottomNav continua (padrão mobile), alinhado ao visual; a fidelidade do menu lateral é desktop (lg+). À discrição manter o BottomNav ou evoluí-lo.
- **Saudação/nome:** derivar o primeiro nome do email (ou "Olá") — sem campo novo de perfil. Saudação por faixa de hora (bom dia/boa tarde/boa noite).

### Claude's Discretion
- Implementar ou não o recolher (print 95) nesta fase.
- Formato exato do cartão do usuário e do avatar (iniciais).
- Como a barra superior deriva o período (mês corrente vs mês selecionado no store).
- Ajustes finos de espaçamento/raio para casar com o print.
</decisions>

<canonical_refs>
- Prints: `docs/research/2026-12-01-organizze-mapeamento/prints/{01,92,95}*.jpg`.
- `docs/research/2026-12-01-organizze-mapeamento/GUIA-VISUAL-UI.md` §3 (layout) + §2 (tokens medidos).
- `27-UI-SPEC.md`.
</canonical_refs>

<code_context>
- `src/app/(authed)/_components/Sidebar.tsx` — menu lateral (grupos, itens, ativo, cartão do usuário, recolher).
- `src/app/(authed)/layout.tsx` — barra superior (saudação + período); já é async e tem o userId (do FAB global).
- `src/app/(authed)/_components/BottomNav.tsx` — mobile (alinhar).
- `src/lib/supabase/server.ts` — user (email) para a saudação + cartão do usuário.
- `src/app/globals.css` — tokens existentes (cor/forma); sem token novo.
- Verificação: build + vitest; é visual/layout — nenhuma rota/dado/cálculo muda.
</code_context>

<deferred>
Modo escuro (Fase 23); conteúdo das páginas (Fases 28+); telas inexistentes do Organizze.
</deferred>

---
*Phase: 27 — Shell fiel*
