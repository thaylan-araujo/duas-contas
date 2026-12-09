---
phase: quick-261209-sre
plan: 01
subsystem: calendario
tags: [ui, layout, tailwind, desktop]
requires:
  - src/lib/utils.ts (cn)
  - src/app/(authed)/calendario/_lib/calendario.ts
provides:
  - "Grade mensal com grid condicional ao dia selecionado e células mais altas no desktop"
affects:
  - src/app/(authed)/calendario/_components/CalendarioMes.tsx
tech-stack:
  added: []
  patterns:
    - "className condicional via cn() de @/lib/utils"
key-files:
  created: []
  modified:
    - src/app/(authed)/calendario/_components/CalendarioMes.tsx
decisions:
  - "Coluna do detalhe (DiaDetalhe ~24rem) só existe quando diaSelecionado !== null; sem seleção a grade ocupa 1 coluna (largura total do conteúdo)."
  - "Escala de altura das células: min-h-[44px] no mobile, sm:min-h-[88px], lg:min-h-[104px] — aplicada igualmente a células preenchidas e vazias para grade uniforme."
  - "Conteúdo da célula passou a justify-between / items-start: número do dia no topo-esquerda, marcadores + contador embaixo."
metrics:
  duration: ~2min
  completed: 2026-12-09
  tasks: 1
  files: 1
status: complete
---

# Phase quick-261209-sre Plan 01: Calendário preencher a tela (largura total) Summary

Ajuste visual em `CalendarioMes.tsx`: o grid externo agora é condicional ao dia selecionado — sem seleção o calendário ocupa a largura inteira do conteúdo e a coluna do detalhe só aparece ao clicar num dia; as células dos dias crescem no sm/lg (número no topo, marcadores/contador embaixo) com células vazias na mesma altura, mantendo toque >=44px no mobile.

## What Was Built

- **Grid condicional ao estado:** importado `cn` de `@/lib/utils`; a `<div>` wrapper monta a className com `cn('grid gap-6', diaSelecionado !== null && 'lg:grid-cols-[minmax(0,1fr)_minmax(0,24rem)]')`. Sem seleção, 1 coluna → `<section>` do calendário ocupa a largura total; ao selecionar, volta ao layout de duas colunas (detalhe ~24rem).
- **Células mais altas no desktop:** botão do dia ganhou `sm:min-h-[88px] lg:min-h-[104px]` mantendo `min-h-[44px]` no mobile; layout vertical trocado para `justify-between` + `items-start` (número do dia no topo-esquerda, bloco de marcadores+contador embaixo). Bloco de marcadores/contador também passou a `items-start`.
- **Células vazias uniformes:** o placeholder de dia `null` recebeu a mesma escala `min-h-[44px] sm:min-h-[88px] lg:min-h-[104px]` para a grade não ficar irregular.
- **Comentário de cabeçalho** atualizado descrevendo o novo comportamento (largura total sem seleção, células crescem no desktop), sem citar literais de classe.

## Preservado (sem alteração de lógica)

- Legenda (pontos + texto), cores somente por token (`casa` / `destructive` / `positive`), contador "N conta(s)" por dia, destaque de "hoje" (`border-2 border-casa font-semibold text-casa`), `onClick={() => setDiaSelecionado(dia)}`, `aria-pressed={selecionado}`, anel `ring-2 ring-casa`, `rounded-control`/`rounded-card`.
- Nenhuma mudança em `_lib/calendario.ts`, `_lib/loader.ts`, `DiaDetalhe.tsx`, service ou testes. `git diff --stat` mostra apenas `CalendarioMes.tsx`.

## Deviations from Plan

None - plan executed exactly as written.

## Verification

- `npx vitest run` → **49 arquivos, 584 testes, todos verdes**.
- `npm run build` (= `prisma generate && rm -rf .next && next build`, sem `--turbopack`) → **build concluído sem erro**; rota `/calendario` compilada (6.78 kB / 157 kB First Load JS). Único aviso é pré-existente e fora de escopo (`data-presets.ts`: var `y` não usada).
- `git diff --stat` confirmou escopo: só `CalendarioMes.tsx` (1 arquivo, 20 inserções, 6 remoções).
- Checkpoint `human-verify` do plano é pós-deploy (confirmação visual com o usuário) — não bloqueia a execução.

## Known Stubs

Nenhum.

## Self-Check: PASSED

- FOUND: src/app/(authed)/calendario/_components/CalendarioMes.tsx (modificado)
- FOUND commit: 6d0f6b8 feat(calendario): grade ocupa largura total sem seleção e células maiores no desktop
