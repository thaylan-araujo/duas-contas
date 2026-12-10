---
phase: quick-261209-tzf
plan: 01
subsystem: contas-fixas
tags: [fixed-account, receitas-recorrentes, geracao-mensal, prisma-migration]
requires: []
provides:
  - "FixedAccount.direcao (enum DirecaoFixa) com default DESPESA"
  - "montarLinhaPorDirecao (RECEITA→ENTRADA/PAGO, resto→SAIDA/EM_ABERTO)"
  - "Form Contas fixas com toggle Despesa/Receita"
  - "Tela /contas-fixas em duas seções (Contas fixas / Receitas recorrentes)"
affects:
  - prisma/schema.prisma
  - src/app/(authed)/visao-geral/_lib/geracao-mensal.ts
  - src/app/(authed)/contas-fixas/_lib/schema.ts
  - src/app/(authed)/contas-fixas/_components/FixedAccountSheet.tsx
  - src/app/(authed)/contas-fixas/_components/FixedAccountTable.tsx
  - src/app/(authed)/contas-fixas/_components/NewEntityButtons.tsx
  - src/app/(authed)/lancamentos/_components/ContasFixasTabContent.tsx
tech-stack:
  added: []
  patterns:
    - "Enum de domínio próprio (DirecaoFixa) em vez de reusar TransactionType"
    - "Migração aditiva ADD COLUMN NOT NULL DEFAULT para retrocompat zero-quebra"
    - "zod .default('DESPESA') espelhando o padrão de recorrencia/.default('FIXA')"
key-files:
  created:
    - prisma/migrations/20261210004315_add_fixedaccount_direcao/migration.sql
  modified:
    - prisma/schema.prisma
    - src/app/(authed)/visao-geral/_lib/geracao-mensal.ts
    - src/app/(authed)/visao-geral/_lib/geracao-mensal.test.ts
    - src/app/(authed)/contas-fixas/_lib/schema.ts
    - src/app/(authed)/contas-fixas/_components/FixedAccountSheet.tsx
    - src/app/(authed)/contas-fixas/_components/FixedAccountTable.tsx
    - src/app/(authed)/contas-fixas/_components/NewEntityButtons.tsx
    - src/app/(authed)/lancamentos/_components/ContasFixasTabContent.tsx
    - spec.md
decisions:
  - "Enum DirecaoFixa separado de TransactionType para não confundir SAIDA/ENTRADA no cadastro da fixa"
  - "Receita grava date=dueDate=dia do mês mesmo sendo PAGO — mantém a idempotência via @@unique(fixedAccountId,dueDate)"
  - "Receita nunca usa parcelamento/isVariableAmount — ramo simples e byte-separado no service para não tocar a lógica de despesa"
metrics:
  duration: ~8min
  completed: 2026-12-10
  tasks: 3
  files: 10
migration: 20261210004315_add_fixedaccount_direcao
status: complete
---

# Phase quick-261209-tzf Plan 01: Receitas recorrentes junto com Contas fixas — Summary

Receitas recorrentes (Casa) agora são cadastradas junto com as Contas fixas reaproveitando toda a infra existente; cada receita entra automaticamente todo mês como uma Transaction ENTRADA já recebida (status PAGO) no dia escolhido, usando a categoria da fixa, sem tocar despesas/parcelamento.

## O que foi feito

### Task 1 — Migração aditiva (campo `direcao` na FixedAccount)
- Novo enum `DirecaoFixa { DESPESA, RECEITA }` no `schema.prisma` (comentário pt-BR explicando os dois modos).
- Campo `direcao DirecaoFixa @default(DESPESA)` em `FixedAccount` (logo após `amountCents`).
- Migração gerada com `--create-only`, SQL inspecionado ANTES de aplicar: apenas `CREATE TYPE "DirecaoFixa"` + `ALTER TABLE "FixedAccount" ADD COLUMN "direcao" "DirecaoFixa" NOT NULL DEFAULT 'DESPESA'`. Nenhum DROP/TRUNCATE/recriação — **zero perda de dados**. Aplicada via DIRECT_URL (porta 5432) + `prisma generate`.
- **Nome do diretório da migration:** `20261210004315_add_fixedaccount_direcao`
- Toda fixa já existente passa a ser DESPESA (default no nível do banco).

### Task 2 — Geração mensal entende direção (TDD)
- RED: 3 testes de `montarLinhaPorDirecao` (DESPESA→SAIDA/EM_ABERTO, RECEITA→ENTRADA/PAGO, valor desconhecido→default seguro) commitados falhando.
- GREEN: função pura `montarLinhaPorDirecao` + ramo RECEITA simples em `gerarContasDoMesService` (valor fixo, `estimatedCents=null`, description=nome, sem parcelamento/estimativa). `type`/`status` derivados da direção; `date=dueDate=dia escolhido` para preservar idempotência. Despesa e parcelamento intactos.
- zod `fixedAccountBase` ganhou `direcao: z.enum(['DESPESA','RECEITA']).default('DESPESA')` — flui sozinho pelo service/action.

### Task 3 — Form, duas seções e spec
- **FixedAccountSheet:** controle segmentado Despesa/Receita no topo; em RECEITA esconde parcelamento, "valor variável (a definir)", débito automático e "onde"; rótulo "Dia que recebe"; título dinâmico ("Nova/Editar receita recorrente"); submit força `recorrencia=FIXA` e `isVariableAmount=false`.
- **NewFixedAccountButton:** prop `direcao` (rótulo e sheet corretos).
- **FixedAccountTable:** prop `direcao` — "Recebe dia X", sem selo de débito, empty state próprio de receita.
- **ContasFixasTabContent:** separa `fixedAccounts` por direção e renderiza duas seções; o mesmo "Gerar contas do mês" passa a lançar também as receitas.
- **spec.md:** item aditivo descrevendo Receitas recorrentes na seção 4.

## Verificação
- `npx prisma validate`: schema válido; SQL da migração aditivo confirmado (ADD COLUMN DEFAULT 'DESPESA', sem DROP).
- `npx vitest run`: **600/600 verdes** (inclui os 3 novos testes de `montarLinhaPorDirecao`).
- `npx prisma generate && rm -rf .next && npx next build` (sem --turbopack): **build limpo**, sem erro de tipo.
- T-tzf-04 verificado por leitura: `a-pagar/_lib/service.ts`, `calendario/_lib/service.ts` e `contas-fixas-bloco` filtram `type: 'SAIDA'` → a ENTRADA gerada não vaza para "A pagar", bloco Contas fixas nem calendário.

## Deviations from Plan
None — plano executado exatamente como escrito. Além do que o plano já previa, o form também esconde "Débito automático" e "Onde" na receita (coerência: nenhum deles se aplica a uma entrada já recebida; `local`/`autoDebit` já eram descartados/irrelevantes no submit do ramo receita).

## Teste manual (como o usuário confirma)
1. Abrir /contas-fixas → seção "Receitas recorrentes" → "Nova receita recorrente".
2. Cadastrar (ex.: Salário, dia 5, R$ 3.000,00, categoria) — note que não aparece parcelamento nem "a definir".
3. Clicar "Gerar contas do mês" → a receita aparece como ENTRADA paga em Lançamentos e soma no "dinheiro do mês".
4. Confirmar que ela NÃO aparece em "A pagar" nem no calendário; re-gerar o mês não duplica.

## Self-Check: PASSED
- prisma/migrations/20261210004315_add_fixedaccount_direcao/migration.sql — FOUND
- Commit 78c4428 (migração) — FOUND
- Commit 620dc1e (test RED) — FOUND
- Commit 791512a (geração GREEN) — FOUND
- Commit e736da1 (form + seções + spec) — FOUND

## TDD Gate Compliance
Task 2 seguiu RED (620dc1e, `test(...)`) → GREEN (791512a, `feat(...)`). Sem REFACTOR necessário.
