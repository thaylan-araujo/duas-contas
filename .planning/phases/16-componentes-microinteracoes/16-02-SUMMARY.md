---
phase: 16-componentes-microinteracoes
plan: 02
subsystem: ui-componentes
tags: [ui, forma, segmented-control, raios, selos, VIS-03]
requires:
  - "Fase 15: tokens de raio (--radius-control/item/badge) no @theme de globals.css"
provides:
  - "tabs.tsx como segmented control (trilho rounded-control; aba ativa rounded-item/bg-card)"
  - "button.tsx e input.tsx com rounded-control (12px)"
  - "StatusPill/badge confirmados no padrão de pílula (rounded-full) para selos de status curtos"
affects:
  - "src/app/(authed)/lancamentos/_components/LancamentosTabs.tsx (herda o segmented control sem mudar o wrapper)"
tech-stack:
  added: []
  patterns:
    - "Raios de forma via tokens Tailwind v4 (--radius-* → rounded-control/item/badge)"
    - "Segmented control shadcn/Radix: trilho bg-muted + aba ativa em cartão"
key-files:
  created: []
  modified:
    - src/components/ui/tabs.tsx
    - src/components/ui/button.tsx
    - src/components/ui/input.tsx
    - "src/app/(authed)/visao-geral/_components/StatusPill.tsx"
decisions:
  - "Aba ativa usa bg-card (token de cartão) em vez de bg-background — UI-SPEC §2 trata os dois como equivalentes; bg-card é o mais semântico. Sem cor nova."
  - "badge.tsx mantido em rounded-full (pílula) por consistência com StatusPill e o selo inline da TransactionRow — UI-SPEC §2 aceita pílula para selos de status curtos. Nenhum byte alterado em badge.tsx."
  - "StatusPill confirmado como rounded-full; só comentário de header atualizado documentando o alinhamento da Fase 16. Cores de contexto e texto pt-BR intactos."
metrics:
  duration: "~2 min"
  completed: "2026-12-02"
  tasks: 3
  files: 4
status: complete
---

# Phase 16 Plan 02: Segmented control + botões/campos/selos no novo padrão de forma — Summary

Aplicou o novo padrão de **forma** (só raios, nenhuma cor/fonte/lógica nova) aos controles compartilhados: `tabs.tsx` virou um segmented control (trilho `rounded-control`, aba ativa em cartão `bg-card` com `rounded-item`), `button.tsx`/`input.tsx` adotaram `rounded-control` (12px), e `StatusPill`/`badge` ficaram confirmados no padrão de pílula (`rounded-full`) para selos de status curtos. `min-h-[44px]` continua imponível pelos consumidores; o seletor de Tipo permanece Select (decisão travada).

## O que foi construído

- **Task 1 — tabs.tsx (segmented control):** `TabsList` perdeu o `h-10` fixo e trocou `rounded-md`→`rounded-control` sobre `bg-muted`; `TabsTrigger` trocou `rounded-sm`→`rounded-item` e a aba ativa passou de `bg-background`→`bg-card`. Comportamento Radix, estados de foco e a API de export (`Tabs/TabsList/TabsTrigger/TabsContent`) preservados — o wrapper `LancamentosTabs` herda o segmented control sem mudar. Commit `1b5a276`.
- **Task 2 — button.tsx / input.tsx:** base `rounded-md`→`rounded-control` no `buttonVariants` e nos sizes `sm`/`lg`; `input.tsx` `rounded-md`→`rounded-control`. Alturas (`h-9/h-10/h-11`) inalteradas, variantes e foco com anel preservados; consumidores seguem podendo impor `min-h-[44px]`. Commit `10cc524`.
- **Task 3 — StatusPill.tsx / badge.tsx (selos):** ambos já estavam em `rounded-full` com as cores de contexto corretas (pago = casa-light/positive; em aberto = ambar-light/warning) e texto pt-BR. Confirmados no padrão de pílula; só o comentário de header do `StatusPill` foi atualizado documentando o alinhamento da Fase 16. `badge.tsx` não exigiu nenhuma alteração de byte. A lógica do selo por tipo da `TransactionRow` NÃO foi tocada (pertence à Fatia 1). Commit `569efe3`.

## Como testar

1. `npm run build` → compila com sucesso (verde).
2. `npx vitest run` → 319 testes passando (verde).
3. Manual: abrir `/lancamentos` no contexto Casa e ver as abas (Lançamentos/Contas fixas/Limites) como segmented control (trilho cinza, aba ativa em cartão com canto); campos e botões com canto de 12px; o seletor de Tipo (Entrada/Saída/Pró-labore) continua sendo um Select, não abas.

## Resultado da verificação

- `npm run build`: compilado com sucesso.
- `npx vitest run`: 28 arquivos, 319 testes, todos passando. Nenhum teste de lógica alterado (o plano citava 304 como baseline; a suíte cresceu para 319 e segue verde).

## Deviations from Plan

### Ajustes dentro do escopo (sem necessidade de permissão)

**1. Aba ativa em `bg-card` em vez de `bg-background`**
- **Durante:** Task 1.
- **Decisão:** UI-SPEC §2 lista `bg-card`/`bg-background` como equivalentes para a aba ativa; escolhi `bg-card` por ser o token semântico de "cartão". Nenhuma cor nova.

**2. Remoção do `h-10` fixo do `TabsList`**
- **Durante:** Task 1.
- **Motivo:** `LancamentosTabs` já sobrescreve com `h-auto flex-wrap`; remover o `h-10` base mantém o segmented control dimensionado ao conteúdo e evita conflito de altura. Sem impacto de comportamento.

**3. `badge.tsx` sem alteração de byte**
- **Durante:** Task 3.
- **Motivo:** já estava em `rounded-full`, que o UI-SPEC §2 aceita para selos de status curtos; alterar para `rounded-badge` quebraria a consistência com `StatusPill` e com o selo inline da `TransactionRow`. A verificação do plano (`rounded-full|rounded-badge`) já passa.

Nenhum bug, funcionalidade crítica ausente ou bloqueio encontrado (Regras 1–4 não acionadas).

## Escopo preservado

- Nenhuma cor/fonte nova; só tokens de raio existentes da Fase 15.
- Nenhuma mudança de lógica, dado, cálculo ou schema.
- Seletor de Tipo permanece Select (decisão travada).
- `TransactionRow` / selo por tipo NÃO tocados — ficam na Fatia 1 (16-01), que roda em paralelo.
- `min-h-[44px]` continua imponível pelos consumidores tocáveis.

## Known Stubs

Nenhum. Só alterações de forma em componentes já existentes e funcionais.

## Self-Check: PASSED

- Arquivos modificados existem: tabs.tsx, button.tsx, input.tsx, StatusPill.tsx — FOUND.
- Commits existem: `1b5a276`, `10cc524`, `569efe3` — FOUND.
- Sem deleções acidentais nos três commits.
