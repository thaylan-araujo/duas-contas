# Phase 17 — Filtros, busca e Saldo×Previsto — Context

**Gathered:** 2026-12-07
**Status:** Ready for planning

<domain>
## Phase Boundary

Primeira fase da Trilha B (usabilidade). Deixa o usuário **achar lançamentos rápido** na lista. Agora o app é **só pessoal (Casa)** — sem Empresa, sem filtro de contexto.

**Já entregue na Fase 16 (NÃO refazer):** o rodapé **Saldo × Previsto** (`calcularTotais`) e o **agrupamento por data com "Hoje"** (`agruparPorData`/`ehHoje`) já existem em `lista-visual.ts` + `TransactionList`. Logo os critérios de sucesso 3 e 4 da Fase 17 já estão satisfeitos — esta fase só precisa garantir que continuam e que o rodapé passe a refletir o conjunto FILTRADO.

**Inclui (USO-01 + fecho de USO-02):**
- **Barra de filtros** acima da lista: **Tipo** (Todos / Entrada / Saída), **Categoria** (categorias da Casa), **Status** (Todos / Pago / Em aberto).
- **Busca por texto** na descrição.
- Com filtro/busca ativos: botão **"Limpar"** + o **rodapé mostra o total filtrado** (ex.: "Total: R$ X" sobre o conjunto filtrado), no espírito do Organizze.
- Agrupamento por data e "Hoje" seguem funcionando sobre o conjunto filtrado.

**NÃO inclui (fora):**
- Lançamento rápido (USO-03 → Fase 18), seleção em lote/drawer (USO-04/05 → Fase 19).
- Empresa (descontinuada) — nenhum filtro por empresa/contexto.
- Mudança no cálculo "posso gastar"/chips do hero; schema; dados.
</domain>

<decisions>
## Implementation Decisions

- **Filtragem no cliente (client-side):** a lista do mês já vem carregada; filtrar/buscar sobre os lançamentos já em memória (componente client) é instantâneo e evita round-trip/alteração de loader. Sem query nova no Prisma. (Benchmark 28/11: filtro deve ser instantâneo.)
- **Estado dos filtros:** em estado local do componente da lista (ou um `FilterBar` com estado levantado). Sincronizar com a URL (`?tipo=&categoria=&status=&q=`) é opcional — à discrição; se fizer, preservar `?month`/`?novo` já existentes.
- **Rodapé reflete o filtro:** `calcularTotais` passa a receber o conjunto filtrado; quando há filtro ativo, o rodapé mostra o total do que está visível (Saldo/Previsto do filtrado, ou um "Total filtrado"). Sem filtro, comportamento idêntico ao da Fase 16.
- **Categorias no filtro:** só categorias da Casa (empresaId null). Reaproveitar o que a página já carrega (ou um get simples de categorias da Casa).
- **Busca:** case-insensitive, sobre `description` (e opcionalmente `notes` — à discrição). Lógica pura e testável (função `filtrarLancamentos`).
- **Casa-only:** nenhum seletor/filtro de empresa (Empresa escondida — quick 261207-klo).

### Claude's Discretion
- Filtro via chips vs shadcn Select; layout da barra no mobile (≥44px).
- Sincronizar filtros na URL ou só estado local.
- Texto exato do rodapé quando filtrado ("Total filtrado" vs Saldo/Previsto do filtrado).
- Incluir `notes` na busca ou só `description`.
</decisions>

<canonical_refs>
## Canonical References
- `docs/research/2026-11-28-benchmark-detalhado/00-SINTESE-E-RECOMENDACOES.md` — filtro instantâneo; vocabulário pt-BR.
- `docs/research/2026-12-01-organizze-mapeamento/MAPEAMENTO-ORGANIZZE.md` §2.1 (filtros Origem/Tipo/Categorias/Tags + "Total na categoria X" + "Limpar").
- `src/app/(authed)/lancamentos/_lib/lista-visual.ts` — `agruparPorData`/`calcularTotais`/`ehHoje` (reusar).
- `17-UI-SPEC.md`.
</canonical_refs>

<code_context>
- `src/app/(authed)/lancamentos/_components/TransactionList.tsx` — cliente; recebe os lançamentos do mês; adicionar barra de filtros + estado + render filtrado; rodapé via `calcularTotais(filtrados)`.
- `src/app/(authed)/lancamentos/_lib/lista-visual.ts` — adicionar função pura `filtrarLancamentos(lista, {tipo,categoriaId,status,q})` + testes.
- `src/app/(authed)/lancamentos/page.tsx` / `loader.ts` — fornecem lançamentos + categorias da Casa (sem mudança de query; só passar categorias ao filtro se preciso).
- `src/components/ui/{select,input,button}.tsx` — para a barra de filtros/busca (padrão da Fase 16).
- Verificação: `npm run build` + `npx vitest run` verdes; função de filtro testada.
</code_context>

<deferred>
Lançamento rápido (Fase 18), seleção em lote + drawer (Fase 19). Filtro por tags (não há tags). Empresa (descontinuada).
</deferred>

---
*Phase: 17 — Filtros, busca e Saldo×Previsto*
