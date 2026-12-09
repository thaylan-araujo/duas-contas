---
phase: 37-modo-escuro
plan: 01
subsystem: tema
tags: [css, tailwind-v4, dark-mode, design-tokens]
requires:
  - "src/app/globals.css (@theme inline com valores literais)"
provides:
  - "Tokens de cor em :root (claro) e .dark (escuro) + @theme inline via var() — base para modo escuro por classe"
affects:
  - "Toda a UI (utilities bg-*, text-*, border-* passam a resolver var(--raw))"
tech-stack:
  added: []
  patterns:
    - "Tema claro/escuro por classe .dark no <html> (Tailwind v4, sem next-themes, sem dark: por componente)"
key-files:
  created: []
  modified:
    - "src/app/globals.css"
decisions:
  - "Valores de cor movidos para :root/.dark como vars cruas sem prefixo --color-; @theme inline referencia var(--raw) para permitir troca de tema em runtime"
  - "Tema claro mantido byte-a-byte idêntico (41 tokens conferidos contra HEAD anterior)"
  - "Nomes --color-* preservados; --font-* e --radius-* mantidos intactos no @theme inline"
  - "Tokens --empresa* (ocultos no app Casa-only) receberam versões escuras equivalentes com contraste preservado"
  - "--dourado-light vira superfície âmbar escura (#3A2E18) no dark, não o #F5E7CC claro"
metrics:
  duration: "~8min"
  completed: "2026-12-09"
  tasks_completed: 2
  tasks_total: 3
  files_modified: 1
status: complete
---

# Phase 37 Plano 01: Refatorar globals.css para tema claro/escuro por classe — Summary

Refatorou `src/app/globals.css` do padrão `@theme inline` com valores literais para o padrão `:root`/`.dark` + `@theme inline` via `var()`, habilitando o modo escuro por classe `.dark` sem mudar nada no visual claro atual e sem renomear nenhum token.

## O que foi feito

- **Bloco `:root` (tema claro):** todos os tokens de cor do antigo `@theme inline` reaparecem como vars cruas sem o prefixo `--color-` (`--bg`, `--card`, `--border`, `--text-primary`, `--casa`, `--dourado`, aliases shadcn, etc.). Valores literais EXATAMENTE os atuais.
- **Bloco `.dark` (tema escuro):** mesmas vars cruas com a paleta do UI-SPEC §2 — `--bg #0B1220`, `--card #141C2E`, `--border #243049`, `--text-primary #EEF2F8`, `--text-secondary #94A3B8`, `--casa #4F8EEB`, `--casa-light #1C2A47`, `--dourado #E2B86F`, `--positive #34D399`, `--warning #FBBF24`, `--destructive #F87171`, superfícies shadcn (background/popover = card, foreground/*-foreground = text-primary, primary/ring = casa, input/border = border, secondary/muted/accent = #1A2338).
- **`@theme inline` reescrito:** cada `--color-*` agora referencia `var(--<raw>)` (ex.: `--color-bg: var(--bg)`). Nomes `--color-*` inalterados. `--font-*` e `--radius-*` mantidos literais dentro do `@theme inline`.

## Por que funciona

`@theme inline` inlina o valor na utility compilada, então sobrescrever a var sob `.dark` não teria efeito com valores literais. Ao mover o valor cru para `:root`/`.dark` e fazer o `@theme` referenciar `var()`, as utilities compilam para `var(--bg)` e a classe `.dark` troca os valores — toda a UI vira escura automaticamente, sem `dark:` espalhado. O toggle é a Fatia 37-02.

## Tema claro inalterado (confirmado)

Comparação automatizada dos 41 tokens de cor entre `HEAD` anterior e o novo bloco `:root`: **byte-a-byte idênticos**. Nenhum hex do tema claro mudou.

## Verificação

- `grep` confirma `:root`, `.dark` e `--color-bg: var(--bg)` — **OK**.
- `npm run build` (sem turbopack: `prisma generate && rm -rf .next && next build`) — **verde**, 19 rotas compiladas sem erro.
- `npx vitest run` — **504 testes em 42 arquivos, todos passam**.

## Checkpoint pendente (Task 3 — human-verify, blocking)

A conferência visual humana ainda não foi feita (requer inspeção do app rodando + forçar classe `.dark` via DevTools). O dev server foi iniciado para a verificação. Isto é fluxo normal do plano, não um bloqueio de implementação.

## Deviations from Plan

None — plano executado exatamente como escrito.

## Self-Check: PASSED

- `src/app/globals.css` — FOUND (modificado)
- Commit `93bfa85` — FOUND
- Build verde, 504 testes verdes
