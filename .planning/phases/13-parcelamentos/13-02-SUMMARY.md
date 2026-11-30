---
phase: 13-parcelamentos
plan: 02
subsystem: contas-fixas / cadastro de parcelamento
tags: [parcelamento, zod, react-hook-form, form, ui]
requires:
  - prisma/schema.prisma (FixedAccount.recorrencia/totalParcelas/parcelaInicioMonth/local — 13-01)
  - src/app/(authed)/contas-fixas/_lib/schema.ts (fixedAccountSchema estendido)
provides:
  - "fixedAccountSchema com recorrencia/totalParcelas/parcelaInicioMonth/local + refine condicional"
  - "FixedAccountFormInput (z.input) / FixedAccountFormData (z.output)"
  - "FixedAccountSheet com toggle 'É parcelado?' + campos condicionais + campo 'Onde'"
affects:
  - "cadastro/edição de contas fixas (/contas-fixas)"
tech-stack:
  added: []
  patterns:
    - "zod base+refine (igual ao goalBase) para o update poder .extend() antes do refine"
    - ".default('FIXA') + useForm<z.input, unknown, z.output> para casar o Resolver do RHF com defaults zod"
    - "Controller boolean↔enum (checked === 'PARCELADA' / onChange v ? 'PARCELADA' : 'FIXA')"
key-files:
  created: []
  modified:
    - src/app/(authed)/contas-fixas/_lib/schema.ts
    - src/app/(authed)/contas-fixas/_components/FixedAccountSheet.tsx
    - src/app/(authed)/contas-fixas/_lib/service.test.ts
decisions:
  - "Mantido .default('FIXA') no enum para retrocompat (input sem recorrencia parseia FIXA); o input/output divergente foi resolvido com useForm de 3 generics (z.input/z.output) em vez de remover o default e quebrar o teste existente"
  - "onSubmit normaliza: FIXA zera totalParcelas/parcelaInicioMonth; strings vazias de local viram undefined — não grava '' no banco; action/service inalterados (os campos viajam no data parseado)"
  - "Default do mês da 1ª parcela aplicado ao ligar o toggle (setValue para currentMonth) em vez de no defaultValues, para não poluir o form FIXA"
metrics:
  duration: ~12min
  completed: 2026-11-30
status: complete
---

# Phase 13 Plan 02: Fatia 2 — Cadastro do parcelamento Summary

Toggle "É parcelado?" no FixedAccountSheet (espelhando o isVariableAmount): ligado revela nº de parcelas, mês da 1ª parcela (default = mês atual) e o hint "Total: R$ X (N parcelas)", com o rótulo do valor virando "Valor da parcela"; campo opcional "Onde" (local) sempre visível (serve também às fixas). O fixedAccountSchema foi estendido no padrão base+refine com um refine condicional que exige nº/mês da 1ª apenas quando PARCELADA. Actions/service inalterados — os 4 campos novos viajam no data parseado até o `prisma.create/update({ data })`.

## O que foi entregue

- **Task 1 (schema):** `fixedAccountBase` (sem refine) com os campos atuais + `recorrencia: z.enum(['FIXA','PARCELADA']).default('FIXA')`, `totalParcelas: int positive optional`, `parcelaInicioMonth: regex /^\d{4}-\d{2}$/ optional`, `local: string optional`. Dois `.refine` (um por campo faltante, para a mensagem pt-BR cair no `path` certo) exigem totalParcelas E parcelaInicioMonth só quando PARCELADA. `fixedAccountSchema = base.refine().refine()`; `updateFixedAccountSchema = base.extend({id}).refine().refine()` — forma extend-then-refine preservada (não ZodEffects estendido). Exportados `FixedAccountFormData` (z.output) e `FixedAccountFormInput` (z.input).
- **Task 2 (form):** `ExistingFixedAccount` ganhou os 4 campos (`totalParcelas`/`parcelaInicioMonth`/`local` como `… | null`). defaultValues + ambos os ramos do reset preenchem os campos (edição coalesce `null → undefined/''`). `const watchParcelado = watch('recorrencia') === 'PARCELADA'`. Switch "É parcelado?" (Controller boolean↔enum, min-h-[44px]); ao ligar, pré-preenche `parcelaInicioMonth` com o mês atual via `setValue`. Quando `watchParcelado`: rótulo "Valor da parcela", hint "Total: {formatBRL(valor × N)} (N parcelas)", input numérico "Nº de parcelas" (min 1, valueAsNumber) e "Mês da 1ª parcela" (type="month"). Campo "Onde" (local) renderizado SEMPRE. `useForm<FixedAccountFormInput, unknown, FixedAccountFormData>` casa o Resolver com o `.default` do zod. `onSubmit` normaliza o payload antes de chamar o action.

## Provas (hard constraints)

- Toggle desligado = form idêntico ao de hoje: rótulo "Valor", sem nº/mês/hint; FIXA não exige campos de parcela (teste `FIXA não exige nº de parcelas nem mês da 1ª`).
- Ligado: aparecem nº de parcelas + mês da 1ª + hint "Total: R$ … (N parcelas)"; rótulo do valor vira "Valor da parcela".
- "Onde" (local) disponível também com o toggle desligado (teste `local é opcional também para FIXA`).
- Refine condicional: PARCELADA sem os campos falha com a mensagem no `path` correto; PARCELADA completa passa (testes dedicados). FIXA sem `recorrencia` explícita parseia como FIXA (retrocompat — `.default`).
- Edição pré-preenche recorrencia/totalParcelas/parcelaInicioMonth/local (reset coalesce null).
- userId continua vindo da sessão no action (inalterado); schema/engine 13-01 não tocados.

## Verificação

- `npx vitest run`: **286 passed** (279 antes + 7 novos do refine PARCELADA/FIXA). Nenhum teste existente quebrado.
- `npx tsc --noEmit`: limpo (exit 0).
- `npm run build`: limpo (exit 0); /contas-fixas compila (173 kB First Load).
- Smoke manual sugerido: abrir "Nova conta fixa" → ligar "É parcelado?" → ver nº de parcelas + mês da 1ª (default mês atual) + total → salvar → reabrir em edição e confirmar o pré-preenchimento.

## Deviations from Plan

**Mantido `.default('FIXA')` no enum (ajuste ao <action> da Task 1):** o plano pede o padrão base+refine como no goal; a primeira tentativa foi `recorrencia: z.enum([...])` SEM default, mas isso (a) deixava o input do zod exigindo recorrencia e quebrava o teste existente `aceita uma conta fixa válida` (fixture sem recorrencia), e (b) gerava mismatch no Resolver do react-hook-form. Decisão: manter `.default('FIXA')` (retrocompat real — o action re-parseia input que pode vir sem recorrencia) e resolver o mismatch com o padrão oficial do RHF `useForm<z.input, unknown, z.output>` + o novo tipo `FixedAccountFormInput`. Cumpre literalmente "FIXA não exige os campos de parcela" e "FIXA = exatamente o de hoje". Classifico como Rule 1/3 (corrigir quebra de teste + blocker de tipo) sem mudar a intenção do plano.

**+7 testes de schema (Rule 2 — validação crítica testável):** adicionei cobertura do refine condicional no mesmo arquivo/estilo do `goalSchema` (service.test.ts), provando o gate PARCELADA/FIXA e as mensagens pt-BR por campo. Não altera comportamento; só blinda o `.refine` novo.

Fora isso: plano executado como escrito. Actions/service NÃO mudaram de forma.

## Known Stubs

Nenhum. Os 4 campos agora fluem do form → action → service → Prisma. A exibição da parcela "N/total" na aba Contas / Visão Geral (UI-SPEC §Bloco Contas) é de fatias seguintes — não é stub desta fatia (o cadastro).

## Threat Flags

Nenhuma superfície nova além da já mapeada no `<threat_model>` do plano. T-13-05 (tampering nos campos de parcela) mitigado: `.refine` no schema + safeParse no action (inalterado) rejeitam input malformado; T-13-06/07 permanecem `accept` (userId da sessão; sem empresaId no form).

## Self-Check: PASSED

- src/app/(authed)/contas-fixas/_lib/schema.ts — FOUND
- src/app/(authed)/contas-fixas/_components/FixedAccountSheet.tsx — FOUND
- src/app/(authed)/contas-fixas/_lib/service.test.ts — FOUND
- Commit 32e8dc9 (feat schema + refine) — FOUND
- Commit 38271b0 (feat form toggle + campos + testes) — FOUND
