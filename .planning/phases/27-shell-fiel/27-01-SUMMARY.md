---
phase: 27-shell-fiel
plan: 01
subsystem: shell-ui
tags: [ui, shell, topbar, helpers-puros, tdd, pt-br]
requires:
  - src/store/conta.ts (mesSelecionado 'YYYY-MM')
  - src/lib/supabase/server.ts (user.email)
provides:
  - "Helpers puros do shell: saudacaoPorHora, obterPrimeiroNome, obterIniciais, rotuloMesAno"
  - "TopBar: barra superior fiel (saudação + período atual)"
affects:
  - src/app/(authed)/layout.tsx (header renderiza TopBar)
tech-stack:
  added: []
  patterns:
    - "Helpers PUROS: hora/mês chegam por parâmetro; chamador lê Date/store"
    - "rotuloMesAno parseia 'YYYY-MM' por componentes (sem drift de timezone)"
    - "date-fns format 'LLLL yyyy' + locale ptBR (import de 'date-fns/locale', convenção do projeto)"
key-files:
  created:
    - src/app/(authed)/_lib/shell.ts
    - src/app/(authed)/_lib/shell.test.ts
    - src/app/(authed)/_components/TopBar.tsx
  modified:
    - src/app/(authed)/layout.tsx
decisions:
  - "Separador discreto da saudação/período = borda vertical (h-4 w-px bg-border), escondida no mobile (sm:)"
  - "Lado direito da TopBar é um <div> vazio aria-hidden reservado para o modo escuro (Trilha D)"
  - "Período usa mesSelecionado do store; fallback = mês corrente new Date().toISOString().slice(0,7)"
metrics:
  duration: "~5 min"
  completed: "2026-12-08"
  tasks: 2
  files: 4
status: complete
---

# Phase 27 Plan 01: Barra superior fiel + helpers puros (TDD) Summary

Barra superior (TopBar) fiel ao print 92 — "Bom dia/Boa tarde/Boa noite, <nome> | Período atual: <Mês Ano>" com lado direito reservado — mais quatro helpers puros testados (saudação por hora, primeiro nome, iniciais, rótulo do mês pt-BR) que a Fatia 2 reutiliza.

## What Was Built

- **shell.ts** — 4 helpers puros, sem leitura de relógio/store por dentro:
  - `saudacaoPorHora(hora)` — faixas 5–11 / 12–17 / 18–4.
  - `obterPrimeiroNome(email)` — 1º trecho do local-part (`.`/`_`), capitalizado; fallback `Olá`.
  - `obterIniciais(email)` — 1–2 iniciais maiúsculas do local-part; fallback `?`.
  - `rotuloMesAno('YYYY-MM')` — mês por extenso pt-BR + ano, inicial maiúscula (parse por componentes, sem timezone).
- **shell.test.ts** — 18 testes vitest cobrindo bordas de hora (4,5,11,12,17,18,23,0), separadores do local-part, fallbacks e o rótulo `Dezembro 2026` para `2026-12`.
- **TopBar.tsx** — Client Component; lê `mesSelecionado` do `useContaStore` (fallback mês corrente); monta saudação+período à esquerda com separador discreto; lado direito `<div>` vazio aria-hidden reservado (Trilha D). Só tokens existentes (`text-text-primary/secondary`, `bg-border`, `rounded-card` herdado do header); nenhuma cor nova.
- **layout.tsx** — header agora renderiza `<TopBar email={user?.email ?? null} />` no lugar do `<span>Duas Contas</span>`. Classes do cartão flutuante (Fase 15), `Sidebar`, `BottomNav`, `QuickAddFab` e o carregamento de dados (getCategories/getHistoricoCategoriasCasa) permanecem intactos.

## How to Test

- `npx vitest run` — 417 testes verdes (inclui os 18 de shell.test.ts).
- `npm run build` — build Next.js verde (18 páginas geradas).
- Visual: abrir qualquer tela autenticada → a barra do topo mostra a saudação por hora + primeiro nome + "Período atual: <Mês Ano>" em azul/branco; nome "Duas Contas" segue no menu lateral.

## Deviations from Plan

None - plan executed exactly as written. Seguiu-se a convenção do projeto de importar `ptBR` de `date-fns/locale` (como em `src/lib/format.ts`) em vez de `date-fns/locale/pt-BR`; comportamento idêntico.

## Deferred Issues

- `src/app/(authed)/lancamentos/_lib/lista-visual.test.ts` produz 5 erros de `tsc --noEmit` (propriedade `date` ausente nos mocks) — **pré-existente** da Fase 17 (último toque em 5b6af8f), fora do escopo desta fatia. Não afeta `npm run build` (next build não typecheca `.test.ts`) nem o vitest (417 verdes). Registrado para correção futura.

## Self-Check: PASSED

- Arquivos: shell.ts, shell.test.ts, TopBar.tsx, layout.tsx — todos presentes.
- Commits: 67e3930 (test), 472e60c (feat helpers), 5b66328 (feat TopBar) — todos presentes.
- Verificação obrigatória: vitest 417/417 verdes; `npm run build` verde.
