---
quick_id: 261208-fbi
type: quick
status: complete
subsystem: lancamentos / contas-fixas
tags: [ui, refactor, contas-fixas, lancamentos]
key-files:
  created:
    - src/app/(authed)/contas-fixas/_components/GerarContasMesButton.tsx
  modified:
    - src/app/(authed)/lancamentos/_components/ContasFixasTabContent.tsx
decisions:
  - Botão "Gerar contas do mês" extraído como componente client standalone, reusando gerarContasDoMesAction (mesma lógica, sem duplicar ação/dado/schema)
  - Nota discreta aponta para Visão Geral e Lançamentos como os lugares onde a lista do mês aparece
metrics:
  tasks: 2
  files: 2
  completed: 2026-12-08
commit: 075e116
---

# Quick 261208-fbi: Aba Contas fixas = só cadastro (tira a lista do mês) Summary

Reorganiza a aba "Contas fixas" do hub Lançamentos para ser SÓ CADASTRO, removendo o bloco de "contas do mês" que duplicava a Visão Geral e as outras abas de Lançamentos; o gatilho de gerar o mês virou um botão standalone reusando a mesma Server Action.

## O que foi feito

### Task 1 — GerarContasMesButton (client)
- Novo `src/app/(authed)/contas-fixas/_components/GerarContasMesButton.tsx`.
- Props `{ month: string }`; usa `useTransition`, chama `gerarContasDoMesAction(month)` (import de `@/app/(authed)/visao-geral/_lib/actions`).
- Mostra "Gerando…" enquanto pende e mensagem de erro (`role="alert"`) se `!result.success`.
- Botão `variant="outline"`, `min-h-[44px]`, rótulo "Gerar contas do mês". pt-BR.
- Reproduz exatamente o `handleGerar` do `ContasFixasBloco` — mesma ação, sem mudar lógica/dado/schema.

### Task 2 — Aba Contas fixas só cadastro
- `ContasFixasTabContent.tsx` não importa nem renderiza mais `ContasFixasBloco` (removida a seção "Contas do mês").
- A aba fica com duas seções (gap-8, mesmo padrão de cartão):
  - **Contas fixas cadastradas** — `FixedAccountTable` + `NewFixedAccountButton` + `<GerarContasMesButton month={currentMonth} />` (só renderiza quando `temFixasCadastradas`). Abaixo da tabela: nota discreta "As contas fixas do mês aparecem na Visão Geral e em Lançamentos."
  - **Gastos do ano** — `AnnualExpenseTable` + `NewAnnualExpenseButton`.
- Mantido o carregamento de dados (`loadDashboardData` + `loadContasFixasData`); agora só o flag `temFixasCadastradas` é consumido do dashboard (não mais `contasFixasLinhas`).
- Visão Geral NÃO foi tocada — `ContasFixasBloco` lá segue `readOnly`.

## Verificação

- `npm run build`: verde (rota `/lancamentos` compilada, 271 kB First Load JS).
- `npx vitest run`: verde — 35 arquivos, 417 testes passando.
- Verify Task 1: `test -f ... && grep gerarContasDoMesAction` → OK.
- Verify Task 2: `! grep ContasFixasBloco && grep GerarContasMesButton` → OK (sem import/render do bloco; menção residual ao nome foi removida do comentário para o grep ficar limpo).

## Deviations from Plan

None - plano executado exatamente como escrito.

## Self-Check: PASSED
- FOUND: src/app/(authed)/contas-fixas/_components/GerarContasMesButton.tsx
- FOUND: src/app/(authed)/lancamentos/_components/ContasFixasTabContent.tsx (modificado)
- FOUND commit: 075e116
