---
quick_id: 261209-hoa
type: quick
autonomous: true
files_modified:
  - src/app/(authed)/lancamentos/_lib/data-presets.ts
  - src/app/(authed)/lancamentos/_lib/data-presets.test.ts
  - src/app/(authed)/lancamentos/_components/FilterBar.tsx
---

<objective>
Trocar os dois campos de data soltos do filtro "Período" por um **dropdown "Data"** com atalhos (estilo Notion), respeitando a regra de o app ser mensal: os atalhos preenchem o intervalo (dataInicio/dataFim já existentes em FiltrosLista) e a lista continua mostrando só o mês selecionado (interseção; pra outro mês, muda o seletor de cima). Atalhos: **Hoje · Ontem · Últimos 7 dias · Últimos 14 dias · Últimos 30 dias · Personalizado (de–até) · Todo o mês (limpa)**. Só apresentação — a função filtrarLancamentos (que já usa dataInicio/dataFim) NÃO muda.
</objective>

<tasks>

<task type="auto">
  <name>Task 1: Helper puro dos atalhos de data (+ testes)</name>
  <files>src/app/(authed)/lancamentos/_lib/data-presets.ts, src/app/(authed)/lancamentos/_lib/data-presets.test.ts</files>
  <read_first>
    - src/app/(authed)/lancamentos/_lib/lista-visual.ts (formato 'YYYY-MM-DD' usado em dataInicio/dataFim e a helper chaveDia — sem drift de fuso)
  </read_first>
  <action>
Criar `data-presets.ts` com:
- Tipo `DataPreset = 'hoje' | 'ontem' | '7d' | '14d' | '30d'`.
- `const PRESET_LABELS: Record<DataPreset, string>` = { hoje:'Hoje', ontem:'Ontem', '7d':'Últimos 7 dias', '14d':'Últimos 14 dias', '30d':'Últimos 30 dias' }.
- `intervaloPreset(preset: DataPreset, hoje: Date): { dataInicio: string; dataFim: string }` — datas em 'YYYY-MM-DD' LOCAL (usar getFullYear/getMonth/getDate, sem toISOString, p/ não ter drift de fuso): hoje=[hoje,hoje]; ontem=[hoje-1,hoje-1]; 7d=[hoje-6,hoje]; 14d=[hoje-13,hoje]; 30d=[hoje-29,hoje]. (Subtrair dias com uma cópia de Date — new Date(y,m,d-n).)
- (opcional) `rotuloIntervalo(dataInicio, dataFim)` p/ o chip mostrar "dd/mm–dd/mm" quando for personalizado — discrição.
Teste `data-presets.test.ts` (vitest node): cada preset com um hoje fixo (ex.: 2026-12-09) conferindo as strings; virada de mês (ex.: hoje=2026-12-03, 7d → começa em 2026-11-27).
  </action>
  <acceptance_criteria>
    - intervaloPreset retorna 'YYYY-MM-DD' corretos, inclusive virando o mês. Testes verdes.
    - `npm run build` passa.
  </acceptance_criteria>
  <verify>grep -q "intervaloPreset" src/app/\(authed\)/lancamentos/_lib/data-presets.ts && echo OK</verify>
  <done>Helper de presets testado.</done>
</task>

<task type="auto">
  <name>Task 2: Dropdown "Data" na FilterBar</name>
  <files>src/app/(authed)/lancamentos/_components/FilterBar.tsx</files>
  <read_first>
    - src/app/(authed)/lancamentos/_components/FilterBar.tsx (o controle "Período" atual com dois inputs type=date; o padrão de chip chipTriggerClass; FILTROS_NEUTROS)
    - src/components/ui/dropdown-menu.tsx (API DropdownMenu/Trigger/Content/Item/Separator)
    - src/app/(authed)/lancamentos/_lib/data-presets.ts (da Task 1)
  </read_first>
  <action>
Substituir os dois inputs soltos de "Período" por um **DropdownMenu** com um trigger "chip" (mesmo chipTriggerClass; ícone Calendar lucide + rótulo). 
- O rótulo do chip: "Data" quando neutro (dataInicio==='' && dataFim===''); quando ativo, o nome do preset (se o intervalo casar com um preset, via comparação) OU o intervalo "dd/mm–dd/mm" (discrição). Chip fica em estado ativo (azul) quando há data.
- Itens do menu: Hoje, Ontem, Últimos 7 dias, Últimos 14 dias, Últimos 30 dias → cada um chama onChange com `...filtros` + `intervaloPreset(preset, new Date())`. Separador. **Personalizado** → ao escolher, revela DOIS inputs `type="date"` (De / Até) dentro do próprio content do dropdown (ou logo abaixo do chip), ligados a dataInicio/dataFim (com min/max cruzados). Separador. **Todo o mês** → onChange zera dataInicio/dataFim ('').
- Manter a integração com "Limpar" (já reseta p/ FILTROS_NEUTROS). ≥44px; pt-BR; usa os tokens de tema (funciona claro/escuro).
Remover os dois inputs type=date soltos antigos de "Período" (ficam agora só dentro de "Personalizado").
  </action>
  <acceptance_criteria>
    - Há um chip "Data" que abre menu com Hoje/Ontem/Últimos 7/14/30 dias/Personalizado/Todo o mês; Personalizado revela os dois date inputs; tudo seta dataInicio/dataFim.
    - Não restam os dois inputs de data "soltos" fora do dropdown.
    - `npm run build` e `npx vitest run` verdes.
  </acceptance_criteria>
  <verify>grep -qE "DropdownMenu|intervaloPreset" src/app/\(authed\)/lancamentos/_components/FilterBar.tsx && echo OK</verify>
  <done>Dropdown de data com atalhos.</done>
</task>

</tasks>

<verification>
- `npm run build` (sem turbopack) e `npx vitest run` verdes.
- Lançamentos: chip "Data" → menu com atalhos + Personalizado + Todo o mês; filtra dentro do mês; "Limpar" reseta.
</verification>

<output>
Create `.planning/quick/261209-hoa-filtro-de-data-com-atalhos-hoje-ontem-ul/261209-hoa-SUMMARY.md` when done
</output>
