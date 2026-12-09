---
phase: quick-261209-nvq
plan: 01
subsystem: calendario
status: complete
tags: [calendario, vencimentos, casa, grade-mensal, tdd]
requires:
  - "a-pagar/_lib/a-pagar (LinhaAPagar, regra somaFaltaPagar)"
  - "visao-geral/_components (MarcarPagoDialog, StatusPill)"
  - "lancamentos/_components/MonthSelector"
provides:
  - "getVencimentosDoMes (Casa SAIDA, janela UTC sobre dueDate, ambos status)"
  - "montarGradeMes + agruparVencimentosPorDia (funções puras)"
  - "tela /calendario (grade mensal clicável + detalhe do dia)"
affects:
  - "visao-geral/_lib/actions.ts (marcarPagoAction revalida /calendario)"
  - "spec.md (Tela 7 Calendário)"
tech-stack:
  patterns:
    - "Leitor Prisma Casa-only escopado por userId (anti-IDOR)"
    - "Janela de mês em UTC (Date.UTC) sobre @db.Date; hoje/vencido em local"
    - "Funções puras testadas com hoje injetável (determinismo)"
key-files:
  created:
    - "src/app/(authed)/calendario/_lib/service.ts"
    - "src/app/(authed)/calendario/_lib/calendario.ts"
    - "src/app/(authed)/calendario/_lib/calendario.test.ts"
    - "src/app/(authed)/calendario/_lib/loader.ts"
    - "src/app/(authed)/calendario/_components/CalendarioMes.tsx"
    - "src/app/(authed)/calendario/_components/DiaDetalhe.tsx"
  modified:
    - "src/app/(authed)/calendario/page.tsx"
    - "src/app/(authed)/visao-geral/_lib/actions.ts"
    - "spec.md"
decisions:
  - "Total do dia inclui PAGO — regra de valor por item espelha somaFaltaPagar, mas não a chama (somaFaltaPagar é só EM_ABERTO)"
  - "Grade começa no domingo (getDay=0); não reusa weeks.ts (semântica de semanas de orçamento, não de calendário)"
  - "Agrupamento por dia roda no cliente (new Date()) porque vencido depende do relógio local"
metrics:
  duration: "~5 min"
  completed: "2026-12-09"
  tasks: 3
  files: 9
  tests_added: 11
---

# Quick 261209-nvq: Calendário de vencimentos (grade do mês) Summary

Tela `/calendario` deixou de ser placeholder "em breve" e virou uma **grade mensal de vencimentos da Casa**: cada dia marca as saídas que vencem naquela data, diferenciadas por status (a vencer azul / vencido vermelho / pago verde) com contador e legenda; clicar num dia abre o detalhe com a lista e o botão "Marcar pago" por item — reaproveitando a infra de `/a-pagar` e `/visao-geral`.

## O que foi feito

- **Leitor Prisma `getVencimentosDoMes(userId, month)`** (`service.ts`): SAIDAS da Casa (empresaId null) com `dueDate` no mês, em **janela UTC** (`Date.UTC`, `not: null`), **ambos os status** (EM_ABERTO e PAGO), sempre escopado por `userId`. Reusa o shape `LinhaAPagar`.
- **Funções puras `montarGradeMes` + `agruparVencimentosPorDia`** (`calendario.ts`, TDD): grade de 7 colunas começando no domingo (placeholders início/fim); agrupamento por `getUTCDate`; total do dia inclui PAGO (espelha a regra de valor de `somaFaltaPagar`: "a definir" usa `estimatedCents ?? 0`); flags a vencer/vencido/pago com `hoje` injetável.
- **UI** (`CalendarioMes.tsx` + `DiaDetalhe.tsx`): grade clicável (≥44px), marcador por status + contador + legenda (cor nunca é canal único), "hoje" destacado; detalhe do dia no padrão `APagarLista` reusando `StatusPill` e `MarcarPagoDialog` (nunca marca "a definir" sem valor).
- **Page** Server Component Casa-only (`page.tsx`): auth `getUser` antes de ler, `?month` + `MonthSelector`.
- **`marcarPagoAction`**: `revalidatePath('/calendario')` adicionado (aditivo).
- **`spec.md`** Tela 7 atualizada (aditivo): descreve o entregue (Casa-only) e mantém Empresa/alertas/WhatsApp como futuro.

## Fuso (regra crítica respeitada)

- **Filtro do mês** e **agrupamento por dia**: UTC (`Date.UTC` / `getUTCDate`), porque `dueDate` é `@db.Date` meia-noite UTC.
- **"hoje"/"vencido"**: relógio **local** convertido para meia-noite UTC (padrão `hojeUtcMs` do `APagarLista`). Vencimento de hoje NÃO conta como vencido. Os dois fusos não se misturam.

## Verificação

- `npx vitest run` → **584 testes verdes** (49 arquivos), incluindo os 11 novos de `calendario.test.ts`.
- `prisma generate && rm -rf .next && next build` (sem `--turbopack`) → **build sem erro**; `/calendario` compilado (6.74 kB).
- Sem migration; nenhum dado apagado.

## Deviations from Plan

None - plano executado exatamente como escrito.

**Nota de escopo (dentro do plano):** no `DiaDetalhe`, o botão "Marcar pago" só aparece em itens `EM_ABERTO` (itens PAGO não oferecem marcar pago) — alinhado ao comportamento do `MarcarPagoDialog` e à semântica do calendário. Não é desvio; é a aplicação direta da regra de status.

## Known Stubs

Nenhum. A grade é alimentada por dados reais (`getVencimentosDoMes`); não há valores hardcoded/placeholder.

## Self-Check: PASSED
