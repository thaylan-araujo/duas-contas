---
phase: 33-relatorio-mensal
plan: 03
subsystem: relatorio
tags: [relatorio, visao-geral, recharts, server-component, casa-only]
requires:
  - "getEvolucaoMensal (33-01)"
  - "EntradasSaidasChart, EvolucaoMensalChart (33-02)"
  - "getTotalEntradas/getTotalSpent/getCategorySpending, MaioresGastosCard, MonthSelector (existentes)"
provides:
  - "/relatorio — Server Component Casa-only com 4 blocos (Resumo, Entradas×Saídas, Gastos por categoria, Evolução)"
  - "MaioresGastosCard.mostrarLink?: boolean (prop retrocompatível p/ ocultar o link interno)"
affects:
  - "spec.md §8 (Relatório mensal) — reescrito como fonte de verdade"
tech-stack:
  added: []
  patterns:
    - "Server Component async: searchParams + supabase.auth.getUser() + Promise.all dos loaders"
    - "Reuso de funções/componentes existentes; prop opcional retrocompatível p/ variar comportamento"
key-files:
  created: []
  modified:
    - "src/app/(authed)/relatorio/page.tsx"
    - "src/app/(authed)/visao-geral/_components/MaioresGastosCard.tsx"
    - "spec.md"
decisions:
  - "Layout: grid gap-6 lg:grid-cols-2 (1 col mobile / 2 col desktop) — discrição do builder (UI-SPEC 'Fora do contrato')"
  - "Bloco 1 Resumo inline no Server Component (sem recharts); cores por hex dos tokens via style; palavra sobrou/faltou acompanha a cor (acessível)"
  - "MaioresGastosCard.mostrarLink default true p/ não regredir a Visão Geral; false só no relatório"
metrics:
  duration: "~6 min"
  completed: "2026-12-08"
  tasks: 3
  files: 3
status: complete
---

# Phase 33 Plan 03: Página do Relatório mensal (4 blocos) Summary

Transformou o stub `/relatorio` "em breve" num Server Component Casa-only que lê `user` (sessão) + `month` (query, default mês atual), carrega tudo em paralelo (`Promise.all`) reusando as funções da Visão Geral + a consulta nova `getEvolucaoMensal`, e renderiza os 4 blocos do padrão Organiza+ com MonthSelector no topo. Fecha VISFID-05.

## O que foi construído

- **Task 1 — `MaioresGastosCard.mostrarLink?: boolean`** (commit `6409f57`): prop opcional retrocompatível (default `true`). Com `false`, o link interno "Ver relatório completo" não é passado como `acao` ao `CardColapsavel` (que já aceita `acao?` opcional). Cálculo (`prepararMaioresGastos`) e layout da rosca/lista intactos; Visão Geral não passa a prop → comportamento idêntico ao de antes.
- **Task 2 — `/relatorio` Server Component** (commit `b09df35`): `searchParams: Promise<{ month?: string }>`; `createSupabaseServerClient()` + `supabase.auth.getUser()` → `userId` da sessão (nunca do cliente); `currentMonth = month ?? new Date().toISOString().slice(0,7)`. `Promise.all([getTotalEntradas, getTotalSpent, getCategorySpending, getEvolucaoMensal(userId, 6, month)])`. MonthSelector no topo + 4 blocos num `grid gap-6 lg:grid-cols-2`:
  1. **Resumo** (inline): Receita (verde `#0F766E`), Despesa (vermelho `#DC2626`), Saldo = Receita − Despesa (verde "sobrou" se ≥ 0, vermelho "faltou" se < 0), R$ 1.234,56.
  2. **Entradas × Saídas**: `<EntradasSaidasChart>`.
  3. **Gastos por categoria**: `<MaioresGastosCard categorias={categorySpending} mostrarLink={false}>`.
  4. **Evolução**: `<EvolucaoMensalChart pontos={evolucao}>`.
  Casa-only (não passa empresaId); escopo por userId garantido pelas funções.
- **Task 3 — `spec.md §8`** (commit `57892bf`): seção reescrita (via Edit pontual) para o relatório Casa-only de 4 blocos efetivamente entregue, listando o que ficou fora/adiado (PDF, planejado×gasto, Empresa/lucro, comparativo com mês anterior).

## Verificação

- `npm run build` (sem turbopack): **verde**. `/relatorio` passou de stub (147 B) para 8.87 kB / 293 kB First Load. Visão Geral inalterada.
- `npx vitest run`: **verde** — 38 arquivos, 439 testes passando (nenhum teste de render React adicionado; os de 33-01 continuam passando).
- Gates grepáveis (todos OK):
  - `getEvolucaoMensal` na page: 3 (≥1)
  - `getTotalEntradas|getTotalSpent|getCategorySpending`: 8 (≥1)
  - `mostrarLink={false}`: 2 (≥1)
  - `MonthSelector`: 3 (≥1)
  - stub "será disponibilizada em breve": 0 (==0)
  - `Evolução dos meses` em spec.md: ≥1 (gate combinado = 3)

## Deviations from Plan

None - plan executado exatamente como escrito.

## Observações para o checkpoint visual (humano)

Abrir `/relatorio` logado e conferir:
- Topo: "Relatório mensal" + MonthSelector; trocar o mês atualiza todos os blocos (URL preserva `?month=`).
- Resumo: Receita/Despesa/Saldo corretos; saldo verde "sobrou" quando positivo, vermelho "faltou" quando negativo.
- Entradas × Saídas: barras Entrou (verde) / Saiu (vermelho) + saldo em texto.
- Gastos por categoria: rosca + lista **SEM** o link "Ver relatório completo".
- Evolução: ~6 meses com rótulo "Mês/AA", receita (verde) vs despesa (vermelho).
- Não-regressão: a **Visão Geral** continua mostrando o link "Ver relatório completo" no seu MaioresGastosCard.
- Layout: 1 coluna no mobile / 2 colunas no desktop; cards `rounded-card` sem sombra, azul/off-white, respiro `gap-6`; interativos ≥44px (MonthSelector).

## Self-Check: PASSED

- FOUND: `src/app/(authed)/relatorio/page.tsx`
- FOUND commit `6409f57` (Task 1), `b09df35` (Task 2), `57892bf` (Task 3)
- build verde, vitest 439/439 verde
