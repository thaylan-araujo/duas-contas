---
phase: 15-tokens-de-forma-layout-flutuante
verified: 2026-12-01T18:50:00Z
status: human_needed
score: 4/4 must-haves verified
behavior_unverified: 0
overrides_applied: 0
human_verification:
  - test: "Abrir o app logado em desktop e no celular e olhar a 'cara nova'"
    expected: "Menu lateral como cartão flutuante (margem em volta, cantos ~28px, sem linha vertical de borda), barra superior em cartão branco destacado do fundo cinza, cartões com cantos grandes (24px) e sem sombra, conteúdo centralizado com respiro nas laterais; pílulas/chips continuam totalmente arredondados; nada 'cortado' ou desalinhado"
    why_human: "Aparência visual e sensação de respiro/alinhamento não são verificáveis por grep — os valores de classe estão corretos, mas só o olho confirma que a composição ficou boa em telas reais (Task 4 é checkpoint:human-verify bloqueante nos dois planos)"
  - test: "Conferir que valores e datas continuam em pt-BR nas telas"
    expected: "R$ 1.234,56 e dd/mm/aaaa aparecem normalmente (nada mudou na formatação)"
    why_human: "Confirmação visual rápida; a fase não tocou em lógica de formatação, mas o checkpoint pede aprovação do usuário"
---

# Phase 15: Tokens de forma + layout flutuante Verification Report

**Phase Goal:** Usuário vê o app com a "cara nova" — cantos maiores, cartões sem sombra, mais respiro e o menu/barra em cartões flutuantes — usando só os tokens de cor e fontes que já existem.
**Verified:** 2026-12-01T18:50:00Z
**Status:** human_needed
**Re-verification:** No — initial verification

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | Cartões com cantos de 24px, menu 28px, itens 14px, botões/campos 12px, pílulas arredondadas, mais respiro, sem cor/fonte nova | ✓ VERIFIED | `globals.css` linhas 59–63: `--radius-card:24px`, `--radius-sidebar:28px`, `--radius-item:14px`, `--radius-control:12px`, `--radius-badge:8px` no `@theme inline`. 40 usos de `rounded-card` em `src/app`; `rounded-full` preservado (38). Contagem de tokens `--color-*` = 39 (inalterada); `--font-*` intactos |
| 2 | Menu lateral e barra superior como cartões flutuantes; conteúdo em largura máxima centralizada | ✓ VERIFIED | `Sidebar.tsx` l.98: `bg-card rounded-sidebar m-3 h-[calc(100vh-1.5rem)] sticky top-3`, `border-r` = 0. `layout.tsx` l.35: header `rounded-card bg-card m-3`, `border-b` = 0. l.38: `mx-auto max-w-6xl p-4 lg:p-8` |
| 3 | Cartões sem sombra; separação por contraste; bordas só em campos/contorno/divisórias; sombra mantida em flutuantes | ✓ VERIFIED | `shadow-sm` em `src/app` = 0; `card.tsx` l.12 `rounded-card border bg-card` sem sombra. Sombra preservada em `dialog/sheet/dropdown/select` e `ContaSelector` (`shadow-md`, l.100). `tabs.tsx` active `shadow-sm` preservado (segmented → Fase 16) |
| 4 | Botões/campos ≥44px no celular e pt-BR intacto | ✓ VERIFIED | 107 ocorrências de `min-h-[44px]` em `src/`; itens de menu (Sidebar `min-h-[44px] px-4 rounded-item`) e BottomNav (`min-h/min-w-[44px]`) mantidos. `src/lib/format.ts` (formatBRL/formatDate) intacto — fase não tocou formatação |

**Score:** 4/4 truths verified (0 present, behavior-unverified)

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `src/app/globals.css` | 5 tokens `--radius-*`, nenhuma cor/fonte nova | ✓ VERIFIED | 5 tokens presentes; `--color-*`/`--font-*` inalterados |
| `src/app/(authed)/_components/Sidebar.tsx` | cartão flutuante, sem border-r, rounded-item | ✓ VERIFIED | `rounded-sidebar m-3`, `border-r`=0, `rounded-item` em getItemClasses |
| `src/app/(authed)/layout.tsx` | header cartão sem border-b, conteúdo max-w centralizado | ✓ VERIFIED | header `rounded-card bg-card m-3`, `border-b`=0, `mx-auto max-w-6xl` |
| `src/app/(authed)/_components/BottomNav.tsx` | rounded-item, ≥44px, border-t mobile | ✓ VERIFIED | `rounded-item` l.131, `min-h/min-w-[44px]`, `border-t` preservado |
| `src/components/ui/card.tsx` | rounded-card, sem shadow | ✓ VERIFIED | l.12 `rounded-card border bg-card`, sem shadow |
| ~24 arquivos de cartão (troca mecânica) | rounded-2xl→rounded-card, sem shadow-sm | ✓ VERIFIED | `rounded-2xl`=0 em `src/`; `shadow-sm`=0 em `src/app/` |

### Key Link Verification

Fase 100% visual — não há wiring de dados/API/estado nesta fase. Os tokens `--radius-*` no `@theme` do Tailwind v4 geram automaticamente os utilitários `rounded-*` consumidos pelos componentes (confirmado pelo build compilar sem erro de classe desconhecida).

### Anti-Patterns Found

Nenhum. Zero marcadores de dívida (`TBD`/`FIXME`/`XXX`) nos arquivos modificados; nenhum stub/prop vazia introduzida (fase só de forma).

### Build & Tests

| Gate | Esperado | Resultado |
|------|----------|-----------|
| `npx vitest run` | passa | 27 arquivos, 304 testes ✓ (nenhum teste alterado) |
| `npm run build` | compila | Todas as rotas compilam ✓ |

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|-------------|-------------|-------------|--------|----------|
| VIS-01 | 15-01, 15-02 | Tokens de forma + cartões sem sombra | ✓ SATISFIED | Tokens no @theme; rounded-2xl=0; shadow-sm=0 em src/app |
| VIS-02 | 15-01 | Shell flutuante (menu/barra em cartão, conteúdo centralizado) | ✓ SATISFIED | Sidebar/header como cartões sem borda externa; mx-auto max-w-6xl |

### Human Verification Required

As 4 verdades estão verificadas no código, mas a fase é puramente visual e ambos os planos têm **Task 4 = checkpoint:human-verify bloqueante** ainda pendente. A aprovação final da "cara nova" depende do olho do usuário.

### 1. Olhar a "cara nova" (desktop + celular)

**Test:** Abrir o app logado e navegar pelas telas principais (Visão geral, Lançamentos, Canais) no desktop e no celular.
**Expected:** Menu lateral como cartão flutuante (margem, cantos ~28px, sem linha de borda vertical), barra superior em cartão branco destacado do fundo cinza, cartões com cantos grandes (24px) e sem sombra, conteúdo centralizado com respiro lateral; pílulas/chips continuam totalmente arredondados; nada cortado/desalinhado.
**Why human:** Aparência e sensação de alinhamento/respiro não são verificáveis por grep — as classes estão corretas, mas só o olho confirma a composição em telas reais.

### 2. pt-BR intacto

**Test:** Conferir valores e datas em qualquer tela.
**Expected:** R$ 1.234,56 e dd/mm/aaaa normais.
**Why human:** Confirmação visual rápida (lógica de formatação não foi tocada).

### Gaps Summary

Nenhum gap. Todas as 4 verdades do goal estão implementadas e verificadas no código: tokens de forma corretos no `@theme`, shell flutuante (menu + barra sem borda externa, conteúdo centralizado), cartões sem sombra com sombra preservada só em flutuantes, ≥44px e pt-BR intactos; build e 304 testes passam. O status é **human_needed** apenas porque a fase é visual e ambos os planos deixaram o checkpoint de aprovação visual (Task 4) pendente — é a confirmação do usuário que fecha a fase.

---

_Verified: 2026-12-01T18:50:00Z_
_Verifier: Claude (gsd-verifier)_

> **Aprovação humana (01/12/2026):** Thaylan aprovou a cara nova em produção (duas-contas-h8ma.vercel.app) — shell flutuante + cartões sem sombra. Checkpoint visual fechado.
