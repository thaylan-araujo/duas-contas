---
quick_id: 261209-hoa
type: quick
subsystem: lancamentos
status: complete
tags: [filtro, data, dropdown, apresentacao, ui]
key-files:
  created:
    - src/app/(authed)/lancamentos/_lib/data-presets.ts
    - src/app/(authed)/lancamentos/_lib/data-presets.test.ts
  modified:
    - src/app/(authed)/lancamentos/_components/FilterBar.tsx
decisions:
  - Atalhos só PREENCHEM dataInicio/dataFim; filtrarLancamentos e o schema FiltrosLista ficaram intactos (só apresentação).
  - Datas em 'YYYY-MM-DD' LOCAL (getFullYear/getMonth/getDate + new Date(y,m,d-n)), sem toISOString, para casar com chaveDia e evitar drift de fuso.
  - "Personalizado" revela os dois inputs De/Até DENTRO do content do dropdown; o menu fica controlado (open state) e não fecha ao abrir o modo personalizado.
metrics:
  tasks: 2
  files: 3
  completed: 2026-12-09
---

# Quick 261209-hoa: Filtro de data com atalhos (dropdown) — Summary

Trocou os dois campos de data soltos do filtro "Período" por um chip "Data" com um dropdown de atalhos estilo Notion (Hoje · Ontem · Últimos 7/14/30 dias · Personalizado · Todo o mês), mantendo a regra mensal do app: os atalhos apenas preenchem `dataInicio`/`dataFim` e a lista continua mostrando só o mês selecionado (interseção).

## O que foi feito

### Task 1 — Helper puro `data-presets.ts` (+ testes)
- `DataPreset = 'hoje' | 'ontem' | '7d' | '14d' | '30d'` e `PRESET_LABELS` (rótulos pt-BR).
- `intervaloPreset(preset, hoje)` → `{ dataInicio, dataFim }` em `'YYYY-MM-DD'` **local**: hoje=[hoje,hoje]; ontem=[-1]; 7d=[-6]; 14d=[-13]; 30d=[-29], fim sempre hoje. Subtração via `new Date(y, m, d-n)` (sem `toISOString`, sem drift).
- Extras de discrição para o chip: `rotuloIntervalo(inicio, fim)` ("dd/mm–dd/mm") e `presetDoIntervalo(inicio, fim, hoje)` (reconhece o atalho de um par de datas).
- `data-presets.test.ts` (vitest node): 17 testes — cada preset com `hoje` fixo (2026-12-09), virada de mês (7d a partir de 03/12 → 27/11), virada de ano (30d a partir de 05/01/2026 → 07/12/2025), 1º do mês (ontem), reconhecimento de preset e rótulos.

### Task 2 — Dropdown "Data" na `FilterBar`
- Chip "Data" (ícone `Calendar` + `ChevronDown`) reusando `chipTriggerClass`; fica azul (`text-casa`) quando há intervalo. Rótulo: "Data" neutro → nome do preset se casar → "dd/mm–dd/mm" se personalizado.
- Itens: Hoje/Ontem/Últimos 7/14/30 dias (chamam `onChange` com `intervaloPreset(preset, new Date())`); separador; **Personalizado** (revela De/Até `type=date` com min/max cruzados, dentro do content); separador; **Todo o mês** (zera `dataInicio`/`dataFim`).
- Removidos os dois inputs `type=date` soltos de "Período".
- "Limpar" segue resetando para `FILTROS_NEUTROS` e agora também recolhe o modo personalizado. Itens com `min-h-[44px]`; pt-BR; tokens de tema (claro/escuro).

## Deviations from Plan

Nenhuma de escopo. Ajuste menor dentro do previsto: o "Limpar" existente passou a também resetar o estado local `personalizado` (recolher os inputs De/Até) além de chamar `onChange(FILTROS_NEUTROS)` — alinhamento de UI, sem mudar contrato de props.

## Verificação

- `npx vitest run` → **538 testes verdes** (44 arquivos), incluindo os 17 novos de `data-presets`.
- `npm run build` (sem turbopack) → **sucesso**; rota `/lancamentos` compila (22.8 kB / 252 kB First Load JS).
- Gates dos tasks: `grep intervaloPreset data-presets.ts` OK; `grep DropdownMenu|intervaloPreset FilterBar.tsx` OK; nenhum input de data solto fora do dropdown (só o comentário menciona "Período").

## Observações visuais

- O chip "Data" entra na mesma barra de chips (Tipo · Categoria · Status · Tags), com o mesmo visual arredondado e o estado ativo em azul `text-casa`.
- Em "Personalizado", os dois campos De/Até aparecem empilhados dentro do próprio menu; o dropdown permanece aberto enquanto se escolhe as datas (open controlado + `preventDefault` no item).
- Nada muda na filtragem: continua mensal; para ver outro mês usa-se o seletor de mês do topo.

## Self-Check: PASSED
- src/app/(authed)/lancamentos/_lib/data-presets.ts — FOUND
- src/app/(authed)/lancamentos/_lib/data-presets.test.ts — FOUND
- src/app/(authed)/lancamentos/_components/FilterBar.tsx — FOUND (modified)
- Commit 4945537 — FOUND
