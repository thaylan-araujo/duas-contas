---
phase: 27-shell-fiel
plan: 02
subsystem: shell-ui
tags: [ui, shell, sidebar, cartao-usuario, recolher, pt-br]
requires:
  - src/app/(authed)/_lib/shell.ts (obterIniciais, obterPrimeiroNome — Fatia 1)
  - src/lib/supabase/server.ts (user.email)
provides:
  - "Sidebar fiel: topo nome+recolher, grupos Principal/CASA/GERAL, item ativo em pílula azul, cartão do usuário no rodapé"
  - "Recolher (só-ícones, print 95) via useState"
affects:
  - src/app/(authed)/layout.tsx (passa <Sidebar email=.../>)
tech-stack:
  added: []
  patterns:
    - "Sidebar reutiliza helpers puros da Fatia 1 (obterIniciais/obterPrimeiroNome) — sem campo novo de perfil"
    - "Recolher via useState local no Client Component; w-60 ↔ w-[72px] só-ícones, rótulos/labels escondidos"
    - "Item ativo = pílula bg-casa-light + text-casa (pathname.startsWith), tokens existentes"
key-files:
  created: []
  modified:
    - src/app/(authed)/_components/Sidebar.tsx
    - src/app/(authed)/layout.tsx
decisions:
  - "Recolher IMPLEMENTADO (não ficou de fora): toggle PanelLeftClose/PanelLeft, w-60↔w-[72px], esconde rótulos+labels de grupo, centraliza ícones e o avatar"
  - "Cartão do usuário em container rounded-card bg-bg; avatar h-10 w-10 rounded-full bg-casa-light/text-casa; email só aparece se existir (fallback do helper cobre null)"
  - "Grupos reordenados para Principal/CASA/GERAL via groupOrder; 'ungrouped' da Fase 15 virou 'Principal'"
metrics:
  duration: "~8 min"
  completed: "2026-12-08"
  tasks: 2
  files: 2
status: complete
---

# Phase 27 Plan 02: Menu lateral fiel + cartão do usuário Summary

Menu lateral (lg+) fiel aos prints 01/95 — topo com "Duas Contas" + botão de recolher, grupos rotulados Principal/CASA/GERAL, item ativo em pílula azul-claro, e o cartão do usuário no rodapé (avatar de iniciais + nome + email vindos do Supabase). Recolher (só-ícones) implementado. Fecha o VISFID-01: shell inteiro (menu + barra superior) fiel ao Organizze em azul/branco, "Duas Contas".

## What Was Built

- **Sidebar.tsx** — evoluído a partir do cartão flutuante da Fase 15:
  - **Topo:** "Duas Contas" (semibold) à esquerda + botão de recolher à direita (`PanelLeftClose`/`PanelLeft`, `min-h-[44px] min-w-[44px]`, `aria-label="Recolher menu"`/`"Expandir menu"`, `aria-pressed`).
  - **Grupos rotulados** em maiúsculas (`text-xs text-text-secondary uppercase tracking-wide`) na ordem fiel: **Principal** (Visão geral, Lançamentos), **CASA** (Metas), **GERAL** (Calendário, Relatório mensal). O grupo "ungrouped" da Fase 15 virou "Principal".
  - **Item:** ícone + rótulo, `rounded-item`, `min-h-[44px]`, hover `bg-bg`; **ativo = pílula `bg-casa-light` + `text-casa`** (lógica `pathname.startsWith` preservada).
  - **Rodapé — cartão do usuário:** `mt-auto`, container `rounded-card bg-bg`; avatar circular (`rounded-full bg-casa-light text-casa`, 40px) com `obterIniciais(email)`; nome `obterPrimeiroNome(email)` (truncate) + email (`text-xs text-text-secondary`, truncate, só renderiza se existir). Helpers importados de `../_lib/shell`.
  - **Recolher (print 95):** implementado via `useState`; `w-60 ↔ w-[72px]`, esconde o nome, rótulos de grupo e rótulos de item, centraliza ícones e o avatar; `title` nos itens/avatar quando recolhido para acessibilidade.
- **layout.tsx** — `<Sidebar />` virou `<Sidebar email={user?.email ?? null} />`. TopBar, BottomNav, QuickAddFab, carregamento de categorias/histórico e `user!.id` intactos. Nenhuma rota/cálculo/dado/schema muda.

## How to Test

- `npm run build` — build Next.js verde (todas as páginas geradas).
- `npx vitest run` — 417/417 testes verdes (shell.test.ts da Fatia 1 continua passando).
- Visual (fecha o VISFID-01 — ver roteiro abaixo).

### Roteiro de verificação visual
1. Abra qualquer tela autenticada em tela larga (lg+).
2. Menu lateral: topo mostra **"Duas Contas"** + ícone de recolher à direita.
3. Grupos aparecem rotulados em maiúsculas: **PRINCIPAL** (Visão geral, Lançamentos) · **CASA** (Metas) · **GERAL** (Calendário, Relatório mensal).
4. O item da página atual aparece como **pílula azul-clara** (texto/ícone azul).
5. Rodapé mostra o **cartão do usuário**: avatar com as iniciais do seu email + seu primeiro nome + o email completo.
6. Clique no botão de recolher: o menu encolhe para **só ícones** (nome, rótulos de grupo e de item somem; avatar fica centralizado). Clique de novo para expandir.
7. Confirme: só azul/branco, nome "Duas Contas" (nunca Organizze), nenhum item inexistente (sem Contas/Cartões/Tags/IA/Agenda).

## Deviations from Plan

None - plano executado como escrito. O recolher (discricionário) foi implementado, não deixado de fora.

## Deferred Issues

- A verificação automatizada do plano usava `npx tsc --noEmit -p tsconfig.json`. Esse comando falha por 5 erros **pré-existentes** em `src/app/(authed)/lancamentos/_lib/lista-visual.test.ts` (propriedade `date` ausente nos mocks — herdado da Fase 17, já registrado no 27-01-SUMMARY), não relacionados a esta fatia. Usei `npm run build` (que é o critério de sucesso do plano — "build + vitest verdes") como verificação de tipos autoritativa; build e vitest passam. Fora do escopo desta fatia; registrado para correção futura.

## Self-Check: PASSED

- Arquivos: Sidebar.tsx, layout.tsx — ambos presentes e modificados.
- Commit: 6078d9f (feat 27-02) — presente.
- Verificação obrigatória: `npm run build` verde; `npx vitest run` 417/417 verdes.
