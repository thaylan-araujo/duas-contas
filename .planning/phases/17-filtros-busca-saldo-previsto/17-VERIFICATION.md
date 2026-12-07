---
phase: 17-filtros-busca-saldo-previsto
verified: 2026-12-07T20:18:00Z
status: passed
score: 10/10 must-haves verified
behavior_unverified: 0
overrides_applied: 0
human_checkpoint:
  item: "Verificação visual em produção (filtros/busca/Limpar + rodapé filtrado + ≥44px mobile)"
  resolved_by: user
  resolved_at: 2026-12-07
  outcome: approved
---

# Phase 17: Filtros, busca e rodapé Saldo×Previsto — Verification Report

**Phase Goal:** Usuário consegue achar lançamentos rapidamente (filtros + busca) e bater o olho no realizado versus o previsto do mês, com a lista agrupada por dia.
**Verified:** 2026-12-07T20:18:00Z
**Status:** passed
**Re-verification:** No — initial verification

## Goal Achievement

### Observable Truths

#### ROADMAP Success Criteria (contract)

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| SC1 | Filtrar a lista por tipo, categoria e status + buscar por texto na descrição | ✓ VERIFIED | `filtrarLancamentos` (lista-visual.ts:119-132) aplica os 4 critérios com E lógico; FilterBar.tsx expõe busca + 3 Selects; tests A–E passam |
| SC2 | Com filtro ativo, total filtrado + botão "Limpar" | ✓ VERIFIED | `rodapeTotais` usa `calcularTotais(filtradas)` (TransactionList.tsx:88-90,139-154); botão "Limpar" renderizado só com `temFiltroAtivo` (FilterBar.tsx:131-140) |
| SC3 | Rodapé com saldo (realizado/pago) e previsto (inclui em aberto) no mesmo cartão | ✓ VERIFIED | `calcularTotais` (lista-visual.ts:89-100): saldo = Σ PAGO, previsto = Σ tudo; rodapé dentro do cartão em ambos os ramos; teste "calcularTotais" passa |
| SC4 | Lançamentos agrupados por data com cabeçalhos de dia e "Hoje" destacado | ✓ VERIFIED | `agruparPorData(filtradas)` + `ehHoje` (TransactionList.tsx:89,174-188,259-276); "Hoje" renderizado destacado; testes agruparPorData/ehHoje passam |

#### PLAN must_haves truths (17-01 + 17-02)

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | Filtrar por tipo devolve só os daquele tipo | ✓ VERIFIED | Test A (lista-visual.test.ts:211) verde |
| 2 | Filtrar por categoria devolve só os daquela categoria | ✓ VERIFIED | Test B (:219) verde |
| 3 | Filtrar por status devolve só os daquele status | ✓ VERIFIED | Test C (:227) verde |
| 4 | Busca por texto case-insensitive em description | ✓ VERIFIED | Test D (:237): 'LUZ' casa 'luz'; q vazia/espaços neutras |
| 5 | E lógico; filtro neutro não remove nada | ✓ VERIFIED | Test E/F/G (:261,273,284); pureza confirmada |
| 6 | Barra acima da lista com busca + Tipo + Categoria + Status | ✓ VERIFIED | FilterBar.tsx renderiza Input search + 3 Selects; render em ambos os ramos |
| 7 | Mudar filtro/busca → lista reduz instantâneo (cliente) | ✓ VERIFIED | Estado levantado em TransactionList (:61); `filtradas` recalculado no render; sem query/loader novos |
| 8 | Com filtro ativo aparece "Limpar" que zera tudo | ✓ VERIFIED | FilterBar.tsx:131-140 `onClick={() => onChange(FILTROS_NEUTROS)}` |
| 9 | Rodapé reflete conjunto FILTRADO; sem filtro idêntico à Fase 16 | ✓ VERIFIED | `calcularTotais(filtradas)` (:90); comentário confirma `filtradas === transactions` sem filtro |
| 10 | Lista filtrada agrupada por data + "Hoje"; "Nenhum lançamento com esses filtros" quando nada casa | ✓ VERIFIED | `agruparPorData(filtradas)` + `semResultadoFiltro`/`estadoVazioFiltrado` (:157,165-171) nos dois ramos |

**Score:** 10/10 truths verified (0 present, behavior-unverified)

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `src/app/(authed)/lancamentos/_lib/lista-visual.ts` | `filtrarLancamentos` pura + `FiltrosLista` | ✓ VERIFIED | Função pura (filter, não muta), genérico `Pick<LinhaLista> & {description}`; importada em TransactionList e test |
| `src/app/(authed)/lancamentos/_lib/lista-visual.test.ts` | Testes tipo/categoria/status/busca/combinação/neutro | ✓ VERIFIED | Casos A–G presentes; 329/329 suíte verde |
| `src/app/(authed)/lancamentos/_components/FilterBar.tsx` | Barra Tipo/Categoria/Status/busca/Limpar, ≥44px, Casa-only | ✓ VERIFIED | 143 linhas; todos controles `min-h-[44px]`; categorias filtradas `empresaId === null`; sem seletor de empresa |
| `src/app/(authed)/lancamentos/_components/TransactionList.tsx` | Estado de filtro + render/rodapé filtrados | ✓ VERIFIED | Importa e aplica `filtrarLancamentos`; agrupa/totaliza sobre `filtradas`; FilterBar nos dois ramos |

### Key Link Verification

| From | To | Via | Status | Details |
|------|-----|-----|--------|---------|
| lista-visual.test.ts | lista-visual.ts | import `filtrarLancamentos` | ✓ WIRED | import linha 11 do test; 329 testes verdes |
| TransactionList.tsx | lista-visual.ts | import + aplica `filtrarLancamentos` antes de agrupar/totalizar | ✓ WIRED | import :18; `filtradas = filtrarLancamentos(transactions, filtros)` :88 |
| TransactionList.tsx | FilterBar.tsx | render `<FilterBar>` com estado levantado | ✓ WIRED | import :13; `barraFiltros` render em mobile (:194) e desktop (:223) |

### Data-Flow Trace (Level 4)

| Artifact | Data Variable | Source | Produces Real Data | Status |
|----------|---------------|--------|--------------------|--------|
| FilterBar | `categorias` prop | page.tsx → `categories={categories}` → TransactionList → FilterBar | ✓ (categorias reais da Casa, filtradas empresaId null) | ✓ FLOWING |
| TransactionList | `filtradas` / rodapé | `transactions` de page.tsx filtradas por estado `filtros` | ✓ (lançamentos reais do mês) | ✓ FLOWING |

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| Testes de filtrarLancamentos existem e passam | `npx vitest run` | 329 passed (28 files) | ✓ PASS |
| Build de produção compila sem erro de tipo | `npm run build` | Compilou; rotas geradas | ✓ PASS |

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|-------------|-------------|-------------|--------|----------|
| USO-01 | 17-01, 17-02 | Filtrar por tipo/categoria/status + busca por texto | ✓ SATISFIED | filtrarLancamentos + FilterBar + wiring |
| USO-02 | 17-02 | Total filtrado + "Limpar"; rodapé Saldo×Previsto reflete filtro | ✓ SATISFIED | rodapeTotais(filtradas) + botão Limpar condicional |

### Anti-Patterns Found

Nenhum. As ocorrências de `TODOS`/`TODAS` nos arquivos são os valores-sentinela neutros dos filtros (semântica de negócio), não marcadores de dívida. Nenhum TODO/FIXME/XXX/HACK/PLACEHOLDER. TransactionList.tsx limpo.

### Scope Guards (CONTEXT/UI-SPEC)

| Guard | Status | Evidence |
|-------|--------|----------|
| Sem query/loader/schema/dado novo | ✓ | `git diff` dos 4 commits toca só 4 arquivos (lib+test+2 components); nenhum schema.prisma/loader/migration/page/route |
| Não mexe no "posso gastar"/hero | ✓ | Nenhum arquivo hero/visao-geral/posso-gastar alterado |
| Casa-only (sem filtro de empresa) | ✓ | Única menção a empresa em FilterBar é `c.empresaId === null` (filtro de categorias Casa); nenhum seletor de empresa |
| Fase 16 preservada (rodapé Saldo×Previsto, agrupamento "Hoje") | ✓ | calcularTotais/agruparPorData/ehHoje intactos; testes da Fase 16 continuam verdes (329/329) |

### Human Verification

Checkpoint humano (Task 3 do 17-02 — `checkpoint:human-verify`, gate blocking): verificação visual em produção de filtros/busca/"Limpar", rodapé filtrado e ≥44px no mobile. **JÁ APROVADO pelo usuário em 2026-12-07** (registrado no frontmatter `human_checkpoint`). Nenhum item adicional pendente.

### Gaps Summary

Nenhuma lacuna. Os 4 critérios de sucesso do ROADMAP e as 10 verdades dos PLANs estão satisfeitos com evidência no código; artefatos existem, são substantivos e estão ligados (import + uso + dados reais fluindo); build e 329 testes verdes; guardas de escopo respeitadas; checkpoint humano aprovado. Phase goal atingido.

---

_Verified: 2026-12-07T20:18:00Z_
_Verifier: Claude (gsd-verifier)_

> **Aprovação humana (07/12/2026):** Thaylan aprovou filtros/busca + rodapé filtrado em produção. Checkpoint visual fechado.
