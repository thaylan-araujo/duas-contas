---
phase: quick-261209-t4t
plan: 01
subsystem: metas (Casa)
status: complete
tags: [metas, meta-01, insights, tdd, ui]
requires:
  - computeGoalMonthly (service.ts)
  - HistoricoMeta / MovimentoMetaDialog (existentes)
provides:
  - computeFaltaEEstado
  - computeRitmoPrazo
  - computeProjecaoRitmo
  - GoalEstado / RitmoStatus types
  - MovimentoMetaCard type
affects:
  - rota /metas (GoalCard)
tech-stack:
  added: []
  patterns:
    - funções puras injetáveis com `now` default (idioma de computeGoalMonthly)
    - datas @db.Date lidas com getUTC* (regra de fuso do projeto)
    - include do Prisma para evitar N+1, escopo herdado por userId
key-files:
  created:
    - src/app/(authed)/contas-fixas/_lib/metas-insights.ts
    - src/app/(authed)/contas-fixas/_lib/metas-insights.test.ts
  modified:
    - src/app/(authed)/contas-fixas/_lib/service.ts
    - src/app/(authed)/contas-fixas/_components/GoalSheet.tsx
    - src/app/(authed)/metas/page.tsx
    - src/app/(authed)/contas-fixas/_components/GoalCard.tsx
    - spec.md
decisions:
  - "Projeção usa janela de 6 meses e líquido mensal (APORTE − RETIRADA); null quando <= 0"
  - "Tolerância de ritmo = max(1, 5% da meta) para não zerar em metas minúsculas"
  - "Histórico inline mostra só o último movimento; histórico completo segue nos diálogos de aportar/retirar (Opção A do plano)"
  - "Seed re-consulta com o mesmo include para shape uniforme nos dois ramos"
metrics:
  duration: ~12 min
  completed: 2026-12-09
  tasks: 3
  files: 7
---

# Quick 261209-t4t: Melhorar card de Meta (faltam R$/%, estados, ritmo, histórico, projeção) Summary

Card de Meta da rota /metas agora mostra "Faltam R$ X (pct%)", trata os 5 estados sem placeholders crus, exibe badge de ritmo (texto + cor via token) vs prazo, o último movimento inline e uma projeção da data de conclusão pelo ritmo real de aportes — tudo apoiado em 3 funções puras testadas (metas-insights.ts), com movements + createdAt carregados até o card sem N+1 e escopados por userId.

## O que foi feito

### Task 1 — Funções puras de insight (TDD: RED → GREEN)
- Novo módulo `metas-insights.ts` (sem Prisma): `computeFaltaEEstado`, `computeRitmoPrazo`, `computeProjecaoRitmo` + types `GoalEstado`/`RitmoStatus`.
- 13 testes vitest cobrindo os 5 estados, 4 ritmos e 4 casos de projeção; fuso respeitado (now/createdAt/prazo em Date local, movimento em `Date.UTC`).
- Reaproveita o idioma de `computeGoalMonthly` (date-fns parse/differenceInCalendarMonths, `now` injetável).

### Task 2 — Carregar movements + createdAt até o card
- `getOrSeedGoals`: `include.movements` (ordenado `date desc`, `createdAt desc`) — sem N+1, escopo `where: { userId }` herdado. Ramo de seed re-consulta com o mesmo include para shape uniforme.
- `ExistingGoal` ganhou `createdAt: Date` e `movements: MovimentoMetaCard[]`; novo type `MovimentoMetaCard` exportado (sem userId).
- `/metas` passa `createdAt` + `movements` já mapeados ao shape mínimo (userId nunca cruza para o client — T-t4t-01).

### Task 3 — GoalCard reescrito + spec aditivo
- Mensagem derivada do estado: em_andamento ("Faltam…" + guardar/mês), sem_valor (convite), sem_prazo ("Faltam…" + convite de prazo), prazo_vencido ("Prazo vencido" + faltam), concluida ("Meta concluída").
- Badge de ritmo com texto + classes de token (positive/casa/warning), escondido em `na`.
- Último movimento inline (+/− com cor positive/destructive, data dd/MM em UTC); histórico completo segue nos diálogos.
- Linha de projeção quando `computeProjecaoRitmo != null`.
- Removidos os literais `'R$ [—]'`/`'[mês/ano]'`; Guardado usa `formatBRL(0)`, meta sem valor vira `—`.
- `spec.md` seção "Metas e reserva" atualizada de forma aditiva.

## Deviations from Plan

None - plan executado exatamente como escrito.

## Verification

- `npx vitest run` → 50 arquivos, 597 testes, todos verdes (inclui metas-insights.test.ts e service.test.ts).
- `npx prisma generate && rm -rf .next && npx next build` → sem erro (sem --turbopack).
- `grep "R$ [—]\|[mês/ano]"` em GoalCard.tsx → vazio.
- `grep "@/lib/prisma"` em metas-insights.ts → 0.
- `tsc --noEmit` → sem erros novos nos arquivos tocados.

## Commits

- 8e9684b: test(261209-t4t): testes das 3 funções puras de insight de meta (RED)
- 0919a22: feat(261209-t4t): implementa metas-insights (faltam/estado, ritmo, projeção)
- 7a9257b: feat(261209-t4t): carrega movements + createdAt da meta até o card
- e0f8067: feat(261209-t4t): card de meta com faltam/%, estados, ritmo, histórico e projeção

## Como testar

1. Abra /metas.
2. Meta em andamento com valor+prazo → deve mostrar "Faltam R$ X (50%)" e, se houver aportes, "No seu ritmo, você chega em <mês/ano>".
3. Meta sem valor → "Defina um valor…"; sem prazo → "Defina um prazo…"; prazo passado → "Prazo vencido"; concluída → "Meta concluída". Nenhum "R$ [—]" ou "[mês/ano]".
4. O badge "No ritmo/Adiantada/Atrasada" aparece conforme o progresso vs prazo (texto + cor).
5. Aporte/retirada mostra "Último: +R$ X · dd/mm" e o histórico completo pelos botões Aportar/Retirar.

## Self-Check: PASSED
- Arquivos criados: FOUND (metas-insights.ts, metas-insights.test.ts, GoalCard.tsx)
- Commits: FOUND (8e9684b, 0919a22, 7a9257b, e0f8067)
- metas-insights.ts sem import de prisma: 0 (OK)
