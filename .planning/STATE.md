---
gsd_state_version: 1.0
milestone: v3.0
milestone_name: — Fidelidade visual
current_phase: 28
current_phase_name: Organizze
status: In Progress
stopped_at: Completed 28-02-PLAN.md (filtros em chip bar único) — falta 28-03
last_updated: "2026-12-09T18:28:27.573Z"
last_activity: 2026-12-08
last_activity_desc: Executada a Fatia 2 da Fase 28 (FilterBar como chip bar único)
progress:
  total_phases: 35
  completed_phases: 20
  total_plans: 68
  completed_plans: 65
  percent: 57
---

# Project State: Duas Contas

**Last updated:** 08/12/2026
**Session:** Roadmap do milestone v3.0 (Fidelidade visual Organizze) criado — Fases 27–31 apendadas

---

## Project Reference

**Core Value:** A Casa e a Empresa nunca se misturam — dinheiro só passa de uma para outra como pró-labore, registrado como transferência explícita.

**Current Focus:** Milestone v3.0 — Fidelidade visual (Organizze). Roadmap criado: Fases 27–31, ordem obrigatória Shell → Lançamentos → Visão Geral → Componentes → Demais telas. Objetivo: layout/densidade/composição/componentes IGUAIS ao Organizze, mudando só cores (azul/branco), fontes (Manrope/IBM Plex Mono) e nome/logo. App Casa-only; sem mudar cálculos/dados/schema. Próximo: planejar a Phase 27 (Shell fiel) com `/gsd-plan-phase 27`.

---

## Current Position

Phase: 28 — Lançamentos fiel (Organizze) — EM ANDAMENTO
Plan: 28-01 e 28-02 concluídos (controles do topo + filtros em chip bar único); falta 28-03
Status: 28-02 executada — FilterBar vira chip bar único (fiel prints 04/38); build + vitest (417) verdes; VISFID-02 parcial
Last activity: 2026-12-08 — Executada a Fatia 2 da Fase 28 (FilterBar como chip bar único)

## Performance Metrics

| Metric | Value |
|--------|-------|
| v3.0 fases | 1/5 (27 completa) |
| v3.0 planos | 2/2 na Fase 27 (27-01 + 27-02 ok) |
| Build passing | PASS (último verde em 2026-12-08) |

| Phase 02-core-crud P04 | 35 min | 2 tasks | 10 files |
| Phase 02-core-crud P03 | 32 min | 2 tasks | 8 files |
| Phase 15 P01 | 3min | 3 tasks | 4 files |
| Phase 17 P01 | 3min | 2 tasks | 2 files |
| Phase 17 P02 | ~5 min | 2 tasks | 2 files |
| Phase 18 P01 | ~4 min | 3 tasks | 6 files |
| Phase 19 P01 | ~4 min | 3 tasks | 5 files |
| Phase 27 P01 | ~5 min | 2 tasks | 4 files |
| Phase 27 P02 | ~8 min | 2 tasks | 2 files |

## Accumulated Context

### Key Decisions

| Decision | Rationale | Status |
|----------|-----------|--------|
| v3.0 = fidelidade visual (não inspiração) ao Organizze | Layout/densidade/composição/componentes IGUAIS; só cores (azul/branco), fontes (Manrope/IBM Plex Mono) e nome/logo mudam | Confirmed (08/12/2026) |
| Fases v3.0 iniciam em 27 | Evita colisão com 20–26 (v2.0); 1–26 preservadas intactas | Confirmed (08/12/2026) |
| Ordem obrigatória Shell→Lançamentos→Visão Geral→Componentes→Demais telas | Shell é a moldura de tudo; cada tela depende do shell fiel | Confirmed (08/12/2026) |
| Não replicar telas ausentes do app (Contas/Cartões/Tags/Conexão/Investimentos/IA) | v3.0 é fidelidade do que já existe (Casa-only); não se inventam telas | Confirmed (08/12/2026) |
| v3.0 não muda cálculos/dados/schema | É 100% visual/layout; reaproveita serviços e loaders existentes | Confirmed (08/12/2026) |
| Supabase + Prisma desde a Fase 1 | Deploy online na Vercel desde o início; evita migração posterior | Confirmed |
| Next.js 15 App Router + TypeScript | Base única para telas e servidor; suporte nativo Vercel | Confirmed |
| PWA via @serwist/next | Mobile sem publicar em loja; custo zero | Confirmed |
| Valores em centavos como Int (não Float) | Aritmética exata sem drift de arredondamento | Confirmed |
| DATABASE_URL porta 6543 com pgbouncer=true; DIRECT_URL porta 5432 | Previne crash de prepared statement no Supabase pooler | Confirmed |
| Datas como DATE no Postgres, parsear com date-fns formato explícito | Previne deslocamento de timezone | Confirmed |
| `formatBRL()` e `formatDate()` como utilitários únicos | Previne erros de hydration no SSR | Confirmed |

### Architecture Notes

- Feature-per-route com colocation: cada tela tem `_components/`, `_lib/` (actions, services, schemas, loaders)
- Prisma client como singleton em `globalThis` (`lib/prisma.ts`)
- Supabase Auth via `@supabase/ssr` (substitui `auth-helpers-nextjs` depreciado)
- Server Actions finas: parse Zod → chama service → `revalidatePath`
- Lógica de negócio em `*.service.ts` (TypeScript puro, testável)
- Zustand store: `contaAtiva` (casa/empresa) + `mesSelecionado` persistidos em localStorage
- Design: fundo #F3F5F7, cartões brancos, azul Casa #1D4ED8, laranja Empresa #B45309, fontes Manrope + IBM Plex Mono
- Shell flutuante já existe desde a Fase 15 (menu lateral cartão sem border-r, barra superior em cartão); v3.0 o eleva à fidelidade do Organizze
- Lista em cartão único + rodapé Saldo×Previsto + filtros/busca já existem (Fases 16–17); drawer + barra de lote iniciados (Fase 19)

### Research Flags (to address during planning)

- **Fase 27–31 (v3.0)**: ao planejar cada fase, abrir os prints citados no ROADMAP (pasta `docs/research/2026-12-01-organizze-mapeamento/prints/`) e o `GUIA-VISUAL-UI.md` + `MAPEAMENTO-ORGANIZZE.md`; reaproveitar componentes já construídos (shell Fase 15, lista Fases 16–17, drawer/lote Fase 19) em vez de recriar
- **Fase 29**: "maiores gastos" usa gráfico rosca (recharts) — wrap em client component; conferir paleta de categorias do Duas Contas no lugar do verde
- **Fase 31**: Metas/Contas fixas/Limites/Calendário/Relatório ainda têm placeholders em algumas rotas — conferir estado real antes de planejar

### Open Questions

- Fonte dos números na barra de resumo/rosca: confirmar que loaders da Casa (posso gastar, 3 blocos, contas fixas em aberto) já entregam os dados — v3.0 não deve criar cálculo novo
- Nome exibido do usuário / período na barra superior: confirmar origem do dado (sessão Supabase + mesSelecionado)

### Blockers

None.

### Todos

- [x] Criar roadmap do milestone v3.0 (Fases 27–31)
- [ ] `/gsd-plan-phase 27` — Shell fiel (menu lateral + barra superior)
- [ ] Após 27: `/gsd-plan-phase 28` — Lançamentos fiel

---

## Session Continuity

**Last session:** 2026-12-09T18:28:27.543Z
**Stopped at:** Roadmap v3.0 criado (Fases 27–31 apendadas; VISFID-01..05 mapeados)
**Resume file:** None

**To resume this project:**

1. Milestone v3.0 em planejamento — iniciar pela Fase 27 com `/gsd-plan-phase 27`
2. Referência visual: `docs/research/2026-12-01-organizze-mapeamento/prints/` + `GUIA-VISUAL-UI.md` + `MAPEAMENTO-ORGANIZZE.md`

**Critical files:**

- `.planning/PROJECT.md` — contexto do projeto e decisões arquiteturais (seção "Current Milestone: v3.0")
- `.planning/REQUIREMENTS.md` — requisitos v3.0 (VISFID-01..05) + traceability
- `.planning/ROADMAP.md` — Fases 27–31 (detalhe + critérios + prints de referência)
- `docs/research/2026-12-01-organizze-mapeamento/GUIA-VISUAL-UI.md` — tokens e de-para visual
- `docs/research/2026-12-01-organizze-mapeamento/MAPEAMENTO-ORGANIZZE.md` — mapeamento tela a tela
- `spec.md` — fonte de verdade das regras de negócio

---

*State initialized: 28/10/2026*

## Quick Tasks Completed

| # | Description | Date | Commit | Directory |
|---|-------------|------|--------|-----------|
| 261201-mj6 | Marcar pago na lista de Lançamentos (selo em aberto + botão marcar pago) | 2026-12-01 | ed97916 | [261201-mj6-marcar-pago-na-lista-de-lan-amentos-selo](./quick/261201-mj6-marcar-pago-na-lista-de-lan-amentos-selo/) |
| 261207-klo | Esconder Empresa da interface (app só pessoal / Casa) | 2026-12-07 | bb64802 | [261207-klo-esconder-empresa-da-interface-app-s-pess](./quick/261207-klo-esconder-empresa-da-interface-app-s-pess/) |
| 261207-sb1 | Tirar contas fixas do gráfico semanal (só variável) | 2026-12-07 | e67b347 | [261207-sb1-tirar-contas-fixas-do-gr-fico-semanal-s-](./quick/261207-sb1-tirar-contas-fixas-do-gr-fico-semanal-s-/) |
| 261207-t0c | Semanal correto: getCasaWeeklyTransactions só variável (corrige a função que alimenta o gráfico) | 2026-12-07 | d255ff6 | [261207-t0c-semanal-correto-getcasaweeklytransaction](./quick/261207-t0c-semanal-correto-getcasaweeklytransaction/) |
| 261207-tle | Raiz / redireciona para /visao-geral (sem tela branca) | 2026-12-07 | 9566dec | [261207-tle-raiz-redireciona-para-visao-geral](./quick/261207-tle-raiz-redireciona-para-visao-geral/) |
| 261208-8bg | FAB de lançamento rápido global no shell (todas as telas) | 2026-12-08 | 4639b3a | [261208-8bg-fab-lan-amento-r-pido-global-no-shell](./quick/261208-8bg-fab-lan-amento-r-pido-global-no-shell/) |
| 261208-c7i | Clique na linha de desktop abre o drawer (fix Fase 19) | 2026-12-08 | 88dcf0c | [261208-c7i-clique-na-linha-de-desktop-abre-o-drawer](./quick/261208-c7i-clique-na-linha-de-desktop-abre-o-drawer/) |
| 261208-fbi | Aba Contas fixas vira só cadastro (tira a lista do mês duplicada) | 2026-12-08 | 075e116 | [261208-fbi-aba-contas-fixas-s-cadastro-tira-lista-d](./quick/261208-fbi-aba-contas-fixas-s-cadastro-tira-lista-d/) |
| 261208-ief | Visão Geral: contas fixas vira prévia + "Ver todas" em modal | 2026-12-08 | 1e491d1 | [261208-ief-contas-fixas-na-visao-geral-previa-ver-m](./quick/261208-ief-contas-fixas-na-visao-geral-previa-ver-m/) |
| 261208-ls5 | Rebrand Organiza+ (paleta, fontes Inter/Montserrat, logo, ícones, nome) | 2026-12-08 | 1313c35 | [261208-ls5-rebrand-organiza-cores-fontes-logo-e-nom](./quick/261208-ls5-rebrand-organiza-cores-fontes-logo-e-nom/) |
| 261209-j5u | Tela "A pagar" (Casa): pago × a pagar no mês + lista por vencimento + item de menu | 2026-12-09 | 9152f49 | [261209-j5u-criar-tela-a-pagar-casa-pago-x-a-pagar-l](./quick/261209-j5u-criar-tela-a-pagar-casa-pago-x-a-pagar-l/) |
| 261209-jj4 | Alertas de limite: cor nas categorias (80%/100%) + card "Atenção aos limites" na Visão Geral | 2026-12-09 | 74d7430 | [261209-jj4-alertas-de-limite-cor-nas-categorias-80-](./quick/261209-jj4-alertas-de-limite-cor-nas-categorias-80-/) |
| 261209-ju7 | Projeção de fechamento do mês: card "Projeção do mês" na Visão Geral (Casa) | 2026-12-09 | 55a5327 | [261209-ju7-projecao-de-fechamento-do-mes-card-na-vi](./quick/261209-ju7-projecao-de-fechamento-do-mes-card-na-vi/) |
| 261209-lui | Limites: botão "Remover" visível + revalidar /limites + botões (pills) mais bonitos | 2026-12-09 | 4caadc5 | [261209-lui-limites-botao-remover-limite-revalidar-l](./quick/261209-lui-limites-botao-remover-limite-revalidar-l/) |
| 261209-m3e | Limites: prefixar "gastei" no valor quando sem limite (clareza gasto × limite) | 2026-12-09 | 895670e | [261209-m3e-limites-prefixar-gastei-no-valor-quando-](./quick/261209-m3e-limites-prefixar-gastei-no-valor-quando-/) |
| 261209-mjo | Relatório: comparativo mês atual × mês anterior (receita/despesa/saldo + variação por categoria) | 2026-12-09 | d062d88 | [261209-mjo-relatorio-bloco-de-comparacao-mes-atual-](./quick/261209-mjo-relatorio-bloco-de-comparacao-mes-atual-/) |
| 261209-nvq | Calendário de vencimentos (Casa): grade do mês + detalhe do dia + marcar pago | 2026-12-09 | 904b2f3 | [261209-nvq-calendario-de-vencimentos-grade-do-mes-c](./quick/261209-nvq-calendario-de-vencimentos-grade-do-mes-c/) |
| 261209-sre | Calendário: preencher a tela (largura total sem seleção + células maiores no desktop) | 2026-12-09 | 6d0f6b8 | [261209-sre-calendario-preencher-a-tela-largura-tota](./quick/261209-sre-calendario-preencher-a-tela-largura-tota/) |
| 261209-t4t | Metas melhoradas: faltam R$+%, 5 estados, ritmo (no ritmo/atrasada), último movimento, projeção | 2026-12-09 | e0f8067 | [261209-t4t-melhorar-metas-faltam-r-pct-estados-no-r](./quick/261209-t4t-melhorar-metas-faltam-r-pct-estados-no-r/) |
| 261209-tzf | Receitas recorrentes (junto c/ Contas fixas): campo direcao, geração ENTRADA já paga, seção própria | 2026-12-09 | e736da1 | [261209-tzf-receitas-recorrentes-junto-com-contas-fi](./quick/261209-tzf-receitas-recorrentes-junto-com-contas-fi/) |
| 261210-bzu | Lançamentos: cor do valor por situação (a pagar vermelho/pago cinza/receita verde) + seção "A pagar" no topo | 2026-12-10 | 4186757 | [261210-bzu-lancamentos-cor-do-valor-por-situacao-a-](./quick/261210-bzu-lancamentos-cor-do-valor-por-situacao-a-/) |

*Last activity: 2026-12-10 — Lançamentos: cor por situação + seção A pagar no topo (quick 261210-bzu)*

---

## Decisions

- [Phase ?]: PRO_LABORE_SENTINEL string in Tipo Select — avoids polluting Prisma TransactionType enum; pró-labore is a UI composite operation not a DB type
- [Phase ?]: ManageCategoriesButton client wrapper — keeps page.tsx as Server Component, same pattern as NewTransactionButton
- [Phase ?]: deleteCategoryService checks transaction.count before delete — throws descriptive error with count, never cascades (D-08)
- [Phase ?]: 17-01: filtrarLancamentos pura (E lógico, neutros nao filtram, busca case-insensitive em description)
- [Phase ?]: 17-02: shadcn Select para Tipo/Categoria/Status; estado de filtro só local (não URL); FILTROS_NEUTROS/temFiltroAtivo exportados do FilterBar
- [Phase 18]: 18-01: parseBRLInput extraído VERBATIM do TransactionSheet para _lib/valor.ts (puro, compartilhável pelo futuro QuickAddSheet)
- [Phase 18]: 18-01: memória por estabelecimento SEM IA — categoriaProvavel por contagem de frequência (desempate = primeiro a liderar); getHistoricoCategoriasCasa lê Casa (empresaId null, últimos 6 meses) com select leve
- [v3.0]: milestone de fidelidade visual (Fases 27–31); 1 requisito VISFID por fase; prints citados em cada fase do ROADMAP como referência direta
- [Phase 27]: 27-02: recolher do menu lateral (só-ícones, print 95) IMPLEMENTADO via useState (w-60↔w-[72px]) — não era bloqueante; cartão do usuário reutiliza obterIniciais/obterPrimeiroNome da Fatia 1
- [Phase ?]: Tela /a-pagar (Casa): somaFaltaPagar espelha computeComprometido; marcarPagoAction revalida /a-pagar
