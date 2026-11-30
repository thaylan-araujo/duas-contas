# Phase 12: Casa em 3 blocos (Contas/Variável/Metas) — Pattern Map

**Mapped:** 2026-11-30
**Files analyzed:** 11 (3 MIGRATION/DATA · 3 CALC · 3 READ-ONLY-UI · 2 TAB-EDIT)
**Analogs found:** 11 / 11 (todos têm precedente no próprio repo)

> Regra de ouro desta fase: **limite só em categoria VARIAVEL**. Nenhuma mudança
> altera o **total** de "posso gastar" (só reparticiona os chips). O lado
> **Empresa** (P&L/consolidado) fica **intocado** — tudo abaixo é Casa (`empresaId null`).

---

## File Classification

| Arquivo (novo/modificado) | Classe | Papel | Fluxo | Analog mais próximo | Match |
|---|---|---|---|---|---|
| `prisma/schema.prisma` (Category.tipo + enum) | MIGRATION | model | schema | `Transaction.status` + `enum TransactionStatus` (pago-a-pagar) | exact |
| `prisma/migrations/XXXX_add_category_tipo/migration.sql` | MIGRATION+DATA | migration | batch/backfill | `20261127165023_add_pago_a_pagar` (enum+default) + backfill `UPDATE` | role-match (nenhuma migração atual tem UPDATE) |
| `prisma/seed.ts` (tipo nas 5 categorias Casa) | DATA | seed | batch | bloco "Categorias padrão — Casa" (linhas 51–74) | exact |
| `lancamentos/_lib/schema.ts` (categoryCreate/Update + tipo) | CALC | schema | transform | `categoryCreateSchema` / `categoryUpdateSchema` (linhas 46–59) | exact |
| `lancamentos/_lib/service.ts` + `actions.ts` (tipo no CRUD) | CALC | service/action | CRUD | `createCategoryService` (240–260) / `updateCategoryService` | exact |
| `visao-geral/_lib/service.ts` `getCategorySpending` (filtrar VARIAVEL) | CALC | service | CRUD/aggregate | próprio `getCategorySpending` (144–183) | exact |
| `visao-geral/_lib/contas-fixas-bloco.ts` + `loader.ts` (3 chips) | CALC | pure+loader | transform | `computeChipsContasFixas` (78–106) | exact |
| `visao-geral/page.tsx` (3 blocos + remover duplicata semanal) | READ-ONLY-UI | page | request-response | própria `page.tsx` (79–149) | exact |
| `visao-geral/_components/*` (blocos Contas/Variável/Metas) | READ-ONLY-UI | component | — | `ContasFixasBloco`, `CategoriaTetoList readOnly`, `GoalCard` | exact |
| `lancamentos/_components/TetosTabContent.tsx` → "Limites" (só VARIAVEL) | TAB-EDIT | component | request-response | próprio `TetosTabContent` (1–48) | exact |
| `lancamentos/_components/{LancamentosTabs,ManageCategoriesSheet}.tsx` | TAB-EDIT | component | — | `LancamentosTabs` (76–78) + `ManageCategoriesSheet` (renderCategoryRow) | exact |

---

## Pattern Assignments

### 1. MIGRATION — `prisma/schema.prisma` + nova migração + seed

**Classe: MIGRATION + DATA (backfill — tratar com cuidado, não é só schema).**

**Analog schema (enum + default aditivo):** `prisma/schema.prisma` linhas 33 (`enum TransactionStatus`) e 118 (`status TransactionStatus @default(PAGO)`). Copiar exatamente esse molde:

```prisma
enum CategoriaTipo {
  CONTA
  VARIAVEL
}

model Category {
  // ... campos existentes ...
  kind   CategoryKind?            // null para Casa; RECEITA/CUSTO p/ empresa
  tipo   CategoriaTipo @default(VARIAVEL) // Casa-only; ignorado em empresa
}
```

Nota de design (do CONTEXT/design): o `tipo` é conceito **da Casa**. Categorias de empresa recebem o default `VARIAVEL` mas o campo é ignorado — a UI de tipo só aparece para `empresaId null` (ver bloco TAB-EDIT). Não criar constraint que relacione `tipo` a `empresaId`.

**Analog migração aditiva (enum + default):** `20261127165023_add_pago_a_pagar/migration.sql` linhas 1–11:
```sql
CREATE TYPE "TransactionStatus" AS ENUM ('PAGO', 'EM_ABERTO');
ALTER TABLE "Transaction" ADD COLUMN "status" "TransactionStatus" NOT NULL DEFAULT 'PAGO';
```
Para a Fase 12:
```sql
CREATE TYPE "CategoriaTipo" AS ENUM ('CONTA', 'VARIAVEL');
ALTER TABLE "Category" ADD COLUMN "tipo" "CategoriaTipo" NOT NULL DEFAULT 'VARIAVEL';
```

**⚠️ BACKFILL — CUIDADO (passo NÃO coberto por nenhuma migração atual).** Nenhuma migração em `prisma/migrations/` contém um `UPDATE` de dados (todas são DDL puro). Este é o primeiro backfill hand-editado, **análogo em espírito** ao índice `NULLS NOT DISTINCT` hand-editado que o repo já pratica (ver `schema.prisma` linhas 95–97). Append ao `.sql` gerado, escopado a `empresaId IS NULL` (Casa):

```sql
-- Backfill: categorias da Casa que são obrigações → CONTA (resto fica VARIAVEL pelo default)
UPDATE "Category" SET "tipo" = 'CONTA'
WHERE "empresaId" IS NULL AND "name" IN ('Contas fixas', 'Cartão', 'Parcelas');
```
Processo (CLAUDE.md + design §5): **backup antes**; `DIRECT_URL`/5432; `prisma migrate diff`/`deploy`; **nunca shadow-db** no banco real.

**Backfill + seed devem concordar (DATA).** `prisma/seed.ts` linhas 51–74 semeiam só 5 categorias Casa: `Alimentação, Combustível, Lazer, Contas fixas, Outros`. Das 5, só **"Contas fixas"** vira `CONTA`; as outras 4 ficam `VARIAVEL`. O CONTEXT menciona `Cartão`/`Parcelas` no backfill, mas o seed **não** os cria — incluir no `IN (...)` é inofensivo (idempotente) e cobre bancos que os tenham criado à mão. Atualizar o seed para gravar `tipo` explícito em cada categoria (adicionar `tipo: 'CONTA' | 'VARIAVEL'` no `data:` da linha 69) para que um seed novo nasça já classificado, sem depender do default.

---

### 2. CALC — schema/service/action da categoria (campo `tipo`)

**Classe: CALC (CRUD). Discricionário do CONTEXT: onde marcar o tipo.**

**Analog schema:** `lancamentos/_lib/schema.ts` linhas 46–59. Estender `categoryCreateSchema` e `categoryUpdateSchema` com `tipo`:
```ts
export const categoryCreateSchema = z.object({
  name: z.string().min(1).max(50),
  empresaId: z.string().nullable(),
  kind: z.enum(['RECEITA', 'CUSTO']).nullable().optional(),
  tipo: z.enum(['CONTA', 'VARIAVEL']).default('VARIAVEL'), // Casa-only
})
// categoryUpdateSchema também ganha `tipo` opcional (editar o tipo de categoria existente)
```

**Analog service:** `lancamentos/_lib/service.ts`
- `createCategoryService` (240–260): adicionar `tipo: data.tipo ?? 'VARIAVEL'` no `data:` do `prisma.category.create`.
- `updateCategoryService` (267–288): hoje só atualiza `name` e **bloqueia default** (linha 280). Para permitir trocar o tipo de uma categoria padrão (ex.: marcar "Contas fixas" como CONTA já vem do backfill; o usuário pode querer reclassificar "Outros"), decidir no planejamento se o guard `isDefault` também veta edição de `tipo`. Recomendado: permitir editar `tipo` mesmo em default (só `name` fica travado).

**Analog action:** `lancamentos/_lib/actions.ts` linhas 169–200 (`createCategoryAction`/`updateCategoryAction` já usam `safeParse` dos schemas) — nenhuma mudança estrutural, só o schema estendido flui.

---

### 3. CALC — `getCategorySpending` filtrar por `tipo` VARIAVEL (bloco Variável)

**Classe: CALC (aggregate). Discricionário: evitar dupla contagem.**

**Analog (o próprio):** `visao-geral/_lib/service.ts` linhas 144–183. Hoje agrupa toda SAIDA PAGO por categoria. O **bloco Variável** quer só categorias `VARIAVEL`. Duas rotas:
- adicionar `category: { is: { tipo: 'VARIAVEL' } }` no `where` do `groupBy` (linhas 154–164), **ou**
- um novo `getVariavelCategorySpending` espelhando o padrão de `getContasFixasLancamentosMes` (290–317), que já filtra por categoria (`category: { is: { name: 'Contas fixas', empresaId: null } }`).

Gêmeo a sincronizar: `planejamento/_lib/service.ts` `getCasaCategorySpending` (22–57) é o espelho Casa-fixo (comentário "gêmeo de visao-geral", linha 35). O loader `planejamento/_lib/loader.ts` (76–85) consome esse resultado para montar `CategoriaAcompanhamento`. Se filtrar VARIAVEL na origem, as listas de limites (aba Limites) e o bloco Variável ficam consistentes.

**Leitores R-1 (PAGO) intactos:** `getTotalSpent` (54–75), `getWeeklySpending` (189–224), `getCasaWeeklyTransactions` (123–153) continuam PAGO, como na Fase 10. **Não** adicionar filtro de `tipo` neles — eles alimentam o total/semanal.

---

### 4. CALC — 3 chips (Contas / Variável / Metas) sem mudar o total

**Classe: CALC (transform puro). TRAVADO: total inalterado; Metas fora da subtração.**

**Analog (o próprio):** `visao-geral/_lib/contas-fixas-bloco.ts` `computeChipsContasFixas` (78–106). Hoje já produz 3 valores reconciliados sem sobreposição:
- `contasFixasCents` = Σ fixas (PAGO=amount, EM_ABERTO="a definir"=estimated senão amount)
- `jaPagoCents` = totalSpentPago
- `variavelCents` = `max(0, totalSpentPago − fixasPagas)` (linha 103 — **garante não-negativo e sem dupla contagem**)

**Reparticionamento da Fase 12.** O design (§6) redefine os 3 blocos por **origem da despesa**, não só por categoria "Contas fixas":
- **📄 Contas** = fixas geradas (`fixedAccountId != null`) **+** em aberto (com vencimento) **+** categoria `tipo=CONTA`.
- **🛒 Variável** = gasto PAGO das categorias `tipo=VARIAVEL`.
- **🎯 Metas** = Goals, **só acompanhamento — NÃO descontam** (travado 30/11).

`loader.ts` (77–94) já calcula `comprometidoCents`/`possoGastarCents` via `computeComprometido`/`computePossoGastar` (de `planejamento/_lib/comprometido`). **Manter essas duas funções intactas** → o total `posso gastar = renda − comprometido` não muda. Só a **partição** `contasFixasCents`/`variavelCents` que alimenta o hero muda de molde (de "categoria Contas fixas" para "despesa-conta").

**⚠️ RISCO DE DUPLA CONTAGEM (flag do CONTEXT — discricionário §Claude's Discretion).** Uma despesa pode cair em Contas por **dois** critérios ao mesmo tempo:
1. gerada de conta fixa (`fixedAccountId != null`), e
2. estar numa categoria `tipo=CONTA` (ex.: "Contas fixas" vira `tipo=CONTA` no backfill).

Hoje `getContasFixasLancamentosMes` casa **pela categoria nome "Contas fixas"** (linha 304) — que agora é `tipo=CONTA` e tem `fixedAccountId`. Se o bloco Contas somar "categoria CONTA" + "fixedAccountId" + "em aberto" ingenuamente, essas linhas entram 2–3×. **Derivar o conjunto Contas por UNIÃO de IDs de transação (dedupe por `transaction.id`), não por soma de três agregados independentes.** A matemática de `computeChipsContasFixas` (um loop sobre a lista de transações, não três `aggregate`) é exatamente o molde correto a seguir — reusar o padrão "uma lista de transações → um reduce" e aplicá-lo ao conjunto deduplicado de despesas-conta.

---

### 5. READ-ONLY-UI — `visao-geral/page.tsx`: 3 blocos + remover a duplicata semanal

**Classe: READ-ONLY-UI (Fase 11 — editar só em Lançamentos; aqui só links).**

**Analog (o próprio):** `page.tsx` linhas 79–149. Reorganizar na ordem do UI-SPEC: Hero → 📄 Contas → 🛒 Variável → 🎯 Metas → (1 gráfico opcional).

Componentes a reusar (todos já existem):
- **Hero:** `HeroPossoGastar` (85–94) — já recebe `contasFixasCents`/`variavelCents`/`jaPagoCents`.
- **📄 Contas:** `ContasFixasBloco ... readOnly` (100–105) + Link `editarContasFixasHref` → `/lancamentos?aba=contas-fixas`. Sem barra de limite (já é o comportamento).
- **🛒 Variável:** `CategoriaTetoList ... readOnly` (119–124) + `GastoSemanalAuto semanas=` (132, teto semanal R$500 reusado) + Link → `/lancamentos?aba=limites` (renomear `editarTetosHref`, linha 46, de `aba=tetos` para `aba=limites`).
- **🎯 Metas:** novo bloco read-only reusando `GoalCard` (ver §7). Link → `/metas`.

**⚠️ REMOVER A DUPLICATA SEMANAL (decisão travada).** Há **dois** renders do mesmo dado semanal:
- `WeeklyBarChart data={weeklySpending}` (linha 147) — gráfico recharts.
- `GastoSemanalAuto semanas={acompanhamento.semanas}` (linha 132) — quebra semana-a-semana por categoria.

Manter **um só** (UI-SPEC §5: "≤1 gráfico"). `GastoSemanalAuto` é o acompanhamento semanal com teto (pertence ao bloco Variável); candidato a remover é o `WeeklyBarChart` (linha 147) OU mantê-lo como o único gráfico e remover a quebra textual — **decisão de layout do builder** (UI-SPEC "qual gráfico fica"). `CategorySpendingBars` (145) é o outro gráfico candidato. Planner: cortar um dos dois renders semanais; não ambos os gráficos.

---

### 6. READ-ONLY-UI — componentes dos blocos (reuso)

| Bloco | Componente a reusar | Fonte | Observação |
|---|---|---|---|
| 📄 Contas | `ContasFixasBloco` (`readOnly`) | `visao-geral/_components/ContasFixasBloco.tsx` | StatusPill (pago/aberto), vencimento, "a definir" já implementados |
| 🛒 Variável | `CategoriaTetoList` (`readOnly`) + `GastoSemanalAuto` | planejamento/_components | barra gasto/limite verde/amarelo/vermelho já existe |
| 🎯 Metas | `GoalCard` | `contas-fixas/_components/GoalCard.tsx` (1–124) | barra de progresso (87–102); mostra "guardado/alvo" |

`GastoSemanalAuto` (`planejamento/_components/GastoSemanalAuto.tsx`, header "Gastos por semana" linha 16) é a quebra semana-a-semana.

---

### 7. 🎯 Metas na Visão Geral — read-only (reuso)

**Analog:** `metas/page.tsx` (linhas 5–18) já mostra o padrão de reuso: `loadContasFixasData(userId)` → pega só `goals` → `GoalCard`. Na Visão Geral, carregar goals via o mesmo `loadContasFixasData` (de `contas-fixas/_lib/loader`) e renderizar `GoalCard` (ou uma variante compacta read-only). **Metas NÃO entram no cálculo** — puramente visual (barra de progresso). `GoalCard` tem botões editar/excluir (52–67); numa Visão Geral só-leitura, ou esconder essas ações (prop `readOnly`) ou usar um card compacto novo. Isto é o único ponto **NET-NEW** potencial (card de meta read-only), e ainda assim copiando a barra de `GoalCard` (87–102).

---

### 8. TAB-EDIT — aba "Tetos & categorias" → "Limites" (só VARIAVEL)

**Classe: TAB-EDIT.**

**Analog (o próprio):** `lancamentos/_components/TetosTabContent.tsx` (1–48). Mudanças:
1. Título (34–36) `"Tetos & categorias"` → **"Limites"**; subtítulo microcopy do UI-SPEC.
2. Filtrar `categorias` para **só VARIAVEL** antes de passar ao `CategoriaTetoList` (linha 45). Vem de `loadAcompanhamentoData` (28) → que vem de `getCasaCategorySpending`; se §3 já filtrou na origem, nada a fazer aqui; senão, filtrar por `tipo` neste componente.
3. Microcopy por linha: "Definir teto" → **"Definir limite de <categoria>"** — vive no `InlineCategoriaTetoEditor` (`planejamento/_components`), não neste arquivo.

**Analog aba/label:** `LancamentosTabs.tsx` linhas 26, 33, 76–87 — a `TabsTrigger value="tetos"` com texto "Tetos & categorias" (76–78) e prop `tetos`. Renomear label para "Limites"; o `value="tetos"` pode virar `"limites"` (atualizar o deep-link `?aba=limites` em `page.tsx` linha 46 e o roteamento da aba na `lancamentos/page.tsx`). Preferível renomear value para `limites` por consistência com os links da Visão Geral.

---

### 9. TAB-EDIT — marcar o tipo da categoria (Conta/Variável)

**Classe: TAB-EDIT. Discricionário do CONTEXT: onde marcar o tipo.**

**Analog:** `ManageCategoriesSheet.tsx` `renderCategoryRow` (81–171). Hoje a linha Casa só edita `name` inline (89–124). Adicionar um toggle/segmented Conta|Variável por linha Casa (`casaCategories`, linha 36), chamando `updateCategoryAction` com o novo `tipo` (schema estendido em §2). Mostrar só no grupo **Casa** (177–189), nunca no grupo Empresa (191–205) — o tipo é conceito da Casa. É o lugar recomendado pelo design §7.

---

## Shared Patterns

### Query sempre escopada por `userId` + janela de mês
**Fonte:** `visao-geral/_lib/service.ts` `monthRange`/`monthRegex` (5, 59–62) — todo leitor valida `monthRegex` e filtra `userId` + `empresaId`. **Aplicar a:** qualquer novo leitor de VARIAVEL/Contas.

### Casa = `empresaId: null`, Empresa intocada
**Fonte:** onipresente (`service.ts` 68, 94, 127; etc.). **Aplicar a:** todo novo código desta fase filtra `empresaId: null`. Nenhuma query/UI de empresa muda.

### Funções puras de cálculo separadas do Prisma
**Fonte:** `contas-fixas-bloco.ts` (puro) vs `service.ts` (Prisma); `planejamento/_lib/acompanhamento.ts` (puro) vs `service.ts`. **Aplicar a:** partição dos 3 chips → função pura testável (há `contas-fixas-bloco.test.ts`, `comprometido.test.ts` como molde de teste).

### Formatação pt-BR
**Fonte:** `src/lib/format.ts` — `formatBRL(cents)` (9) e `formatDate(date)` (22). **Aplicar a:** todo valor R$/data nos blocos.

### Refresh pós-mutação nas abas
**Fonte:** `LancamentosTabs.tsx` (42–54) — `router.refresh()` em focus/visibility. Já cobre edição de tipo/limite sem F5; nenhuma mudança necessária além de renomear a aba.

---

## No Analog Found

| Arquivo | Classe | Motivo |
|---|---|---|
| Card de Meta **read-only compacto** na Visão Geral (se criado) | NET-NEW | `GoalCard` tem ações de edição; um card só-leitura é novo — mas copia a barra de progresso (GoalCard 87–102). Único NET-NEW real. |
| Backfill `UPDATE` na migração | MIGRATION+DATA | Nenhuma migração atual tem `UPDATE` de dados; segue o precedente de SQL hand-editado (NULLS NOT DISTINCT), não um analog de backfill. |

---

## Guardrails confirmados (checklist p/ o planner)

- [x] **Total "posso gastar" inalterado** — `computeComprometido`/`computePossoGastar` não mudam; só a partição dos chips.
- [x] **Metas fora da subtração** — só acompanhamento (travado 30/11).
- [x] **Empresa intocada** — tudo filtra `empresaId: null`; P&L/consolidado não tocados.
- [x] **Limite só em VARIAVEL** — aba Limites filtra `tipo=VARIAVEL`; UI de limite nunca aparece em CONTA.
- [x] **Leitores R-1 (PAGO) intactos** — `getTotalSpent`/semanal continuam PAGO.
- [⚠️] **Dupla contagem Contas** — deduplicar despesas-conta por `transaction.id` (categoria CONTA ∪ fixedAccountId ∪ em-aberto), nunca somar 3 agregados.
- [⚠️] **Backfill** — backup antes, DIRECT_URL/5432, sem shadow-db; seed e backfill concordam.
- [x] **Remover duplicata semanal** — cortar `WeeklyBarChart` OU a quebra de `GastoSemanalAuto` (não ambos os gráficos; ≤1 gráfico).

## Metadata

**Escopo de busca:** `prisma/`, `src/app/(authed)/{visao-geral,lancamentos,planejamento,contas-fixas,metas}/`, `src/lib/`
**Arquivos lidos:** schema.prisma, 3 migrações, seed.ts (grep), 2 schema.ts, 3 service.ts, 2 loader.ts, contas-fixas-bloco.ts, visao-geral/page.tsx, TetosTabContent, LancamentosTabs, ManageCategoriesSheet, GoalCard, metas/page.tsx (grep), format.ts (grep)
**Data:** 2026-11-30

## PATTERN MAPPING COMPLETE
