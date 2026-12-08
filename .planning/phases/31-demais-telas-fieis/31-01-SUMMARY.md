---
phase: 31-demais-telas-fieis
plan: 01
subsystem: ui-metas
status: complete
tags: [ui, fidelidade-visual, metas, casa, presentation-only]
requires:
  - "GoalCard/GoalSheet/DeleteEntityDialog existentes (fluxos editar/criar/excluir)"
  - "computeGoalMonthly + loadContasFixasData (cálculo/dado inalterados)"
provides:
  - "GoalCard elevado ao padrão fiel (p-6, hierarquia, barra azul/verde largura total, selo discreto)"
  - "metas/page com section card respirado + grid gap maior + +Nova meta consistente"
affects:
  - "src/app/(authed)/metas (tela de Metas)"
tech-stack:
  added: []
  patterns:
    - "Hierarquia de valor: rótulo cinza (text-xs) em cima, valor font-mono text-text-primary embaixo"
    - "mt-auto para ancorar a linha 'Guardar R$/mês' no rodapé do card de altura mínima fixa"
key-files:
  created: []
  modified:
    - "src/app/(authed)/contas-fixas/_components/GoalCard.tsx"
    - "src/app/(authed)/metas/page.tsx"
decisions:
  - "Guardado/meta reorganizado em rótulo-cinza-em-cima + valor-mono-embaixo (hierarquia > linha única) — discrição permitida pelo plano"
  - "gap-4 no card e gap-6 no grid para respiro consistente com o padrão fiel"
  - "Build verificado via next build padrão (sem --turbopack) por causa de ENOENT transitório do Turbopack no estágio de manifest"
metrics:
  duration: "~10min"
  completed: "2026-12-08"
  tasks: 2
  files: 2
status-note: "Só apresentação; nenhuma lógica/cálculo/dado/schema/action alterada."
---

# Phase 31 Plan 01: Metas (GoalCard + metas/page) fiéis — Summary

Elevou a tela de Metas e o `GoalCard` ao padrão visual fiel (respiro p-6, hierarquia rótulo/valor, barra azul/verde de largura total preservada, selo "Concluída" discreto, grid com gap maior) — puramente apresentação, com todos os cálculos e fluxos (editar/criar/excluir) intactos.

## O que foi feito

### Task 1 — GoalCard ao padrão fiel
- Container: `p-4` → `p-6`, `gap-3` → `gap-4` (respiro vertical entre blocos). Mantido `group relative flex min-h-[160px] flex-col rounded-card border border-border bg-card`, sem sombra.
- Linha "Guardado / meta" reorganizada em hierarquia: rótulo cinza (`text-xs text-text-secondary`) em cima + valor `font-mono text-text-primary` embaixo (Guardado à esquerda, meta à direita alinhada). Mesmos valores e fallback "R$ [—]".
- Barra de progresso preservada: `h-2 w-full rounded-full bg-border`, azul `bg-casa` / verde `bg-positive` quando `completed`; sem teto → trilho `border-dashed` sem preenchimento. Atributos ARIA mantidos.
- Linha "Guardar R$/mês até [mês/ano]" com `mt-auto` para ancorar no rodapé do card.
- Selo "Concluída", botões editar/excluir (h-11 w-11 ≥44px, hover/focus-within), handlers e sheets inalterados.

### Task 2 — metas/page ao padrão fiel
- Cabeçalho do section card: título + subtítulo empilhados (`mb-6`, subtítulo `mt-1`) para hierarquia clara, em vez de linha única justify-between.
- Grid: `gap-4` → `gap-6` (respiro maior).
- `<NewGoalAddCard />` mantido como último item do grid; loader e map inalterados.

## Verificação

- `npx vitest run`: **430 testes passando (37 arquivos)** — nenhum teste de service/goal tocado.
- `next build` (builder padrão): **passou** — `/metas` compilado, type-check limpo, todas as rotas geradas.
- `npm run build` (com `--turbopack`): compila e type-check limpos; falha no estágio final de escrita de manifest com `ENOENT pages-manifest.json` / `_buildManifest.js.tmp` — race transitório conhecido do Turbopack (documentado nas constraints), **não é erro de código** — confirmado pelo build padrão verde.
- Gates grepáveis: use client (1), p-6 GoalCard (1), bg-casa|bg-positive (2), GoalSheet|DeleteEntityDialog (4), GoalCard|NewGoalAddCard page (5), p-6 page (3) — todos ≥ esperado.
- Sem deleções de arquivos no commit.

## Deviations from Plan

None — plano executado exatamente como escrito. A reorganização Guardado/meta em empilhado e os valores de gap foram escolhas dentro da discrição explicitamente concedida pelo plano.

## Nota de build (Turbopack)

O `npm run build` usa `--turbopack` e apresenta ENOENT transitório no estágio de manifest mesmo após `rm -rf .next` (observado em 3 execuções, estágios variados). O build foi validado com `npx next build` (sem Turbopack), que passou integralmente. Recomenda-se reexecutar `npm run build` em ambiente limpo antes do deploy; o código em si está correto.

## Self-Check: PASSED
- FOUND: src/app/(authed)/contas-fixas/_components/GoalCard.tsx
- FOUND: src/app/(authed)/metas/page.tsx
- FOUND commit: 26a8872
