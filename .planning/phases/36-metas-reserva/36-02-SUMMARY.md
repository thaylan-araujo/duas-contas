---
phase: 36-metas-reserva
plan: 02
subsystem: metas-reserva-ui
tags: [metas, reserva, ui, casa, organiza+]
status: complete
requires:
  - "36-01: aportarMetaAction, retirarMetaAction, computeReservaTotal, podeRetirar"
provides:
  - "ReservaTotalCard (card Reserva total no topo de /metas)"
  - "MovimentoMetaDialog (dialog de aporte/retirada)"
  - "GoalCard repaginado (emoji + botões Aportar/Retirar)"
  - "campo icon opcional no goalSchema / ExistingGoal / GoalSheet"
affects:
  - "src/app/(authed)/metas/page.tsx"
tech-stack:
  added: []
  patterns:
    - "Dialog reutilizável parametrizado por tipo (espelha DeleteEntityDialog)"
    - "Erro de action exibido inline no dialog (role=alert) sem fechar"
    - "toast.success verde Organiza+ via sonner"
    - "progressbar manual (bg-casa / trilho bg-border) reusada do GoalCard"
key-files:
  created:
    - "src/app/(authed)/contas-fixas/_components/MovimentoMetaDialog.tsx"
    - "src/app/(authed)/contas-fixas/_components/ReservaTotalCard.tsx"
  modified:
    - "src/app/(authed)/contas-fixas/_lib/schema.ts"
    - "src/app/(authed)/contas-fixas/_components/GoalSheet.tsx"
    - "src/app/(authed)/contas-fixas/_components/GoalCard.tsx"
    - "src/app/(authed)/metas/page.tsx"
decisions:
  - "Retirar desabilita quando savedCents === 0 (feedback imediato); validação real continua no servidor (podeRetirar)"
  - "icon normalizado de '' para undefined no onSubmit do GoalSheet (não grava '' em Goal.icon)"
  - "MovimentoMetaDialog usa estado local (não react-hook-form) por ser um form curto de 3 campos — mesmo espírito do DeleteEntityDialog"
  - "ReservaTotalCard é Server Component puro (só exibe números de computeReservaTotal)"
metrics:
  duration: ~4min
  completed: 2026-12-09
  tasks: 3
  files: 6
---

# Phase 36 Plan 02: UI (reserva total + card repaginado + dialog) Summary

UI da Fase 36 em /metas: card "Reserva total" no topo (Σ guardado azul / Σ metas / barra + %), GoalCard repaginado com emoji e botões Aportar/Retirar que abrem o MovimentoMetaDialog (valor com máscara R$, data default hoje, nota opcional → action → toast sonner), e campo emoji opcional no GoalSheet — tudo consumindo as actions/helpers da fatia 36-01, sem tocar em schema nem na lógica das actions.

## What Was Built

- **MovimentoMetaDialog** (`MovimentoMetaDialog.tsx`, novo): Dialog 'use client' parametrizado por `tipo: 'APORTE' | 'RETIRADA'`. Campos valor (máscara R$ via `parseBRLInput` → cents, preview `formatBRL`), data (`type="date"`, default hoje em `yyyy-MM-dd` local sem drift de fuso), nota opcional. Confirmar (min-h-44px) chama `aportarMetaAction`/`retirarMetaAction` conforme tipo com payload `{ goalId, amountCents, date, note }` — nunca envia userId (T-36-05). Sucesso: `toast.success('Aporte registrado' / 'Retirada registrada')` e fecha. Erro: exibe `result.error` inline (role=alert, text-destructive) e NÃO fecha — a mensagem 'Valor maior que o saldo da meta.' aparece no próprio dialog (T-36-06). Botão desabilitado com valor ≤ 0 ou isPending.
- **icon no schema / GoalSheet** (`schema.ts`, `GoalSheet.tsx`): `goalBase` ganhou `icon: z.string().optional()` (flui sozinho por `...rest` em create/updateGoalService). `ExistingGoal` ganhou `icon?: string | null`. GoalSheet ganhou campo "Emoji (opcional)" (Input curto maxLength=4, ligado a `register('icon')`), incluído no reset de edição e normalizado de '' → undefined no onSubmit.
- **GoalCard repaginado** (`GoalCard.tsx`): emoji `goal.icon` renderizado à esquerda do nome (span aria-hidden) quando houver; linha de ações com botões **Aportar** (default/azul) e **Retirar** (outline, desabilitado com saldo 0), ambos min-h-44px flex-1; estado local `movimento` monta o `MovimentoMetaDialog` com o tipo certo. Progressbar manual, selo Concluída e ícones editar/excluir no hover preservados.
- **ReservaTotalCard** (`ReservaTotalCard.tsx`, novo): Server Component puro. Recebe `goals: { savedCents, targetCents }[]`, chama `computeReservaTotal`, renderiza título "Reserva total", nº de metas, Σ guardado em destaque azul (`text-casa`, text-2xl mono), Σ metas, barra geral (bg-casa / trilho bg-border, tracejada sem meta) e "% da meta total".
- **/metas** (`page.tsx`): `<ReservaTotalCard goals={goals} />` renderizado no topo (após header, antes da section "Metas e reserva"); mapeamento de cada GoalCard agora inclui `icon: goal.icon`.

## Verification

- `npm run build` (sem turbopack): verde. /metas: 2.77 kB → 226 kB First Load.
- `npx vitest run`: 42 arquivos, **504 testes passando**. Nenhuma lógica pura quebrada.
- `grep ReservaTotalCard` em metas/page.tsx → 2 ocorrências; `grep MovimentoMetaDialog` em GoalCard.tsx → 2 ocorrências.
- Botões Aportar/Retirar com min-h-[44px]; textos pt-BR; valores via formatBRL.

## Deviations from Plan

None - plano executado exatamente como escrito.

## Observações para o checkpoint visual

- **/metas (Casa):** no topo deve aparecer o card **Reserva total** — "Guardado" em azul grande (mono), "meta total" à direita, barra azul + "X% da meta total" e o nº de metas no subtítulo. Com metas zeradas (só semeadas), Σ guardado = R$ 0,00 e a barra fica tracejada ("R$ [—]" na meta total).
- **GoalCard:** cada card de meta agora tem dois botões largos (**Aportar** azul / **Retirar** contornado) abaixo do "Guardar R$/mês". Retirar fica desabilitado quando o saldo é R$ 0,00. Editar/excluir continuam no hover.
- **Aportar:** abrir o dialog, digitar um valor (ex.: 100,00 → preview "R$ 100,00"), confirmar → toast verde "Aporte registrado"; o card atualiza o guardado e a barra (revalidatePath('/metas')).
- **Retirar acima do saldo:** digitar valor maior que o guardado e confirmar → mensagem vermelha inline "Valor maior que o saldo da meta." dentro do dialog, que **não fecha**.
- **Emoji:** editar uma meta, preencher o campo "Emoji (opcional)" (ex.: 🏖️), salvar → o emoji aparece à esquerda do nome no card. Deixar vazio não grava nada.
- Testar em largura mobile (botões ≥44px) e desktop (grid de 3 colunas).

## Self-Check: PASSED

- FOUND: src/app/(authed)/contas-fixas/_components/MovimentoMetaDialog.tsx
- FOUND: src/app/(authed)/contas-fixas/_components/ReservaTotalCard.tsx
- FOUND commit d04ad44 (Task 1)
- FOUND commit b2e3e9c (Task 2)
- FOUND commit 5f85db0 (Task 3)
