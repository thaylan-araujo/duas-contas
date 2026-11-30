# Phase 13: Parcelamentos (conta fixa com fim) — Pattern Map

**Mapped:** 2026-11-30
**Files analyzed:** 8 (1 migration, 3 generation/pure, 3 form, 2 display) + 1 pure-new
**Analogs found:** 8 / 8 (all extend existing Fase 10/12 machinery — no greenfield files)

EXTENDS Fase 10 (geração mensal + marcar pago) and Fase 12 (bloco Contas / tipo CONTA).
`amountCents` stays = valor da parcela. A parcela is just another Casa a-pagar — empresa
and "posso gastar" mechanics are untouched (the generated Transaction is Casa-SAIDA-EM_ABERTO
exactly like a FIXA, read by `getEmAbertoCasa`/`getContasFixasLancamentosMes` with no changes).

## File Classification

| File | Change Class | Role | Data Flow | Analog | Match |
|------|-------------|------|-----------|--------|-------|
| `prisma/schema.prisma` (FixedAccount + new enum) | MIGRATION | model | n/a | Fase 12 `CategoriaTipo` enum + `tipo @default` on Category | exact |
| `prisma/migrations/*/migration.sql` | MIGRATION | migration | n/a | `20261130092449_add_category_tipo/migration.sql` | exact |
| `src/app/(authed)/visao-geral/_lib/geracao-mensal.ts` | GENERATION-EXTEND | service | batch/CRUD | self (same file — add parcela gate + label) | exact |
| `src/app/(authed)/visao-geral/_lib/geracao-mensal.test.ts` | PURE-NEW | test | n/a | self (`fixasFaltandoGerar`/`valorLinhaGerada` tests) | exact |
| new pure helpers (months-between / parcela-number / end-month) | PURE-NEW | utility | transform | `contas-fixas/_lib/service.ts` `computeGoalMonthly` (date-fns, pure) | exact |
| `src/app/(authed)/contas-fixas/_lib/schema.ts` | FORM | schema | validation | `fixedAccountSchema` (self, extend) | exact |
| `src/app/(authed)/contas-fixas/_components/FixedAccountSheet.tsx` | FORM | component | request-response | self — the `isVariableAmount` Switch toggle | exact |
| `src/app/(authed)/contas-fixas/_lib/service.ts` + `actions.ts` | FORM | service/action | CRUD | `createFixedAccountService`/`createFixedAccountAction` (self) | exact |
| `src/app/(authed)/visao-geral/_lib/contas-fixas-bloco.ts` | DISPLAY | utility | transform | `montarLinhasContasFixas` (self, extend `LinhaContaFixa`) | exact |
| `src/app/(authed)/visao-geral/_lib/service.ts` `getContasFixasLancamentosMes` | DISPLAY | service | CRUD | self (add parcela fields to the `fixedAccount` select) | exact |
| `src/app/(authed)/visao-geral/_components/ContasFixasBloco.tsx` | DISPLAY | component | n/a | self — the row render | exact |

## Key Correctness Points (flag for planner)

1. **STOP CONDITION — never generate parcela > totalParcelas.** In `gerarContasDoMesService`,
   PARCELADA accounts must be filtered so the month M only generates when
   `parcelaNumber ∈ [1, totalParcelas]`, i.e. M within `[parcelaInicioMonth, parcelaInicioMonth + totalParcelas − 1]`.
   After the last, NO new line. FIXA accounts skip this gate entirely (always generate).
2. **IDEMPOTENCY is already solved** by the existing `@@unique([fixedAccountId, dueDate])` +
   `fixasFaltandoGerar` read-guard + P2002 catch (geracao-mensal.ts lines 145–224). Parcelamento
   reuses it verbatim — one line per (fixa, dueDate). Do NOT add a second idempotency mechanism.
3. **FIXA behavior unchanged** — `recorrencia @default(FIXA)`; all existing rows and the
   generation path for FIXA must be byte-identical. Only the PARCELADA branch is new.
4. **Label lives in `description`** — the "N/total" string is computed at generation and written
   into `Transaction.description` (same slot `conta.name` fills today, geracao-mensal.ts line 199).
   The display layer reads it from `descricao` for free (contas-fixas-bloco.ts line 48). The
   *progress line* ("faltam X de N · termina em mmm/aaaa") needs the fixa's parcela metadata, so
   the DISPLAY read must additionally select `recorrencia/totalParcelas/parcelaInicioMonth/local`.

## Pattern Assignments

### MIGRATION — `prisma/schema.prisma` + new migration (analog: Fase 12 add_category_tipo)

**Enum + default pattern** (schema.prisma lines 24–31 — CategoriaTipo):
```prisma
enum CategoriaTipo {
  CONTA
  VARIAVEL
}
// on the model:
tipo CategoriaTipo @default(VARIAVEL)
```
Mirror for recorrencia. Add to `model FixedAccount` (schema.prisma lines 184–198, currently
ends after `transactions`/`createdAt`):
```prisma
enum TipoRecorrencia {
  FIXA
  PARCELADA
}
// inside FixedAccount:
recorrencia        TipoRecorrencia @default(FIXA)
totalParcelas      Int?     // null para FIXA
parcelaInicioMonth String?  // 'YYYY-MM', null para FIXA
local              String?  // "onde" é cobrado; opcional, serve também às fixas
```

**Migration SQL pattern** (`20261130092449_add_category_tipo/migration.sql` lines 1–5):
```sql
-- CreateEnum
CREATE TYPE "TipoRecorrencia" AS ENUM ('FIXA', 'PARCELADA');
-- AlterTable (additive: NOT NULL w/ DEFAULT for the enum; nullable for the rest)
ALTER TABLE "FixedAccount" ADD COLUMN "recorrencia" "TipoRecorrencia" NOT NULL DEFAULT 'FIXA';
ALTER TABLE "FixedAccount" ADD COLUMN "totalParcelas" INTEGER;
ALTER TABLE "FixedAccount" ADD COLUMN "parcelaInicioMonth" TEXT;
ALTER TABLE "FixedAccount" ADD COLUMN "local" TEXT;
```
No backfill needed (default FIXA preserves every existing row). CONTEXT §code_context: backup,
DIRECT_URL/5432, migrate diff+deploy, no shadow-db.

---

### GENERATION-EXTEND — `visao-geral/_lib/geracao-mensal.ts`

**New pure helpers go in THIS file** next to `dataVencimentoNoMes` (lines 49–58), tested in
`geracao-mensal.test.ts`. Reuse the 'YYYY-MM' split convention already in the file
(`mesAnterior` lines 74–81, `dataVencimentoNoMes` line 54). Prefer date-fns `differenceInCalendarMonths`
for months-between (see service.ts `computeGoalMonthly` lines 52–53) to avoid year-wrap bugs.

**Generation loop extension** (geracao-mensal.ts lines 183–224). Today each conta unconditionally
builds a line. For PARCELADA, gate BEFORE creating, and override `description`:
```ts
// existing today — the description slot and create call:
description: conta.name,            // line 199
// ...
dueDate: vencimento,                // line 203  (unique key w/ fixedAccountId)
status: 'EM_ABERTO',                // line 198
empresaId: null,                    // Casa — unchanged
fixedAccountId: conta.id,           // line 206
```
PARCELADA branch (pseudo, mirrors the existing `conta.isVariableAmount` branching at line 184):
- if `conta.recorrencia === 'PARCELADA'`: compute `n = mesesEntre(conta.parcelaInicioMonth, month) + 1`;
  skip the conta if `n < 1 || n > conta.totalParcelas` (the STOP CONDITION — `continue`, generate nothing);
  else `description = \`${conta.name} ${n}/${conta.totalParcelas}\``.
- FIXA: unchanged (`description = conta.name`).
Idempotency guard (`fixasFaltandoGerar` lines 174, 22–28 + P2002 catch 211–223) is untouched.

---

### PURE-NEW — months-between / parcela-number / end-month + Vitest

**Pure-function + Vitest pair analog** — `geracao-mensal.test.ts` lines 1–41 (the
`fixasFaltandoGerar` / `valorLinhaGerada` suites). Mirror structure exactly:
```ts
import { describe, it, expect } from 'vitest'
import { mesesEntre, parcelaNumero, mesFinal } from './geracao-mensal'
describe('parcelaNumero (STOP: nunca gera parcela > total)', () => { ... })
```
Cover: n=1 at inicio; n=total at last month; `null` / out-of-range → not generated; year-wrap
(dez→jan). date-fns usage reference: `computeGoalMonthly` (contas-fixas/_lib/service.ts lines 45–58)
uses `parse(deadline, 'yyyy-MM', new Date())` + `differenceInCalendarMonths`. `mesFinal` (termina em)
formats via date-fns `format(date, 'MMM/yyyy', { locale: ptBR })` — ptBR import pattern from
`src/lib/format.ts` lines 1–2.

---

### FORM — schema / sheet / service / actions

**Schema** (contas-fixas/_lib/schema.ts lines 7–17). Extend `fixedAccountSchema` the way goals
layer optional/conditional fields. Add:
```ts
recorrencia: z.enum(['FIXA', 'PARCELADA']),
totalParcelas: z.number().int().positive().optional(),     // required only when PARCELADA
parcelaInicioMonth: z.string().regex(/^\d{4}-\d{2}$/).optional(),  // same regex as goal.deadline (line 52)
local: z.string().optional(),
```
Use a `.refine` (pattern: goalBase + `savedNotGreaterThanTarget` refine, lines 47–65) to require
`totalParcelas`/`parcelaInicioMonth` when `recorrencia === 'PARCELADA'`. `updateFixedAccountSchema`
extends the base (line 21) — keep that shape (extend-then-refine, like `updateGoalSchema` lines 69–72).

**Sheet toggle** (FixedAccountSheet.tsx) — mirror the `isVariableAmount` Switch EXACTLY:
- defaultValues + reset blocks (lines 58–87): add `recorrencia: 'FIXA'`, parcela fields.
- `const watchIsVariable = watch('isVariableAmount')` (line 90) → add `const watchParcelado = watch('recorrencia') === 'PARCELADA'`.
- Switch control block (lines 168–185 — the exact "É parcelado?" toggle to copy):
```tsx
<div className="flex items-center justify-between min-h-[44px]">
  <Label htmlFor="fa-isVariable" className="...">Valor variável (a definir)</Label>
  <Controller name="isVariableAmount" control={control} render={({ field }) => (
    <span className="inline-flex min-h-[44px] items-center">
      <Switch id="fa-isVariable" checked={field.value} onCheckedChange={field.onChange} />
    </span>
  )} />
</div>
```
- Conditional fields (render when `watchParcelado`) mirror the amount preview conditional (lines 155–162):
  nº parcelas (`type="number" min={1}` like dueDay lines 125–132), mês da 1ª (month input, default
  mês atual), "Onde"/local (text Input like name lines 115), and the total hint via
  `formatBRL(watchedAmount * totalParcelas)` (formatBRL import line 16).
- `ExistingFixedAccount` interface (lines 24–31): add the 4 new fields for edit prefill.

**Service** (contas-fixas/_lib/service.ts lines 71–85) — `createFixedAccountService`/`updateFixedAccountService`
are plain `prisma.fixedAccount.create/update({ data })`. The new fields flow through `data`
automatically once they are in `FixedAccountFormData`. Ownership guard `findFirst({id,userId})`
(lines 82, 88) unchanged.

**Actions** (contas-fixas/_lib/actions.ts lines 61–99) — `createFixedAccountAction` already does
`fixedAccountSchema.safeParse → service → revalidate()`. No structural change; new fields ride the
parsed data. Keep `revalidate()` (lines 49–53) — parcelamentos also feed `/planejamento` and the
visão-geral block, so verify revalidation reaches those (today it hits `/contas-fixas` + `/planejamento`).

---

### DISPLAY — contas-fixas-bloco.ts / service.ts read / ContasFixasBloco.tsx

**Read extension** — `getContasFixasLancamentosMes` (visao-geral/_lib/service.ts lines 371–409).
Today the `fixedAccount` select is `{ isVariableAmount: true }` (line 395). Add the parcela metadata:
```ts
fixedAccount: { select: {
  isVariableAmount: true,
  recorrencia: true, totalParcelas: true, parcelaInicioMonth: true, local: true,
} },
```
and surface them in the mapped `ContaFixaLancamentoMes` (interface lines 346–355, map lines 400–408),
`?? null`/`?? false` for avulsos (same null-coalesce convention as line 407).

**Pure transform** — `montarLinhasContasFixas` + `LinhaContaFixa` (contas-fixas-bloco.ts lines 28–66).
The "N/total" label is ALREADY in `descricao` → `nome` (line 48), so the chip math
(`computeChipsContasFixas` lines 80–108, `partition3Blocos` lines 135–153) needs ZERO changes —
a parcela is just another CONTA-typed em-aberto line. Add parcela fields to `LinhaContaFixa` and a
small pure fn to format the progress line ("faltam X de N · termina em mmm/aaaa") computed from
`totalParcelas` + current parcela number (derive via the new `parcelaNumero` helper, or recompute
from `parcelaInicioMonth` + the row's `dueDate`). FIXA rows → no progress line.

**Row render** — ContasFixasBloco.tsx lines 97–144. Name is `{l.nome}` (line 104, already "Caldas
novas 3/6"). Add the discreet progress line under the dueDate `<p>` (lines 106–108), gated on
`l.recorrencia === 'PARCELADA'`, styled `text-xs text-text-secondary` (same class as line 106).
`local` optional, same discreet styling. StatusPill (line 131) + Marcar pago (lines 133–141) reused
verbatim — the Fase 10 marcar-pago flow is untouched.

## Shared Patterns

### Money / date formatting
**Source:** `src/lib/format.ts` (formatBRL lines 9–15, formatDate lines 22–24; `ptBR` import lines 1–2).
**Apply to:** sheet total hint, bloco amount, progress-line "termina em" (use date-fns
`format(date, 'MMM/yyyy', { locale: ptBR })` for month/year; never `.toLocaleDateString`).

### 'YYYY-MM' month math
**Source:** geracao-mensal.ts (`dataVencimentoNoMes` lines 53–58, `mesAnterior` lines 74–81) and
contas-fixas/_lib/service.ts (`computeGoalMonthly` lines 45–58, date-fns `parse` + `differenceInCalendarMonths`).
**Apply to:** all new parcela date helpers. Prefer date-fns over hand-rolled arithmetic for
months-between to handle year-wrap.

### Idempotent generation guard
**Source:** geracao-mensal.ts — `@@unique([fixedAccountId, dueDate])` (schema line 148),
`fixasFaltandoGerar` (lines 22–28), P2002 catch (lines 211–223).
**Apply to:** the PARCELADA branch — reuse as-is; do not invent a new key.

### Ownership guard (IDOR)
**Source:** `findFirst({ where: { id, userId } })` before mutate — service.ts lines 82, 88;
actions read `userId` from session never from input (actions.ts lines 40–47, 70–71).
**Apply to:** unchanged — new fields ride existing CRUD.

## No Analog Found

None. Every change extends an existing Fase 10/12 file or mirrors an in-repo pattern.

## Metadata

**Analog search scope:** `prisma/`, `src/app/(authed)/visao-geral/_lib`, `.../contas-fixas/_lib`,
`.../_components`, `src/lib/`.
**Files scanned:** ~15. **Extraction date:** 2026-11-30.

## PATTERN MAPPING COMPLETE
