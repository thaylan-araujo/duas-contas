---
phase: 13-parcelamentos
plan: 03
subsystem: visao-geral / bloco Contas (display do parcelamento)
tags: [parcelamento, visao-geral, display, vitest, pure-helpers]
requires:
  - prisma/schema.prisma (FixedAccount.recorrencia/totalParcelas/parcelaInicioMonth/local — 13-01)
  - src/app/(authed)/visao-geral/_lib/geracao-mensal.ts (parcelaNumero/mesFinal/formatarMesAno — 13-01)
provides:
  - "getContasFixasLancamentosMes traz recorrencia/totalParcelas/parcelaInicioMonth/local por linha"
  - "linhaProgressoParcela (fn pura): 'faltam X de N · termina em mmm/aaaa' só p/ PARCELADA"
  - "render gated em PARCELADA da linha de progresso + local discreto no ContasFixasBloco"
affects:
  - "bloco 📄 Contas da Visão Geral (read-only) e da aba Contas de Lançamentos (interativo)"
tech-stack:
  added: []
  patterns:
    - "fn pura reusa os helpers de mês da 13-01 (date-fns parse/addMonths) — nunca toLocaleDateString"
    - "pass-through dos campos de parcela: ContaFixaLancamentoMes → FixaTransacao → LinhaContaFixa"
key-files:
  created: []
  modified:
    - src/app/(authed)/visao-geral/_lib/service.ts
    - src/app/(authed)/visao-geral/_lib/contas-fixas-bloco.ts
    - src/app/(authed)/visao-geral/_lib/contas-fixas-bloco.test.ts
    - src/app/(authed)/visao-geral/_components/ContasFixasBloco.tsx
decisions:
  - "Convenção 'faltam' = total − n + 1 (parcela atual conta como a pagar): 3/6 → 'faltam 4 de 6', seguindo o exemplo canônico da UI-SPEC e dos hard_constraints (não o número 3 citado de passagem no corpo da Task 2)"
  - "n (nº da parcela do mês) derivado do dueDate da linha (ano-mês) vs parcelaInicioMonth via parcelaNumero da 13-01 — sem aritmética manual de mês"
  - "Campos de parcela adicionados como NÃO-opcionais em FixaTransacao/LinhaContaFixa (espelham o pass-through do service); as fixtures existentes do teste ganharam defaults FIXA via spread"
metrics:
  duration: ~6min
  completed: 2026-11-30
status: complete
---

# Phase 13 Plan 03: Fatia 3 — Progresso do parcelamento no bloco Contas Summary

A parcela aparece no bloco 📄 Contas como conta a pagar "Caldas novas 3/6" (nome vem do `description` gerado na 13-01) com a linha de apoio discreta **"faltam X de N · termina em mmm/aaaa"** e, se houver, o `local` — tanto na Visão Geral (só-leitura) quanto na aba Contas de Lançamentos (interativo, marcando pago pelo fluxo da Fase 10). A leitura foi estendida com a metadata de parcela; uma fn pura `linhaProgressoParcela` (testada) formata o progresso só para PARCELADA; o render é gated em `recorrencia === 'PARCELADA'`. Marcar pago, a matemática dos chips e o "posso gastar" ficaram intactos.

## O que foi entregue

- **Task 1 (leitura estendida):** `getContasFixasLancamentosMes` (a leitura que alimenta o bloco, ~linha 395 — NÃO a outra de linha ~335) seleciona `recorrencia/totalParcelas/parcelaInicioMonth/local` da `fixedAccount` ao lado de `isVariableAmount`; a interface `ContaFixaLancamentoMes` ganhou os 4 campos; o map coalesce avulsos (sem fixa) para `FIXA/null`. Where/filtro de categoria/janela de mês inalterados (IDOR não afrouxado).
- **Task 2 (fn pura + TDD):** `FixaTransacao` e `LinhaContaFixa` carregam os 4 campos (pass-through — o loader passa `ContaFixaLancamentoMes[]` direto para `montarLinhasContasFixas`). `linhaProgressoParcela(linha)` retorna `null` para FIXA/metadata ausente (inclui `dueDate` nulo) e, para PARCELADA, `"faltam {total − n + 1} de {total} · termina em {formatarMesAno(mesFinal(inicio, total))}"`, com `n` derivado do ano-mês do `dueDate` via `parcelaNumero` (13-01). `computeChipsContasFixas`/`partition3Blocos`/ordenação de `montarLinhasContasFixas` intactos.
- **Task 3 (render):** sob o `<p>` do vencimento, a linha de progresso gated em `l.recorrencia === 'PARCELADA'` (só renderiza se a fn não devolve null) + o `local` discreto quando preenchido (`text-xs text-text-secondary`). `StatusPill`, "Marcar pago", `MarcarPagoDialog`, `totalCents` e o botão "Gerar contas do mês" inalterados; `readOnly` preservado (Visão Geral só-leitura, aba Contas interativo).

## Provas (hard constraints)

- **Parcela 3/6 → "faltam 4 de 6 · termina em abr/2027"** (total 6, início '2026-11', dueDate jan/2027 → n=3; X = 6 − 3 + 1 = 4; mesFinal → '2027-04' → 'abr/2027'). Teste dedicado verde.
- 1ª parcela (nov/2026, n=1) → "faltam 6 de 6 …"; última (abr/2027, n=6) → "faltam 1 de 6 …".
- **FIXA → null**: sem linha de progresso (teste + gate no render). Metadata ausente (total/início/dueDate) → null (defensivo).
- O rótulo "N/total" não é recomputado — vem do `description` (13-01) e flui direto para `l.nome`.
- "termina em" via `formatarMesAno`/`mesFinal` (date-fns MMM/yyyy ptBR) — nunca `toLocaleDateString`.
- Marcar pago, a matemática dos chips (`computeChipsContasFixas`/`partition3Blocos`) e a mecânica "posso gastar" não foram tocados — a parcela é só mais uma linha CONTA.

## Verificação

- `npx vitest run`: **291 passed** (286 antes + 5 novos `it` de `linhaProgressoParcela`). Nenhum teste existente quebrado.
- `npx tsc --noEmit`: limpo (exit 0).
- `npm run build`: limpo (exit 0); /visao-geral compila (125 kB; 325 kB First Load).
- Smoke manual sugerido: com um parcelamento gerado (13-01/13-02), abrir a aba Contas → ver "Caldas novas N/total" + "faltam X de N · termina em mmm/aaaa" + local; marcar pago; abrir a Visão Geral e ver a mesma linha só-leitura.

## Deviations from Plan

**Convenção "faltam" = total − n + 1 (ajuste a uma ambiguidade do corpo da Task 2):** o `<behavior>` da Task 2 cita "faltam 3 de 6" num parêntese, mas no mesmo bloco manda "o texto deve bater com a UI-SPEC 'faltam 4 de 6'" e os `hard_constraints` do prompt fixam o exemplo canônico **3/6 → "faltam 4 de 6"** (a parcela aberta do mês conta como ainda a pagar). Segui o canônico: `X = totalParcelas − n + 1`. Classifico como Rule 1 (corrigir ambiguidade para a saída correta por contrato). Nenhuma outra semântica mudou.

**Fixtures existentes do teste ganharam defaults FIXA (Rule 3 — blocker de tipo):** ao tornar os 4 campos de parcela NÃO-opcionais em `FixaTransacao`/`LinhaContaFixa` (espelhando o pass-through não-opcional do service), as fixtures já existentes de `montarLinhasContasFixas`/`computeChipsContasFixas` deixaram de compilar. Adicionei um `FIXA_META` (`recorrencia: 'FIXA'`, demais `null`) espalhado (`...FIXA_META`) nessas fixtures — direto causado pela minha mudança, sem alterar o comportamento testado. Runtime já passava; o fix foi só de tipo.

Fora isso: plano executado como escrito. Actions/service de escrita, chips e marcar-pago NÃO mudaram.

## Known Stubs

Nenhum. Os 4 campos fluem leitura → fn pura → render; a linha de progresso e o local são exibidos de fato. `isVariableAmount`/estimativa seguem alimentando o valor como antes.

## Threat Flags

Nenhuma superfície nova além da mapeada no `<threat_model>`. T-13-08 (IDOR): `where` da `getContasFixasLancamentosMes` inalterado (userId + empresaId null + categoria "Contas fixas") — só acrescentei campos ao `select`. T-13-09/T-13-10: matemática dos chips e marcar-pago renderizados verbatim.

## Self-Check: PASSED

- src/app/(authed)/visao-geral/_lib/service.ts — FOUND
- src/app/(authed)/visao-geral/_lib/contas-fixas-bloco.ts — FOUND
- src/app/(authed)/visao-geral/_lib/contas-fixas-bloco.test.ts — FOUND
- src/app/(authed)/visao-geral/_components/ContasFixasBloco.tsx — FOUND
- Commit e1b72de (feat leitura metadata) — FOUND
- Commit 76e04e8 (test RED progresso) — FOUND
- Commit 1247c13 (feat GREEN fn pura + campos) — FOUND
- Commit 3cb0cb3 (feat render progresso + local) — FOUND
