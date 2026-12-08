---
phase: 29-visao-geral-fiel
plan: 01
subsystem: visao-geral (dashboard Casa)
tags: [ui, apresentacao, organizze, pwa, dashboard]
requires:
  - "loadDashboardData já retorna categorySpending (loader, linha ~177)"
  - "Tokens Tailwind v4: rounded-card, bg-card, border-border, text-text-primary, text-text-secondary"
  - "lucide-react (ChevronUp/ChevronDown) já é dependência"
provides:
  - "CardColapsavel: wrapper client colapsável (cartão-padrão da Visão Geral)"
  - "categorySpending destructurado na página (dado da rosca destravado p/ 29-03)"
affects:
  - "29-02/03/04 reusam CardColapsavel para re-embrulhar os blocos"
  - "29-03 (rosca Maiores gastos) consome categorySpending já capturado"
tech-stack:
  added: []
  patterns:
    - "Cartão-padrão: section rounded-card border border-border bg-card p-6, sem sombra"
    - "Cabeçalho colapsável: button min-h-[44px] + aria-expanded + chevron ▲/▼"
    - "Slot 'acao' fora do botão de toggle p/ não disparar colapso"
key-files:
  created:
    - "src/app/(authed)/visao-geral/_components/CardColapsavel.tsx"
  modified:
    - "src/app/(authed)/visao-geral/page.tsx"
decisions:
  - "Variável não-usada resolvida com `void categorySpending` + comentário (opção (a) do plano), sem acoplar a fatia 29-03"
  - "Nenhum teste de componente novo: vitest é node-only (sem jsdom/RTL); adicionar harness exigiria instalar pacote (proibido pelo plano). Contrato garantido por gates grepáveis + typecheck do build"
metrics:
  duration: "~12 min"
  completed: "2026-12-08"
  tasks: 2
  files: 2
status: complete
---

# Phase 29 Plan 01: CardColapsavel (fundação) Summary

Criado o wrapper client **CardColapsavel** — cartão branco `rounded-card` sem sombra com cabeçalho "título + chevron ▲/▼" (área de toque ≥44px, `aria-expanded`), que começa expandido e recolhe/expande o corpo — e destravado o dado `categorySpending` (já computado pelo loader) na página, preparando a rosca de 29-03 sem mudar nenhuma lógica/cálculo/dado/schema.

## O que foi feito

### Task 1 — CardColapsavel (client)
- Novo `src/app/(authed)/visao-geral/_components/CardColapsavel.tsx` (`'use client'`).
- Linguagem do cartão-padrão (mesma de MetasBloco/RendaFamiliar): `section rounded-card border border-border bg-card p-6`, sem classe de sombra, muito respiro.
- Cabeçalho em flex: `<button type="button">` ocupa título + chevron, `min-h-[44px]`, `aria-expanded={aberto}`, `onClick` alterna o estado. Chevron `ChevronUp` quando aberto / `ChevronDown` quando fechado (`size={20}`, `text-text-secondary`, `aria-hidden`).
- Prop `acao?` renderizada FORA do botão (clicar na ação não recolhe o card).
- Prop `defaultAberto` default `true` (começa expandido, per 29-UI-SPEC §3).
- Corpo (`children`) em `mt-4`, visível só quando `aberto`.
- pt-BR; puro container de UI (nenhuma lógica de dados).

### Task 2 — categorySpending destravado na página
- `categorySpending` adicionado ao destructuring do retorno de `loadDashboardData` no `Promise.all` de `page.tsx`.
- Campo já era retornado pelo loader (linha ~177) — loader e service intactos.
- `void categorySpending` com comentário para manter o build verde sem criar UI (consumo real chega em 29-03). Nenhuma mudança visual nesta fatia.

## Verificação

- `npx vitest run`: **420 passed** (35 arquivos) — verde. Testes de `_lib` não tocados.
- `npm run build`: **verde** — Prisma generate + next build compila, lint e typecheck ok, 18 páginas geradas (incluindo `/visao-geral`). As duas únicas Warnings de lint são pré-existentes em `TransactionSheet.tsx` (fora do escopo).
- Gates grepáveis:
  - `'use client'` em CardColapsavel: 1 ✓
  - `ChevronUp|ChevronDown`: 4 ✓
  - `min-h-[44px]` no cabeçalho: 1 ✓
  - `categorySpending` em page.tsx: 3 ✓

## Deviations from Plan

### Flakiness de build (ambiente, não código)
- **Found during:** Task 2 (`npm run build`).
- **Issue:** Duas execuções do build falharam com `ENOENT` em arquivos temporários de manifesto do Turbopack (`_ssgManifest.js` / `_buildManifest.js.tmp.*`), em estágios diferentes a cada vez (uma após gerar todas as páginas, outra logo após "Finished writing to disk").
- **Causa real:** Race condition do Turbopack ao escrever temporários de manifesto neste filesystem macOS — não relacionada ao código (o alvo do erro muda entre execuções).
- **Resolução:** Rebuild limpo (`rm -rf .next`) + nova execução completaram com sucesso (tabela de rotas completa, sem erro). Nenhuma mudança de código necessária. Documentado para transparência; **não é deviation de código** (Rule 1-3 não se aplicam).

### Sem teste de componente novo (Task 1 tdd)
- O projeto usa vitest em `environment: node` com `include: ['src/**/*.test.ts']` — sem jsdom/RTL e sem nenhum teste de componente existente. Adicionar harness de render exigiria instalar pacote, proibido pelo plano (e exclusão de install do Rule 3). O contrato do CardColapsavel (presentacional puro) fica garantido pelos gates grepáveis + typecheck do `npm run build`. Verify da Task 1 é "suite continua verde" (417→420 passed).

## Self-Check: PASSED
- FOUND: src/app/(authed)/visao-geral/_components/CardColapsavel.tsx
- FOUND: commit 7569597 (Task 1)
- FOUND: commit b3d7e31 (Task 2)
