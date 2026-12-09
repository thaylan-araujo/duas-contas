---
phase: 37-modo-escuro
plan: 02
subsystem: ui-tema
tags: [modo-escuro, tema, toggle, no-flash, acessibilidade, pwa]
status: complete
requires:
  - "37-01: tokens crus em .dark + @theme inline (a classe .dark só vira cores por causa da 37-01)"
provides:
  - "Helpers puros de tema (resolverTemaInicial, proximoTema)"
  - "ThemeToggle client sol/lua montado na TopBar"
  - "Persistência localStorage ('organiza-tema')"
  - "Script no-flash no layout raiz"
affects:
  - "src/app/layout.tsx (raiz de toda a UI)"
  - "src/app/(authed)/_components/TopBar.tsx"
tech-stack:
  added: []
  patterns:
    - "Lógica pura em _lib/*.ts (testável em node) separada do Client Component (.tsx não roda no vitest)"
    - "Tema por classe .dark no <html> (toggle manual), sem next-themes"
    - "Script inline no-flash via dangerouslySetInnerHTML antes do paint"
key-files:
  created:
    - "src/app/(authed)/_lib/tema.ts"
    - "src/app/(authed)/_lib/tema.test.ts"
    - "src/app/(authed)/_components/ThemeToggle.tsx"
  modified:
    - "src/app/(authed)/_components/TopBar.tsx"
    - "src/app/layout.tsx"
decisions:
  - "Chave do localStorage: 'organiza-tema' com valores 'claro'|'escuro'"
  - "Ícone Moon no claro (indica destino=escuro), Sun no escuro"
  - "Estado inicial do toggle lido da classe .dark já aplicada pelo no-flash, evitando divergência de hidratação"
  - "Sem dependência nova: lucide já instalado; solução própria, sem next-themes"
metrics:
  duration: "~3 min"
  completed: "2026-12-09"
  tasks_completed: "3 de 3 (automáticas) + 1 checkpoint humano pendente"
  files_created: 3
  files_modified: 2
---

# Phase 37 Plan 02: ThemeToggle + persistência + no-flash — Summary

Botão sol/lua na TopBar que alterna claro/escuro via classe `.dark` no `<html>`, com preferência persistida em localStorage (`organiza-tema`) e script inline no-flash no layout raiz — solução própria, sem `next-themes`, sem dependência nova.

## O que foi construído

- **`_lib/tema.ts` (puro, testável):** tipo `Tema = 'claro' | 'escuro'`, `resolverTemaInicial(salvo)` (padrão `claro` para `null`/inválido) e `proximoTema(atual)` (alternância). Sem tocar em DOM/localStorage por dentro — o valor salvo chega por parâmetro, igual ao padrão de `shell.ts`.
- **`_lib/tema.test.ts`:** 6 testes cobrindo escuro/claro/null/inválido e a alternância nos dois sentidos. Extensão `.ts` de propósito (o vitest do projeto só inclui `src/**/*.test.ts` em ambiente `node`).
- **`ThemeToggle.tsx` (Client Component):** botão `type="button"` com `min-h-[44px] min-w-[44px]`, ícone Moon (no claro) / Sun (no escuro), `aria-label` pt-BR dinâmico ("Ativar modo escuro"/"Ativar modo claro"). No clique: aplica/remove `.dark` no `document.documentElement`, grava em `localStorage['organiza-tema']` (try/catch) e atualiza o estado. No mount, sincroniza o estado inicial com a classe `.dark` já presente (posta pelo no-flash) para não divergir na hidratação.
- **TopBar:** o `<div>` reservado à direita agora monta `<ThemeToggle />` (removido o `aria-hidden`, pois há conteúdo interativo). Lógica de saudação/período intacta.
- **`layout.tsx` (no-flash):** `<head>` com `<script dangerouslySetInnerHTML>` inline que, antes do paint, lê `organiza-tema`; se `'escuro'`, adiciona `.dark` ao `<html>`. Envolto em try/catch. Resto do layout inalterado (`lang="pt-BR"`, `inter.variable`, classes do body, metadata).

## Verificação

- `npx vitest run "src/app/(authed)/_lib/tema.test.ts"` — RED confirmado antes da implementação, depois 6/6 verdes.
- `npm run build` (sem turbopack) — verde após Task 2 e após Task 3.
- `grep` em `layout.tsx` confirma `dangerouslySetInnerHTML` e `organiza-tema`.
- `npx vitest run` (suíte completa) — 43 arquivos, 510 testes, todos verdes.

## Deviations from Plan

None — plano executado exatamente como escrito. Nenhuma lógica/dado/schema alterada; nenhuma dependência nova.

## Known Stubs

None.

## Checkpoint pendente (Task 4 — human-verify)

Implementação concluída e verificada automaticamente (build + testes). Falta a conferência visual humana:

1. `npm run dev`, abrir o app logado — botão sol/lua no canto direito da TopBar.
2. Clicar: alterna para escuro (paleta da 37-01); clicar de novo: volta ao claro idêntico.
3. No escuro, recarregar (F5): continua escuro, sem piscar branco (no-flash).
4. aria-label pt-BR correto; botão ≥44px.
5. Navegar entre páginas nos dois temas: contexto Casa/Empresa e semânticos legíveis; painéis (Sheet/Dialog/Select) não transparentes.
6. Tema claro idêntico ao de antes da Fase 37.

Sinal de retomada: "aprovado" ou descrição do problema.

## Self-Check: PASSED

- Arquivos criados/modificados: todos FOUND.
- Commits: db36b21, eb0b32d, 97fa8d9, 173b8ad — todos FOUND.
