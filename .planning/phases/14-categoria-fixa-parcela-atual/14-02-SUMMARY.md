---
phase: 14-categoria-fixa-parcela-atual
plan: 02
subsystem: ui
tags: [react-hook-form, zod, date-fns, prisma, shadcn-select, vitest]

# Dependency graph
requires:
  - phase: 14-01
    provides: "FixedAccount.categoryId no schema/banco; getFixedAccounts devolve categoryId; geração usa conta.categoryId ?? categoria.id; leitor filtra category.tipo='CONTA'"
provides:
  - "Helper puro inicioDaParcelaAtual (inverso de parcelaNumero) via date-fns"
  - "categoryId opcional no fixedAccountSchema (campo persistido)"
  - "Categorias da Casa (empresaId null) carregadas no loader e propagadas até o FixedAccountSheet"
  - "Select de categoria no form da conta fixa (padrão 'Contas fixas'), grava FixedAccount.categoryId"
  - "Campo 'Em qual parcela você está?' (X) + total (N) com derivação de parcelaInicioMonth no submit e display da parcela atual na edição"
affects: [contas-fixas, geracao-mensal, lancamentos]

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "Campo SÓ-de-formulário (parcelaAtual) gerido por useState local, fora do Zod schema — evita vazar coluna inexistente ao Prisma (T-14-04)"
    - "Derivação de campo persistido (parcelaInicioMonth) a partir de input amigável (parcela atual) via helper puro date-fns no onSubmit"
    - "Loader escopa categorias à Casa (empresaId null) e propaga via prop tipada CasaCategory até o Sheet"

key-files:
  created: []
  modified:
    - "src/app/(authed)/visao-geral/_lib/geracao-mensal.ts"
    - "src/app/(authed)/visao-geral/_lib/geracao-mensal.test.ts"
    - "src/app/(authed)/contas-fixas/_lib/schema.ts"
    - "src/app/(authed)/contas-fixas/_lib/loader.ts"
    - "src/app/(authed)/contas-fixas/_components/FixedAccountTable.tsx"
    - "src/app/(authed)/contas-fixas/_components/NewEntityButtons.tsx"
    - "src/app/(authed)/contas-fixas/_components/FixedAccountSheet.tsx"
    - "src/app/(authed)/lancamentos/_components/ContasFixasTabContent.tsx"

key-decisions:
  - "parcelaAtual NÃO entra no fixedAccountSchema — é estado local do Sheet; o onSubmit monta o payload só com parcelaInicioMonth derivado (T-14-04)"
  - "inicioDaParcelaAtual usa addMonths/parse/format (date-fns), nunca aritmética manual de mês — coberto por teste de virada de ano e identidade com parcelaNumero (T-14-05)"
  - "padrão da categoria na criação = id da categoria cujo name === 'Contas fixas', senão undefined"
  - "contas-fixas/page.tsx é só um redirect para /lancamentos?aba=contas-fixas — os call-sites reais do Sheet estão em ContasFixasTabContent; página não precisou de edição"

patterns-established:
  - "Pattern 1: campo amigável de formulário → derivação de campo persistido via helper puro testável (parcela atual → parcelaInicioMonth)"
  - "Pattern 2: validação de campo só-formulário via estado de erro local (setParcelaAtualErro) quando não há entrada no schema"

requirements-completed: [ROADMAP-P14-C3, ROADMAP-P14-C4]

# Metrics
duration: 6min
completed: 2026-12-01
status: complete
---

# Phase 14 Plan 02: Form (categoria + "parcela atual") Summary

**Form da conta fixa ganhou seletor de categoria da Casa (padrão "Contas fixas", grava FixedAccount.categoryId) e trocou "Mês da 1ª parcela" por "Em qual parcela você está?" (X de N), derivando parcelaInicioMonth = mês atual − (X−1) via helper puro date-fns.**

## Performance

- **Duration:** ~6 min
- **Started:** 2026-12-01T17:09:20Z
- **Completed:** 2026-12-01T17:14:15Z
- **Tasks:** 3
- **Files modified:** 8

## Accomplishments
- `inicioDaParcelaAtual(mesAtual, X)` puro — inverso de `parcelaNumero`, via date-fns `addMonths/parse/format` (sem aritmética manual), com Vitest incluindo virada de ano e a identidade `parcelaNumero(inicioDaParcelaAtual(m,x), m) === x`.
- `categoryId` opcional no `fixedAccountSchema`; flui sozinho pelo service (`spread data`) e pelo action (`...parsed.data`). `parcelaAtual` deliberadamente fora do schema.
- Categorias da Casa (`empresaId: null`) buscadas no loader e propagadas via `CasaCategory[]` até o `FixedAccountSheet` pelos dois pontos de entrada (tabela de edição e botão "Nova conta fixa"), ambos a partir de `ContasFixasTabContent` na aba Lançamentos.
- `FixedAccountSheet`: Select de categoria (padrão "Contas fixas"), input "Em qual parcela você está?" + Nº de parcelas com apoio "o app calcula o resto"; derivação de `parcelaInicioMonth` no submit; edição mostra a parcela atual já calculada.

## Task Commits

1. **Task 1: Helper puro inicioDaParcelaAtual + Vitest (RED→GREEN)** - `8cb23e4` (feat, TDD)
2. **Task 2 + Task 3: categoryId no schema + plumbing + Sheet (Select + parcela atual)** - `4d6bfce` (feat)

**Plan metadata:** (final docs commit — este SUMMARY + STATE/ROADMAP)

_Nota: Tasks 2 e 3 foram agrupadas num commit atômico `feat(14-02)` a pedido do usuário; são interdependentes (passar `categories` ao Sheet só compila depois que o Sheet aceita a prop)._

## Files Created/Modified
- `src/app/(authed)/visao-geral/_lib/geracao-mensal.ts` - novo helper puro `inicioDaParcelaAtual`
- `src/app/(authed)/visao-geral/_lib/geracao-mensal.test.ts` - describe "inicioDaParcelaAtual — inverso de parcelaNumero"
- `src/app/(authed)/contas-fixas/_lib/schema.ts` - `categoryId: z.string().optional()` (parcelaAtual NÃO adicionado)
- `src/app/(authed)/contas-fixas/_lib/loader.ts` - busca categorias da Casa + tipo `CasaCategory`, retorna `categories`
- `src/app/(authed)/contas-fixas/_components/FixedAccountTable.tsx` - prop `categories`, repassada ao Sheet na edição
- `src/app/(authed)/contas-fixas/_components/NewEntityButtons.tsx` - `NewFixedAccountButton` recebe/repassa `categories`
- `src/app/(authed)/contas-fixas/_components/FixedAccountSheet.tsx` - Select de categoria; "parcela atual"; derivação no submit; display na edição; `categoryId` em `ExistingFixedAccount`
- `src/app/(authed)/lancamentos/_components/ContasFixasTabContent.tsx` - extrai `categories` e passa aos dois filhos

## Decisions Made
- `parcelaAtual` fica como `useState` local do Sheet, nunca no schema/payload (mitiga T-14-04: não vaza coluna inexistente ao Prisma).
- Validação de `parcelaAtual` (inteiro ≥ 1) feita no `onSubmit` via estado de erro local `parcelaAtualErro`, já que o campo não está no resolver; o refine do schema continua sobre `parcelaInicioMonth` (derivado antes do submit).
- O Switch "É parcelado?" deixou de setar `parcelaInicioMonth` diretamente; ao ligar, inicializa `parcelaAtual = 1`.
- `contas-fixas/page.tsx` é apenas um `redirect` — a instrução do plano de editar a página foi um no-op; os call-sites reais vivem em `ContasFixasTabContent`.

## Deviations from Plan

### Ajustes de sequenciamento (não-funcionais)

**1. [Rule 3 - Blocking] Tasks 2 e 3 unificadas num commit**
- **Found during:** Task 2 (gate `npm run build`)
- **Issue:** O gate de build da Task 2 passa `categories` ao `FixedAccountSheet`, mas a prop só existe depois das edições da Task 3 — rodar o build no fim da Task 2 isolada quebraria o TypeScript.
- **Fix:** Implementei as edições do Sheet (Task 3) antes de rodar o build, e commitei Tasks 2+3 juntas conforme o pedido explícito do usuário de "um commit atômico `feat(14-02)`".
- **Files modified:** (os 6 arquivos de Task 2/3)
- **Verification:** `npx vitest run` (299 testes) e `npm run build` passam.
- **Committed in:** 4d6bfce

**2. [Nota] page.tsx não editada**
- **Found during:** Task 2
- **Issue:** O plano mandava passar `categories` em `contas-fixas/page.tsx`, mas a página é só um `redirect('/lancamentos?aba=contas-fixas')` — não renderiza `FixedAccountTable`/`NewFixedAccountButton`.
- **Fix:** Nenhuma edição necessária; os call-sites reais estão em `ContasFixasTabContent`, que foi atualizado.

---

**Total deviations:** 1 (sequenciamento de commit) + 1 nota.
**Impact on plan:** Nenhum escopo a mais; comportamento idêntico ao planejado. Separação Casa/Empresa intacta (categorias escopadas a `empresaId: null`).

## Issues Encountered
Nenhum. RED confirmado (4 testes falhando por função inexistente) → GREEN (32 testes do arquivo passam) → suíte completa 299/299.

## User Setup Required
Nenhum — sem configuração de serviço externo.

## Verificação manual pendente (human-check, Task 3)
O plano tem um human-check para a Task 3 (não bloqueante nesta execução). O usuário deve confirmar na UI:
1. Lançamentos › Contas fixas › Nova conta fixa: o seletor de categoria aparece com as categorias da Casa e o padrão é "Contas fixas".
2. Ao ligar "É parcelado?", o campo é "Em qual parcela você está?" (número) + Nº de parcelas, com o apoio "o app calcula o resto" — não há mais o campo de mês.
3. Criar uma parcelada em "parcela 3 de 10" e confirmar que `parcelaInicioMonth = mês atual − 2`.
4. Editar essa parcelada e confirmar que mostra a parcela atual calculada.

## Next Phase Readiness
- C3 (categoria na fixa) e C4 ("parcela atual") entregues; form pronto para uso.
- Build e suíte de testes verdes.

## Self-Check: PASSED
- Arquivos verificados existem (geracao-mensal.ts, loader.ts, FixedAccountSheet.tsx, 14-02-SUMMARY.md).
- Commits verificados existem (8cb23e4, 4d6bfce).

---
*Phase: 14-categoria-fixa-parcela-atual*
*Completed: 2026-12-01*
