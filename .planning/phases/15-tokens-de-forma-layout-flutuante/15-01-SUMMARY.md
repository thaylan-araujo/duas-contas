---
phase: 15-tokens-de-forma-layout-flutuante
plan: 01
subsystem: ui
tags: [tailwind-v4, design-tokens, layout, shell, radius]

# Dependency graph
requires:
  - phase: 14-visual-baseline
    provides: tokens de cor/fonte no @theme e shell autenticado (Sidebar, layout, BottomNav)
provides:
  - "Tokens de forma (--radius-card/sidebar/item/control/badge) no @theme do Tailwind v4"
  - "Utilitários rounded-card/sidebar/item/control/badge disponíveis para toda a app"
  - "Shell renovado: menu lateral como cartão flutuante, barra superior em cartão, conteúdo centralizado com largura máxima"
affects: [15-02-troca-mecanica-cartoes, 16-componentes-internos, visual-milestone-v2.0]

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "Tokens de forma no namespace --radius-* do Tailwind v4 (gera rounded-* automaticamente, sem config file)"
    - "Shell flutuante: cartões com margem + raio + bg-card, separação por contraste em vez de borda"

key-files:
  created: []
  modified:
    - src/app/globals.css
    - src/app/(authed)/_components/Sidebar.tsx
    - src/app/(authed)/_components/BottomNav.tsx
    - src/app/(authed)/layout.tsx

key-decisions:
  - "Margem do shell = m-3 (0.75rem) em Sidebar e header, coerente entre si"
  - "Sidebar: h-[calc(100vh-1.5rem)] + sticky top-3 para a altura total descontar a margem"
  - "Conteúdo: max-w-6xl + mx-auto, mantendo o respiro lateral p-4 lg:p-8"
  - "Header usa rounded-card (24px); divisória interna border-b do topo do Sidebar mantida (é interna, não a borda externa)"

patterns-established:
  - "rounded-* de forma vêm de tokens --radius-* no @theme (nunca hardcode de px em classes)"
  - "Cartões do shell sem borda externa; separação pelo contraste bg-bg × bg-card"

requirements-completed: [VIS-01, VIS-02]

# Metrics
duration: 3min
completed: 2026-12-01
status: complete
---

# Phase 15 Plan 01: Tokens de forma + shell flutuante Summary

**Shell autenticado renovado — menu lateral como cartão flutuante (sem border-r), barra superior em cartão (sem border-b) e conteúdo com largura máxima centralizada, usando novos tokens de forma `--radius-*` no @theme do Tailwind v4. Zero mudança de cor, fonte, lógica ou dado.**

## Performance

- **Duration:** 3 min
- **Started:** 2026-12-01T21:11:56Z
- **Completed:** 2026-12-01T21:14:14Z
- **Tasks:** 3 automáticas concluídas (Task 4 é checkpoint humano — pendente de verificação visual)
- **Files modified:** 4

## Accomplishments
- 5 tokens de forma (`--radius-card` 24px, `--radius-sidebar` 28px, `--radius-item` 14px, `--radius-control` 12px, `--radius-badge` 8px) adicionados ao `@theme inline` — geram `rounded-card/sidebar/item/control/badge` em toda a app.
- Menu lateral virou cartão flutuante: `border-r` removido, `m-3` + `rounded-sidebar`, altura total descontada da margem; item de menu agora com `rounded-item` nos 3 ramos (inativo/empresa/casa).
- Barra superior virou cartão: `border-b` removido, `bg-bg` → `bg-card`, `rounded-card` + `m-3`.
- Conteúdo principal centralizado com `mx-auto max-w-6xl`, respiro lateral preservado.
- BottomNav: link da Sheet alinhado com `rounded-item`; todos os `min-h-[44px]`/`min-w-[44px]` e o `border-t` da barra mobile mantidos.

## Task Commits

Cada tarefa foi commitada atomicamente:

1. **Task 1: Tokens de forma no @theme de globals.css** - `00fd1cf` (feat)
2. **Task 2: Menu lateral como cartão flutuante (Sidebar + BottomNav)** - `2eea369` (feat)
3. **Task 3: Barra superior em cartão + conteúdo em largura máxima** - `c5ea3c2` (feat)

**Task 4:** checkpoint:human-verify (gate="blocking") — sem código; verificação visual delegada ao usuário.

_Nota: SUMMARY/STATE/ROADMAP não commitados por este executor a pedido do usuário._

## Files Created/Modified
- `src/app/globals.css` - adiciona os 5 tokens `--radius-*` ao `@theme inline`, com comentário pt-BR; nenhum token de cor/fonte alterado.
- `src/app/(authed)/_components/Sidebar.tsx` - `<nav>` vira cartão flutuante (`rounded-sidebar m-3 h-[calc(100vh-1.5rem)] sticky top-3`, sem `border-r`); `getItemClasses` usa `rounded-item`.
- `src/app/(authed)/_components/BottomNav.tsx` - link da Sheet usa `rounded-item`; alvos ≥44px e `border-t` intactos.
- `src/app/(authed)/layout.tsx` - header vira cartão (`rounded-card bg-card m-3`, sem `border-b`); conteúdo `mx-auto max-w-6xl`.

## Decisions Made
- Margem do shell padronizada em `m-3` (0.75rem) para Sidebar e header ficarem coerentes.
- Sidebar: `h-[calc(100vh-1.5rem)]` + `sticky top-3` para a altura total respeitar a margem superior e inferior sem clipar.
- Largura máxima do conteúdo: `max-w-6xl` (dentro da discrição do builder prevista na UI-SPEC).
- Header com `rounded-card` (24px) em vez de `rounded-control` — ambas permitidas pelo plano; `rounded-card` dá uma leitura mais clara de "cartão".
- Divisória interna `border-b` do topo do Sidebar ("Duas Contas") mantida — o plano permite divisórias internas; só a borda externa `border-r` saiu.

## Deviations from Plan

None - plano executado exatamente como escrito.

## Known Stubs

Nenhum. Fase 100% visual (forma/layout); nenhum dado, prop vazia ou placeholder introduzido.

## Threat Flags

Nenhuma nova superfície de ameaça. Fase só de forma/layout: sem input novo, sem rota/endpoint, sem pacote instalado, sem acesso a dado alterado (consistente com o threat_model do plano — tudo "accept").

## Issues Encountered
None.

## Verification

- `npm run build` — passou (todas as rotas compilam; tokens válidos no Tailwind v4).
- `npx vitest run` — passou: 27 arquivos, 304 testes, nenhum teste alterado.
- Greps do plano: 5 tokens `--radius-*` presentes; `border-r` removido do Sidebar (contagem 0); `rounded-sidebar`/`rounded-item` presentes; `mx-auto` + `max-w-*` no layout; `border-b` removido do header; `min-h-[44px]`/`min-w-[44px]` preservados.
- Diff confirma: nenhum token `--color-*`/`--font-*` alterado; nenhuma deleção de arquivo.

## User Setup Required

None - nenhuma configuração externa necessária.

## Next Phase Readiness
- Tokens de forma prontos; Fatia 2 (15-02) pode fazer a troca mecânica `rounded-2xl` → `rounded-card` e remover `shadow-sm` nos cartões de conteúdo.
- **Pendente:** Task 4 é checkpoint de verificação humana (visual) — aguarda o usuário abrir o app e aprovar ("aprovado") ou relatar o que ficou errado antes de a fase ser considerada fechada.

## Self-Check: PASSED

---
*Phase: 15-tokens-de-forma-layout-flutuante*
*Completed: 2026-12-01*
