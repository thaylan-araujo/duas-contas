# Phase 14: Categoria na conta fixa + "parcela X de N" - Pattern Map

**Mapped:** 2026-12-01
**Files analyzed:** 8 (1 migration, 2 generation/reader, 5 form-chain)
**Analogs found:** 8 / 8 (all patterns exist in Fases 10/12/13)

---

## File Classification

| File | Role | Data Flow | Closest Analog | Match Quality |
|------|------|-----------|----------------|---------------|
| `prisma/migrations/<new>/migration.sql` | migration | DDL additive | `20261130092449_add_category_tipo` + `20261130152432_add_parcelamento` | exact |
| `prisma/schema.prisma` (FixedAccount) | model | — | existing `Transaction.fixedAccount` SetNull relation (lines 132-135) | exact |
| `src/app/(authed)/visao-geral/_lib/geracao-mensal.ts` | GENERATION | event-driven (explicit) | self — line 295 | single-line change |
| `src/app/(authed)/visao-geral/_lib/service.ts` (`getContasFixasLancamentosMes`) | READER | request-response | `getContasPagoCents` (line 259, tipo filter) | exact |
| `src/app/(authed)/contas-fixas/_lib/schema.ts` | validation | — | existing `fixedAccountBase` + parcela refines | exact |
| `src/app/(authed)/contas-fixas/_lib/service.ts` (CRUD) | service | CRUD | self — spreads `data` straight to Prisma | exact |
| `src/app/(authed)/contas-fixas/_components/FixedAccountSheet.tsx` | component | form | TransactionSheet category Select + self parcela fields | exact |
| `geracao-mensal.ts` pure helpers (`mesesEntre`/`parcelaNumero`) | PURE | transform | self — invert for "parcela atual" | exact |

---

## Pattern Assignments

### MIGRATION — `prisma/schema.prisma` + new migration

**Analog:** Fase 13 `add_parcelamento` (pure `ADD COLUMN`) + the `Transaction.fixedAccount` SetNull relation already in-schema.

**Schema change** — add to `model FixedAccount` (after `local String?`, schema line 208):
```prisma
  category   Category? @relation(fields: [categoryId], references: [id], onDelete: SetNull)
  categoryId String?   // null = usa a categoria "Contas fixas" na geração
```
Plus inverse on `model Category` (after `transactions Transaction[]`, line 101):
```prisma
  fixedAccounts FixedAccount[]
```

**onDelete rationale:** SetNull mirrors the existing `Transaction.fixedAccount` relation (schema lines 132-135) — apagar a categoria não apaga a fixa; a geração cai no fallback "Contas fixas". CONTEXT grants this to builder discretion; SetNull is the safe choice.

**Migration SQL pattern** (mirror Fase 13 `add_parcelamento/migration.sql` — additive only, no backfill needed since nullable):
```sql
-- AlterTable
ALTER TABLE "FixedAccount" ADD COLUMN "categoryId" TEXT;

-- AddForeignKey
ALTER TABLE "FixedAccount" ADD CONSTRAINT "FixedAccount_categoryId_fkey"
  FOREIGN KEY ("categoryId") REFERENCES "Category"("id") ON DELETE SET NULL ON UPDATE CASCADE;
```

**Migration workflow** (from CLAUDE.md + CONTEXT): backup first; `prisma migrate diff` → hand-write SQL → `migrate deploy` via DIRECT_URL (port 5432); no shadow DB. Default null preserves all existing fixas.

**Post-build data step** (CONTEXT decision, separate from code): set `categoryId` of mãe's fixas (Aluguel da mãe, Funerária, Claro, Internet mãe, Chácara) to "Despesas mãe" and update December lines. This is a data migration, NOT part of the code change — plan as its own step with backup.

---

### GENERATION — `geracao-mensal.ts` (single change point)

**The ONLY generation change.** Line 295 inside `gerarContasDoMesService`:

**Current** (geracao-mensal.ts:284-298):
```typescript
await prisma.transaction.create({
  data: {
    ...
    categoryId: categoria.id,   // <- line 295: hardcoded "Contas fixas"
    fixedAccountId: conta.id,
    ...
  },
})
```

**Change to:**
```typescript
    categoryId: conta.categoryId ?? categoria.id,
```

`conta` is a full `FixedAccount` row (findMany at line 237-240, no `select` → includes the new `categoryId`). `categoria` is the fallback from `getOrCreateContasFixasCategoria(userId)` (line 261) — keep it; it's the `?? ` branch. `CONTAS_FIXAS_CATEGORIA = 'Contas fixas'` (line 16) stays.

**No other generation touch.** `decidirLinhaDoMes`, valor, dueDate, idempotency (P2002) all unchanged.

---

### READER — `getContasFixasLancamentosMes` (service.ts:376-411)

**Analog:** `getContasPagoCents` (service.ts:259) already uses `category: { is: { tipo: 'CONTA' } }`.

**Current filter** (service.ts:390):
```typescript
category: { is: { name: 'Contas fixas', empresaId: null } },
```

**Change to** (mirror line 259):
```typescript
category: { is: { tipo: 'CONTA', empresaId: null } },
```

Keep `empresaId: null` on the category match (avoids colliding with empresa categories). Everything else (select, fixedAccount sub-select, mapping lines 413-425) stays. Update the JSDoc (lines 362-374) to say "categoria tipo=CONTA" instead of "nome exato 'Contas fixas'".

**Optional category label in each line** (UI-SPEC, builder discretion): add `category: { select: { name: true } }` to the `select` and surface `categoria` in `ContaFixaLancamentoMes` (interface lines 347-360). Pure additive; skip if not wanted.

---

### ⚠️ DOUBLE-COUNT / "POSSO GASTAR" RISK — CLEARED

**Confirmed: changing the reader does NOT touch the total or risk double-count.** The partition is tipo-based and reads from DIFFERENT functions than the bloco reader:

- **Total** = `computeComprometido(totalSpentCents, emAbertoLinhas)` (loader.ts:110) — unchanged.
- **Chip "Contas"** = `partition3Blocos(contasPagoCents, variavelPagoCents, emAbertoLinhas)` (loader.ts:128-132):
  - `contasPagoCents` ← `getContasPagoCents` — already `tipo: 'CONTA'` (service.ts:259).
  - `emAbertoLinhas` ← `getEmAbertoCasa` — has **NO category filter** (service.ts:324-331): ALL Casa-SAIDA-EM_ABERTO. Independent of category name/tipo.
- **`getContasFixasLancamentosMes`** feeds ONLY `contasFixasTx → montarLinhasContasFixas` (loader.ts:148) — the **display list**. It is never summed into the hero/chips.

So the reader filter switch (`name` → `tipo`) only changes WHICH rows render in the list. The money math is driven by `getContasPagoCents` (already tipo) + `getEmAbertoCasa` (uncategorized). **Total "posso gastar" is byte-identical.** No double-count.

**One consistency note for the planner:** today a fixa tagged "Despesas mãe" (tipo CONTA) that is PAID already lands in `contasPagoCents` (tipo-based) but was MISSING from the display list (name-based) — the list under-counted vs the chip. This change makes the list match the chip. That is the intended fix, not a regression.

---

### FORM — schema.ts (`fixedAccountBase`, schema.ts:9-33)

Two additions:

**(1) categoryId field** — add to `fixedAccountBase`:
```typescript
  categoryId: z.string().optional(),  // vazio → fallback "Contas fixas" na geração
```
Flows automatically through `createFixedAccountService`/`updateFixedAccountService` (service.ts:74,84 spread `data` into Prisma). Action layer (actions.ts:61-99) needs no change — it already passes `parsed.data` through.

**(2) "parcela atual" fields** — replace `parcelaInicioMonth` as a FORM input. Keep `parcelaInicioMonth` in the schema OUTPUT (service/DB still store it), but derive it client-side. Add form-only inputs:
```typescript
  parcelaAtual: z.number().int().positive().optional(),   // X (ex.: 66)
  // totalParcelas (N) already exists (schema.ts:24)
```
The form computes `parcelaInicioMonth` before submit; schema keeps the existing `requireParcelaInicio` refine on the derived value. Replace the refine message "Informe o mês da 1ª parcela" with one keyed on `parcelaAtual` ("Informe em qual parcela você está").

---

### FORM — FixedAccountSheet.tsx

**(a) Category Select** — mirror TransactionSheet category Select (TransactionSheet.tsx:654-678).

Imports to add:
```typescript
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
```
JSX pattern (drop `SelectSeparator`/"nova categoria" — not needed here):
```tsx
<Controller
  name="categoryId"
  control={control}
  render={({ field }) => (
    <Select value={field.value || undefined} onValueChange={field.onChange}>
      <SelectTrigger id="fa-categoryId" className="min-h-[44px]">
        <SelectValue placeholder="Selecione uma categoria" />
      </SelectTrigger>
      <SelectContent>
        {categories.map((cat) => (
          <SelectItem key={cat.id} value={cat.id}>{cat.name}</SelectItem>
        ))}
      </SelectContent>
    </Select>
  )}
/>
```
Default to the "Contas fixas" category (UI-SPEC). `categories` = Casa categories (empresaId null) passed as a new prop — see data-plumbing note below. Builder discretion (CONTEXT): all Casa categories vs only tipo=CONTA.

**(b) "parcela atual" replacing "Mês da 1ª parcela"** — replace the `type="month"` block (FixedAccountSheet.tsx:238-251). New UI: two number inputs, "Em qual parcela você está?" → `parcelaAtual` (X) and reuse the existing `totalParcelas` (N) field. Support label: "o app calcula o resto".

The Switch pre-fill at lines 285-288 (`setValue('parcelaInicioMonth', currentMonth())`) must change: no longer set the month directly.

**Compute `parcelaInicioMonth` from parcelaAtual** in `onSubmit` (around FixedAccountSheet.tsx:126-140), using a NEW pure inverse helper (see PURE below):
```typescript
parcelaInicioMonth: inicioDaParcelaAtual(currentMonth(), data.parcelaAtual!)
```

**Edit mode** (FixedAccountSheet.tsx:86-114): on load, derive the current parcela to display:
`parcelaNumero(account.parcelaInicioMonth, currentMonth())` (existing helper, geracao-mensal.ts:90) → pre-fill `parcelaAtual`. UI-SPEC: "na edição mostra a parcela atual já calculada."

**Data plumbing** — the Sheet now needs `categories`. Thread it:
- `FixedAccountTable.tsx` (passes `account` at line 140) → add `categories` prop.
- `contas-fixas/_lib/loader.ts` (`loadContasFixasData`, lines 14-22) → add a Casa-categories fetch (pattern: `prisma.category.findMany({ where: { userId, empresaId: null } })`, like lancamentos/_lib/service.ts:11).
- Same plumbing for the Lançamentos › Contas fixas tab (`ContasFixasTabContent.tsx` + its loader) — confirm both entry points pass `categories`.
- `ExistingFixedAccount` interface (FixedAccountSheet.tsx:28-39) → add `categoryId: string | null`.
- `getFixedAccounts` (service.ts:64-69) already returns full rows → `categoryId` comes for free.

---

### PURE — new inverse helper in `geracao-mensal.ts`

**Analog:** the Fase 13 pure block (geracao-mensal.ts:79-101) — `mesesEntre`, `parcelaNumero`, `mesFinal` all use `date-fns` `parse('yyyy-MM')` + `addMonths`/`differenceInCalendarMonths`. NEVER hand-roll month math (virada de ano).

Add the inverse of `parcelaNumero`:
```typescript
/**
 * 'YYYY-MM' da 1ª parcela, dado o mês atual e em qual parcela (X) se está.
 * inicio = mesAtual − (X − 1). Inverso de parcelaNumero.
 * Ex.: inicioDaParcelaAtual('2026-12', 3) === '2026-10'.
 */
export function inicioDaParcelaAtual(mesAtualYYYYMM: string, parcelaAtual: number): string {
  const atual = parse(mesAtualYYYYMM, 'yyyy-MM', new Date())
  return format(addMonths(atual, -(parcelaAtual - 1)), 'yyyy-MM')
}
```
Unit-test in `geracao-mensal.test.ts` alongside `parcelaNumero`/`mesFinal`. Identity to assert: `parcelaNumero(inicioDaParcelaAtual(m, x), m) === x`.

---

## Shared Patterns

### Category tipo filter (Prisma relation filter)
**Source:** `service.ts:259` — `category: { is: { tipo: 'CONTA' } }`
**Apply to:** the reader change (keep `empresaId: null` alongside).

### Pure month math (never hand-roll)
**Source:** `geracao-mensal.ts:79-101` (`parse` + `addMonths`/`differenceInCalendarMonths` + `format`, locale ptBR)
**Apply to:** `inicioDaParcelaAtual` and the edit-mode current-parcela display.

### shadcn Select in a RHF form
**Source:** `TransactionSheet.tsx:654-678` (Select + value/onValueChange) wrapped via `Controller` (RHF, as in the Switches already in FixedAccountSheet.tsx:275-293).
**Apply to:** FixedAccount category picker.

### Server Action passthrough (no action change)
**Source:** `actions.ts:61-99` — `safeParse` → `getUserId` (session, never from input) → service spread → `revalidate()`. Adding `categoryId`/`parcelaAtual` to the schema requires NO action edit; `parsed.data` flows through.

### BRL/date formatting
**Source:** `src/lib/format.ts` — `formatBRL(cents)` (line 9), `formatDate(date)` (line 22). Already used in the Sheet (import line 16). Use for any parcela-total preview.

---

## No Analog Found

None. Every change reuses an existing Fase 10/12/13 pattern.

---

## Metadata

**Analog search scope:** `prisma/`, `src/app/(authed)/visao-geral/_lib/`, `src/app/(authed)/contas-fixas/`, `src/app/(authed)/lancamentos/_components/`, `src/components/ui/`, `src/lib/`
**Confirmed untouched:** empresa flows (reader/partition are Casa-scoped `empresaId: null`); FIXA recorrencia (only PARCELADA input UI changes; FIXA path in `decidirLinhaDoMes` unchanged); "posso gastar" total (driven by `getContasPagoCents` + `getEmAbertoCasa`, not by the bloco reader).

---

## PATTERN MAPPING COMPLETE

**Phase:** 14 - Categoria na conta fixa + "parcela X de N"
**Files classified:** 8
**Analogs found:** 8 / 8

### Coverage
- Files with exact analog: 8
- Files with role-match analog: 0
- Files with no analog: 0

### Key Patterns Identified
- GENERATION is a single-line change: `geracao-mensal.ts:295` → `conta.categoryId ?? categoria.id`.
- READER change is a one-line filter swap mirroring `getContasPagoCents` (`name:'Contas fixas'` → `tipo:'CONTA'`, keep `empresaId:null`).
- Category Select copies TransactionSheet.tsx:654-678 via RHF `Controller`; needs `categories` plumbed through loader → Table/Tab → Sheet.
- "Parcela atual" adds a pure inverse (`inicioDaParcelaAtual`) beside the Fase 13 `date-fns` helpers; `parcelaInicioMonth` stays the stored field, derived client-side.

### Risk Verdict (explicit)
- **No double-count, total unchanged.** Partition is tipo-based (`getContasPagoCents`) + uncategorized em-aberto (`getEmAbertoCasa`); the bloco reader feeds only the display list. The reader switch makes the list match the already-tipo-based chip.
- **Empresa + FIXA recorrencia untouched.**

### File Created
`.planning/phases/14-categoria-fixa-parcela-atual/14-PATTERNS.md`

### Ready for Planning
Pattern mapping complete. Planner can reference exact files, line numbers, and excerpts above.
