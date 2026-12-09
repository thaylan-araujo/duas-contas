---
quick_id: 261209-dzm
type: quick
autonomous: true
files_modified:
  - src/lib/weeks.ts
  - src/lib/weeks.test.ts
  - src/app/(authed)/visao-geral/_lib/service.ts
  - src/app/(authed)/planejamento/_lib/acompanhamento.ts
  - src/app/(authed)/visao-geral/page.tsx
  - src/app/(authed)/visao-geral/_components/WeeklyBarChart.tsx
  - src/app/(authed)/lancamentos/_lib/lista-visual.ts
  - src/app/(authed)/lancamentos/_components/FilterBar.tsx
  - spec.md
---

<objective>
Três mudanças pedidas pelo usuário:
1. **Semanas DINÂMICAS de 7 dias** (não fixas em 4): blocos de exatamente 7 dias a partir do dia 1; o número de semanas varia por mês. Ex.: dez (31d) = 5 semanas [1–7][8–14][15–21][22–28][29–31]; fev (28d) = 4. A última semana é parcial (1–6 dias). Isso corrige a "Semana 4" atual que engolia 22–fim (até 10 dias).
2. **Mostrar o intervalo de dias no gráfico "Gastos por semana"**: rótulo do eixo "Sem N (x–y)" + tooltip "x a y de <mês>".
3. **Filtro por intervalo de datas (de–até)** na barra de filtros dos Lançamentos.

Só apresentação/cálculo de agregação visual — nenhum schema muda. Atualizar spec.md (regra das semanas). pt-BR; ≥44px.
</objective>

<tasks>

<task type="auto">
  <name>Task 1: Semanas dinâmicas de 7 dias (weeks.ts + consumidores + testes + spec)</name>
  <files>src/lib/weeks.ts, src/lib/weeks.test.ts, src/app/(authed)/visao-geral/_lib/service.ts, src/app/(authed)/planejamento/_lib/acompanhamento.ts, spec.md</files>
  <read_first>
    - src/lib/weeks.ts (weekIndexForDay/weekDateRange atuais — fixos em 0..3)
    - src/lib/weeks.test.ts (ajustar expectativas)
    - src/app/(authed)/visao-geral/_lib/service.ts (getWeeklySpending ~273 — 4 buckets fixos)
    - src/app/(authed)/planejamento/_lib/acompanhamento.ts (groupWeeklyByCategory ~96 — WEEK_INDEXES=[0,1,2,3]; tipo SemanaCategoria.weekIndex: 0|1|2|3)
    - src/app/(authed)/planejamento/_lib/acompanhamento.test.ts (ajustar)
    - src/app/(authed)/visao-geral/_lib/service.test.ts (teste de getWeeklySpending — ajustar)
  </read_first>
  <action>
**weeks.ts** — tornar dinâmico:
- `weekIndexForDay(day: number): number` = `Math.ceil(day / 7) - 1` (1–7→0, 8–14→1, …, 29–31→4). Mudar o tipo de retorno de `0|1|2|3` para `number`.
- `weekDateRange(month: string, weekIndex: number)`: `startDay = weekIndex*7+1`; `endDay = Math.min(startDay+6, lastDay)` (lastDay via `new Date(y, m, 0).getDate()`). Retorna {start, end}. Mudar o tipo de weekIndex para `number`.
- Adicionar `export function weekCount(month: string): number` = `Math.ceil(lastDay / 7)` (28→4; 29/30/31→5).
- Atualizar o comentário do topo descrevendo a NOVA regra (7 dias a partir do dia 1; última parcial; nº de semanas dinâmico).

**weeks.test.ts** — atualizar/adicionar: weekIndexForDay(7)=0, (8)=1, (28)=3, (29)=4, (31)=4; weekCount('2026-02')=4, weekCount('2026-12')=5, weekCount('2026-11')=5 (30d); weekDateRange('2026-12',4) = {01–…}→ dias 29 a 31.

**getWeeklySpending** (service.ts): trocar os 4 buckets fixos por `weekCount(month)` buckets gerados dinamicamente: `Array.from({length: weekCount(month)}, (_, i) => ({ week: 'Sem ' + (i+1), totalCents: 0 }))`. Loop inalterado (usa weekIndexForDay). Atualizar o teste correspondente (mês de 31 dias → 5 buckets).

**groupWeeklyByCategory** (acompanhamento.ts): remover `WEEK_INDEXES` fixo; usar `const count = weekCount(month)`; `totalsByWeek = Array.from({length: count}, () => new Map())`; o return mapeia `Array.from({length: count}, (_, weekIndex) => {...})` (mesmo corpo). Mudar o tipo `SemanaCategoria.weekIndex` de `0|1|2|3` para `number`. Atualizar o comentário ("4 semanas" → "N semanas dinâmicas"). Ajustar acompanhamento.test.ts (dez → 5 semanas).

**spec.md** — na seção §Cálculos (semanas): trocar a regra "semana 4 = 22 até o fim" por "semanas de 7 dias a partir do dia 1; a última é parcial; o número de semanas varia (4 ou 5)".
  </action>
  <acceptance_criteria>
    - weekIndexForDay(29)=4, weekCount('2026-12')=5; dez tem 5 semanas no gráfico/acompanhamento; fev tem 4.
    - Tipos atualizados (number); nenhum uso quebrado. spec.md atualizado.
    - `npm run build` e `npx vitest run` verdes (testes ajustados).
  </acceptance_criteria>
  <verify>grep -q "weekCount" src/lib/weeks.ts && grep -q "Math.ceil" src/lib/weeks.ts && echo OK</verify>
  <done>Semanas dinâmicas de 7 dias.</done>
</task>

<task type="auto">
  <name>Task 2: Intervalo de dias no gráfico "Gastos por semana"</name>
  <files>src/app/(authed)/visao-geral/page.tsx, src/app/(authed)/visao-geral/_components/WeeklyBarChart.tsx</files>
  <read_first>
    - src/app/(authed)/visao-geral/page.tsx (onde monta o data do WeeklyBarChart a partir de acompanhamento.semanas)
    - src/app/(authed)/visao-geral/_components/WeeklyBarChart.tsx (WeekData = {week, totalCents}; XAxis/Tooltip)
  </read_first>
  <action>
O `acompanhamento.semanas` já traz `label` ("Semana N") e `dayRange {startDay, endDay}`. No page.tsx, passar ao WeeklyBarChart, por semana: `{ week: 'Sem ' + (i+1), startDay, endDay, totalCents }`. Passar também o mês (ou um rótulo curto do mês, ex.: 'dez') como prop do chart p/ o tooltip.
No **WeeklyBarChart**: WeekData ganha startDay/endDay. XAxis tick → rótulo "Sem N (x–y)" (ex.: "Sem 1 (1–7)"). Tooltip (labelFormatter ou content) → "x a y de <mês>" (ex.: "1 a 7 de dez"). Manter as cores de tema (var tokens) já aplicadas. Mês abreviado pt-BR via date-fns (ex.: format(new Date(y,m-1,1),'MMM',{locale:ptBR}) → 'dez.') ou derivado do currentMonth.
  </action>
  <acceptance_criteria>
    - Eixo mostra "Sem N (x–y)"; tooltip mostra "x a y de <mês>". Funciona com 4 ou 5 semanas.
    - `npm run build` passa.
  </acceptance_criteria>
  <verify>grep -qE "startDay|dayRange" src/app/\(authed\)/visao-geral/_components/WeeklyBarChart.tsx && echo OK</verify>
  <done>Intervalo visível no gráfico.</done>
</task>

<task type="auto">
  <name>Task 3: Filtro por intervalo de datas (de–até) nos Lançamentos</name>
  <files>src/app/(authed)/lancamentos/_lib/lista-visual.ts, src/app/(authed)/lancamentos/_components/FilterBar.tsx</files>
  <read_first>
    - src/app/(authed)/lancamentos/_lib/lista-visual.ts (FiltrosLista, FILTROS_NEUTROS, filtrarLancamentos, temFiltroAtivo + seus testes lista-visual.test.ts)
    - src/app/(authed)/lancamentos/_components/FilterBar.tsx (controles atuais + estado + "Limpar")
    - src/app/(authed)/lancamentos/_components/TransactionList.tsx (como consome FilterBar/filtrarLancamentos — fio do estado)
  </read_first>
  <action>
**lista-visual.ts**: FiltrosLista ganha `dataInicio: string` e `dataFim: string` (formato 'YYYY-MM-DD'; '' = neutro). FILTROS_NEUTROS e temFiltroAtivo cobrem os dois. filtrarLancamentos: um lançamento passa se (dataInicio vazio OU dia do item ≥ dataInicio) E (dataFim vazio OU dia do item ≤ dataFim). Comparar por dia local (derivar 'YYYY-MM-DD' do item.date, sem drift de fuso — usar getFullYear/getMonth/getDate, como `chaveDia`). Manter a função PURA; ADICIONAR testes (lista-visual.test.ts): só início, só fim, intervalo, neutro.
**FilterBar.tsx**: adicionar um controle "Período" (dois inputs `type="date"` De/Até, num popover/chip no mesmo estilo dos filtros; ou dois date inputs discretos) ligado ao estado; "Limpar" (já existe) zera também as datas. ≥44px; pt-BR. O rodapé Saldo×Previsto já reflete `filtradas`.
**TransactionList.tsx**: fiar o novo estado de data no objeto de filtros passado a filtrarLancamentos/FilterBar (como foi feito com tagId).
  </action>
  <acceptance_criteria>
    - Dá pra filtrar por intervalo (de–até); fora do intervalo some; "Limpar" reseta. Teste puro novo passa.
    - `npm run build` e `npx vitest run` verdes.
  </acceptance_criteria>
  <verify>grep -q "dataInicio" src/app/\(authed\)/lancamentos/_lib/lista-visual.ts && grep -q "dataInicio\|Período\|Periodo\|type=\"date\"" src/app/\(authed\)/lancamentos/_components/FilterBar.tsx && echo OK</verify>
  <done>Filtro de intervalo de datas.</done>
</task>

</tasks>

<verification>
- `npm run build` (sem turbopack) e `npx vitest run` verdes.
- Dezembro mostra 5 semanas no gráfico, com "Sem N (x–y)" + tooltip "x a y de dez". Lançamentos tem filtro de intervalo de datas (de–até). spec.md atualizado.
</verification>

<output>
Create `.planning/quick/261209-dzm-semanas-dinamicas-7-dias-intervalo-no-gr/261209-dzm-SUMMARY.md` when done
</output>
