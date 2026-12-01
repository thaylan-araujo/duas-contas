---
gsd_state_version: 1.0
milestone: v1.0
milestone_name: milestone
status: executing
stopped_at: Phase 4 COMPLETE — multi-empresa (fundação + P&L + pró-labore→renda familiar + consolidado+projeção), human-verified
last_updated: "2026-12-01T17:15:32.218Z"
progress:
  total_phases: 15
  completed_phases: 9
  total_plans: 31
  completed_plans: 31
  percent: 60
---

# Project State: Duas Contas

**Last updated:** 24/11/2026
**Session:** Phase 2 Plan 03 complete — pró-labore + gerenciamento de categorias entregue

---

## Project Reference

**Core Value:** A Casa e a Empresa nunca se misturam — dinheiro só passa de uma para outra como pró-labore, registrado como transferência explícita.

**Current Focus:** Phase 4 — Empresas (multi) e Renda Familiar

---

## Current Position

**Active Phase:** Phase 2 — Core CRUD (complete)
**Active Plan:** All 4 plans complete
**Status:** Executing Phase 4

```
Progress: [██████████] 100% — [ Phase 1✓][ Phase 2✓ (all plans)][ Phase 3 ][ Phase 4 ][ Phase 5 ][ Phase 6 ][ Phase 7 ][ Phase 8 ]
```

**Plans complete (Phase 2):** 02-01 ✓, 02-02 ✓, 02-03 ✓, 02-04 ✓
**Requirements delivered:** LANC-01 ✓, LANC-02 ✓, LANC-03 ✓, LANC-04 ✓, LANC-05 ✓, LANC-06 ✓, DASH-01 ✓, DASH-02 ✓ (AUTH-01, AUTH-02 previously)

---

## Performance Metrics

| Metric | Value |
|--------|-------|
| Phases complete | 1/8 (Phase 1 ✓; Phase 2 ✓) |
| Plans complete | 6/6 (Phase 1: 2/2 ✓; Phase 2: 4/4 ✓) |
| Requirements delivered | 10/48 (AUTH-01, AUTH-02, LANC-01..06, DASH-01, DASH-02) |
| Build passing | PASS (tsc --noEmit clean, 2026-11-24) |

| Phase 02-core-crud P04 | 35 min | 2 tasks | 10 files |
| Phase 02-core-crud P03 | 32 min | 2 tasks | 8 files |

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

**Last session:** 2026-12-01T17:15:32.211Z
**Stopped at:** Phase 4 COMPLETE — multi-empresa (fundação + P&L + pró-labore→renda familiar + consolidado+projeção), human-verified
**Resume file:** .planning/phases/04d-consolidado-projecao/04d-04-SUMMARY.md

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

*Last activity: 2026-12-01 - Completed quick task 261201-mj6: Marcar pago na lista de Lançamentos*

---

## Decisions

- [Phase ?]: PRO_LABORE_SENTINEL string in Tipo Select — avoids polluting Prisma TransactionType enum; pró-labore is a UI composite operation not a DB type
- [Phase ?]: ManageCategoriesButton client wrapper — keeps page.tsx as Server Component, same pattern as NewTransactionButton
- [Phase ?]: deleteCategoryService checks transaction.count before delete — throws descriptive error with count, never cascades (D-08)
