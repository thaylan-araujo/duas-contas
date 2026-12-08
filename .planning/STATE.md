---
gsd_state_version: 1.0
milestone: v2.0
milestone_name: — Cara nova + usabilidade
current_phase: 19
status: in_progress
stopped_at: 19-01 completo (seleção em massa — soma pura + services/actions de lote escopados por userId)
last_updated: "2026-12-08T09:26:22.900Z"
last_activity: 2026-12-01
last_activity_desc: Roadmap do milestone v2.0 criado (Fases 15–26, 17/17 requisitos v2.0 mapeados)
progress:
  total_phases: 27
  completed_phases: 13
  total_plans: 44
  completed_plans: 43
  percent: 48
---

# Project State: Duas Contas

**Last updated:** 24/11/2026
**Session:** Phase 2 Plan 03 complete — pró-labore + gerenciamento de categorias entregue

---

## Project Reference

**Core Value:** A Casa e a Empresa nunca se misturam — dinheiro só passa de uma para outra como pró-labore, registrado como transferência explícita.

**Current Focus:** Milestone v2.0 — Cara nova + usabilidade (roadmap criado: Fases 15–26, trilhas A→B→C→D). Próximo: Phase 15 — Tokens de forma + layout flutuante.

---

## Current Position

Phase: 15 — Tokens de forma + layout flutuante (not started)
Plan: —
Status: Roadmap do v2.0 criado (12 fases: 15–26) — aguardando planejamento da Fase 15
Last activity: 2026-12-01 — Roadmap do milestone v2.0 criado (Fases 15–26, 17/17 requisitos v2.0 mapeados)

## Performance Metrics

| Metric | Value |
|--------|-------|
| Phases complete | 1/8 (Phase 1 ✓; Phase 2 ✓) |
| Plans complete | 6/6 (Phase 1: 2/2 ✓; Phase 2: 4/4 ✓) |
| Requirements delivered | 10/48 (AUTH-01, AUTH-02, LANC-01..06, DASH-01, DASH-02) |
| Build passing | PASS (tsc --noEmit clean, 2026-11-24) |

| Phase 02-core-crud P04 | 35 min | 2 tasks | 10 files |
| Phase 02-core-crud P03 | 32 min | 2 tasks | 8 files |
| Phase 15 P01 | 3min | 3 tasks | 4 files |
| Phase 17 P01 | 3min | 2 tasks | 2 files |
| Phase 17 P02 | ~5 min | 2 tasks | 2 files |
| Phase 18 P01 | ~4 min | 3 tasks | 6 files |
| Phase 19 P01 | ~4 min | 3 tasks | 5 files |

## Accumulated Context

### Key Decisions

| Decision | Rationale | Status |
|----------|-----------|--------|
| Supabase + Prisma desde a Fase 1 | Deploy online na Vercel desde o início; evita migração posterior | Confirmed |
| Next.js 15 App Router + TypeScript | Base única para telas e servidor; suporte nativo Vercel | Confirmed |
| PWA via @serwist/next | Mobile sem publicar em loja; custo zero | Confirmed |
| Valores em centavos como Int (não Float) | Aritmética exata sem drift de arredondamento | Confirmed |
| DATABASE_URL porta 6543 com pgbouncer=true; DIRECT_URL porta 5432 | Previne crash de prepared statement no Supabase pooler | Confirmed |
| Datas como DATE no Postgres, parsear com date-fns formato explícito | Previne deslocamento de timezone | Confirmed |
| `formatBRL()` e `formatDate()` como utilitários únicos | Previne erros de hydration no SSR | Confirmed |
| TransactionRow/TransactionList como client components | Click handlers e state requerem runtime cliente; dados carregados pelo Server Component page.tsx | Confirmed |
| NewTransactionButton extraído como client component | page.tsx permanece Server Component; thin wrapper gerencia open state do Sheet | Confirmed |
| loadDashboardData usa Promise.all | Fetches paralelos reduzem latência do dashboard 3x vs sequencial | Confirmed |
| getOrCreateMonthlyBudget faz upsert no primeiro acesso | MonthlyBudget sempre existe quando DashboardCards renderiza (D-04 fallback chain) | Confirmed |
| WeeklyBarChart exibe Skeleton quando todos os buckets são zero | Evita gráfico Recharts vazio em conta nova | Confirmed |
| Fase 14-02: parcelaAtual é campo SÓ-formulário (useState), fora do Zod schema | Não vaza coluna inexistente ao Prisma (T-14-04); parcelaInicioMonth derivado no submit | Confirmed |
| Fase 14-02: input "parcela atual (X)" → parcelaInicioMonth via inicioDaParcelaAtual (date-fns) | Elimina erro de digitar o mês da 1ª parcela; helper puro testado (virada de ano + identidade) | Confirmed |

### Architecture Notes

- Feature-per-route com colocation: cada tela tem `_components/`, `_lib/` (actions, services, schemas, loaders)
- Prisma client como singleton em `globalThis` (`lib/prisma.ts`)
- Supabase Auth via `@supabase/ssr` (substitui `auth-helpers-nextjs` depreciado)
- Server Actions finas: parse Zod → chama service → `revalidatePath`
- Lógica de negócio em `*.service.ts` (TypeScript puro, testável)
- Zustand store: `contaAtiva` (casa/empresa) + `mesSelecionado` persistidos em localStorage
- Design: fundo #F3F5F7, cartões brancos, azul Casa #1D4ED8, laranja Empresa #B45309, fontes Manrope + IBM Plex Mono

### Research Flags (to address during planning)

- **Phase 4**: Algoritmo de lag de pagamento Shopee (~30 dias); decidir "comissões geradas" vs "comissões recebidas" antes de planejar
- **Phase 5**: Spike de VAPID key + eventos push Serwist no Next.js App Router antes de planejar
- **Phase 7**: Validar parser OFX contra arquivos reais de exportação Itaú/Bradesco/Nubank antes de planejar

### Open Questions

- Prisma `Int` vs `Decimal` para centavos: resolver na Fase 1 (recomendação: `Int` — aritmética mais simples, sem dependência Decimal.js)
- UX de entrada do valor mensal do DAS: decidir na Fase 5 (push notification, modal no login, evento no calendário)

### Blockers

None.

### Todos

- [x] Planejamento da Fase 1 concluído
- [x] Executar a Fase 1 com `/gsd-execute-phase 1`
- [x] Verificação humana na Vercel (login, sessão, mobile nav) — aprovado 23/11/2026
- [ ] Configurar secret `VERCEL_URL` no GitHub Actions (pode fazer a qualquer momento)
- [ ] `/gsd-plan-phase 2`

---

## Session Continuity

**Last session:** 2026-12-08T09:26:22.893Z
**Stopped at:** 17-02 código completo (Tasks 1-2); Task 3 checkpoint visual pendente
**Resume file:** None

**To resume this project:**

1. Fase 2 completa — iniciar Fase 3 com `/gsd-execute-phase 3`
2. Ou verificar o app na Vercel: testar pró-labore e gerenciamento de categorias

**Critical files:**

- `.planning/PROJECT.md` — contexto do projeto e decisões arquiteturais
- `.planning/REQUIREMENTS.md` — todos os requisitos v1 com traceabilidade
- `.planning/ROADMAP.md` — fases, critérios de sucesso e cobertura
- `spec.md` — fonte de verdade das regras de negócio
- `design/telas-duas-contas.pdf` — telas de referência visual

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

*Last activity: 2026-12-01 - Completed quick task 261201-mj6: Marcar pago na lista de Lançamentos*

---

## Decisions

- [Phase ?]: PRO_LABORE_SENTINEL string in Tipo Select — avoids polluting Prisma TransactionType enum; pró-labore is a UI composite operation not a DB type
- [Phase ?]: ManageCategoriesButton client wrapper — keeps page.tsx as Server Component, same pattern as NewTransactionButton
- [Phase ?]: deleteCategoryService checks transaction.count before delete — throws descriptive error with count, never cascades (D-08)
- [Phase ?]: 17-01: filtrarLancamentos pura (E lógico, neutros nao filtram, busca case-insensitive em description)
- [Phase ?]: 17-02: shadcn Select para Tipo/Categoria/Status; estado de filtro só local (não URL); FILTROS_NEUTROS/temFiltroAtivo exportados do FilterBar
- [Phase 18]: 18-01: parseBRLInput extraído VERBATIM do TransactionSheet para _lib/valor.ts (puro, compartilhável pelo futuro QuickAddSheet)
- [Phase 18]: 18-01: memória por estabelecimento SEM IA — categoriaProvavel por contagem de frequência (desempate = primeiro a liderar); getHistoricoCategoriasCasa lê Casa (empresaId null, últimos 6 meses) com select leve
