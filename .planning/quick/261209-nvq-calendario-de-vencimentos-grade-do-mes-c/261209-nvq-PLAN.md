---
phase: quick-261209-nvq
plan: 01
type: execute
wave: 1
depends_on: []
files_modified:
  - src/app/(authed)/calendario/_lib/service.ts
  - src/app/(authed)/calendario/_lib/calendario.ts
  - src/app/(authed)/calendario/_lib/calendario.test.ts
  - src/app/(authed)/calendario/_lib/loader.ts
  - src/app/(authed)/calendario/_components/CalendarioMes.tsx
  - src/app/(authed)/calendario/_components/DiaDetalhe.tsx
  - src/app/(authed)/calendario/page.tsx
  - src/app/(authed)/visao-geral/_lib/actions.ts
  - spec.md
autonomous: true
requirements: [NVQ-CALENDARIO]

must_haves:
  truths:
    - "Em /calendario, o usuário vê uma grade do mês (7 colunas) com os dias numerados"
    - "Cada dia que tem vencimento da Casa mostra um marcador por status (a vencer azul / vencido vermelho / pago verde) com número de itens"
    - "O dia de hoje aparece destacado na grade"
    - "Clicar num dia abre o detalhe daquele dia com a lista de contas e o botão Marcar pago por item"
    - "Marcar pago a partir do calendário atualiza a tela (o item vai para pago)"
    - "A grade é Casa-only, escopada pelo userId da sessão, e respeita o mês do MonthSelector (?month)"
  artifacts:
    - path: "src/app/(authed)/calendario/_lib/service.ts"
      provides: "getVencimentosDoMes(userId, month) — Casa SAIDA com dueDate na janela UTC do mês, ambos status"
      contains: "getVencimentosDoMes"
    - path: "src/app/(authed)/calendario/_lib/calendario.ts"
      provides: "montarGradeMes + agruparVencimentosPorDia (funções puras)"
      exports: ["montarGradeMes", "agruparVencimentosPorDia"]
    - path: "src/app/(authed)/calendario/_lib/calendario.test.ts"
      provides: "Testes vitest da grade e do agrupamento por dia"
      contains: "agruparVencimentosPorDia"
    - path: "src/app/(authed)/calendario/_components/CalendarioMes.tsx"
      provides: "Grade clicável com estado de dia selecionado + legenda"
      contains: "use client"
    - path: "src/app/(authed)/calendario/page.tsx"
      provides: "Server Component que carrega os vencimentos e renderiza a grade"
      contains: "getUser"
  key_links:
    - from: "src/app/(authed)/calendario/page.tsx"
      to: "src/app/(authed)/calendario/_lib/service.ts"
      via: "chama getVencimentosDoMes(userId, month) com userId da sessão"
      pattern: "getVencimentosDoMes"
    - from: "src/app/(authed)/calendario/_components/CalendarioMes.tsx"
      to: "src/app/(authed)/calendario/_lib/calendario.ts"
      via: "usa montarGradeMes e agruparVencimentosPorDia para montar a grade"
      pattern: "montarGradeMes|agruparVencimentosPorDia"
    - from: "src/app/(authed)/calendario/_components/DiaDetalhe.tsx"
      to: "src/app/(authed)/visao-geral/_components/MarcarPagoDialog.tsx"
      via: "reusa MarcarPagoDialog por item do dia"
      pattern: "MarcarPagoDialog"
    - from: "src/app/(authed)/visao-geral/_lib/actions.ts"
      to: "/calendario"
      via: "marcarPagoAction revalida /calendario"
      pattern: "revalidatePath\\('/calendario'\\)"
---

<objective>
Construir a tela /calendario (hoje placeholder "em breve") como uma GRADE mensal de vencimentos da Casa: cada dia marca as contas (SAIDA) que vencem naquele dia, diferenciadas por status; clicar num dia abre o detalhe com a lista e o botão "Marcar pago".

Purpose: Dar ao Thaylan a visão por data de quando as contas da Casa vencem no mês, e marcar pago direto do dia — reaproveitando a infra de /a-pagar e /visao-geral (nenhuma matemática de "posso gastar"/limites é tocada).
Output: service Casa-only (janela UTC), funções puras testadas (grade + agrupamento por dia), UI (grade clicável + detalhe do dia), page server component, spec.md atualizado (Tela 7), e revalidatePath('/calendario') na marcarPagoAction.
</objective>

<execution_context>
@$HOME/.claude/gsd-core/workflows/execute-plan.md
@$HOME/.claude/gsd-core/templates/summary.md
</execution_context>

<context>
@CLAUDE.md
@.claude/CLAUDE.md
@.planning/STATE.md

# Molde de query Casa SAIDA (janela de mês, escopo userId, shape da linha)
@src/app/(authed)/a-pagar/_lib/service.ts
# Função pura + estimatedCents nas "a definir" (somaFaltaPagar) — espelhar na soma do dia
@src/app/(authed)/a-pagar/_lib/a-pagar.ts
# Loader que orquestra leitor + matemática pura (padrão a replicar)
@src/app/(authed)/a-pagar/_lib/loader.ts
# Padrão de linha: StatusPill + valor/"a definir" + "vencido" via UTC vs hoje local + MarcarPagoDialog
@src/app/(authed)/a-pagar/_components/APagarLista.tsx
# REUSAR no detalhe do dia
@src/app/(authed)/visao-geral/_components/MarcarPagoDialog.tsx
@src/app/(authed)/visao-geral/_components/StatusPill.tsx
# Action a estender (adicionar revalidatePath('/calendario'))
@src/app/(authed)/visao-geral/_lib/actions.ts
# formatBRL / formatDate (lê @db.Date em UTC)
@src/lib/format.ts
# Page server component a imitar (auth getUser, ?month, MonthSelector preservando mês)
@src/app/(authed)/a-pagar/page.tsx
# Placeholder a SUBSTITUIR
@src/app/(authed)/calendario/page.tsx
</context>

<tasks>

<task type="auto">
  <name>Task 1: Leitor Prisma getVencimentosDoMes (Casa SAIDA, janela UTC, ambos status)</name>
  <files>src/app/(authed)/calendario/_lib/service.ts</files>
  <action>
Criar o leitor Prisma da tela Calendário (SEM 'use server'), espelhando o estilo de getFaltaPagarCasa (a-pagar/_lib/service.ts): valida month com o mesmo monthRegex `/^\d{4}-(0[1-9]|1[0-2])$/` (lança 'Formato de mês inválido' se não bater) e escopa SEMPRE por userId da sessão (sem IDOR) + empresaId null (Casa) + type 'SAIDA'.

Diferenças de escopo em relação a getFaltaPagarCasa:
- Trazer AMBOS os status (EM_ABERTO e PAGO) — NÃO filtrar por status.
- Filtrar pela coluna `dueDate` (não `date`), em JANELA UTC (regra do projeto "datas @db.Date em UTC"): `const [year, monthNum] = month.split('-').map(Number)`; `const start = new Date(Date.UTC(year, monthNum - 1, 1))`; `const end = new Date(Date.UTC(year, monthNum, 0, 23, 59, 59, 999))`; where `dueDate: { gte: start, lte: end, not: null }`. NÃO usar a janela local `new Date(year, ...)` aqui — isso é o que diferencia este leitor do molde; comente a razão (dueDate é @db.Date meia-noite UTC).

Exportar o tipo da linha retornada (ex.: `export interface VencimentoDia`) ou reusar `LinhaAPagar` de ../.../a-pagar/_lib/a-pagar — escolha reusar LinhaAPagar se o shape bater (id, descricao, dueDate, amountCents, estimatedCents, isVariableAmount, status). Mapear `select` igual ao molde (id, description→descricao, status, amountCents, estimatedCents, dueDate, fixedAccount.isVariableAmount ?? false). Como o where tem `not: null`, no retorno dueDate nunca é null (mas mantenha o tipo compatível).
  </action>
  <verify>
    <automated>npx tsc --noEmit -p tsconfig.json 2>&1 | grep -c "calendario/_lib/service" | grep -q '^0$' && echo OK</automated>
  </verify>
  <done>getVencimentosDoMes(userId, month) existe, valida month, usa janela UTC (Date.UTC) sobre dueDate com not:null, Casa SAIDA, ambos status, escopado por userId, e compila sem erro de tipo.</done>
</task>

<task type="auto" tdd="true">
  <name>Task 2: Funções puras montarGradeMes + agruparVencimentosPorDia (TDD vitest)</name>
  <files>src/app/(authed)/calendario/_lib/calendario.ts, src/app/(authed)/calendario/_lib/calendario.test.ts</files>
  <behavior>
    - montarGradeMes('2026-12'): dezembro de 2026 começa numa terça; com início de semana no DOMINGO, a primeira semana tem 2 placeholders antes do dia 1. A grade retorna N semanas (arrays de exatamente 7 células); cada célula = { dia: number|null, dentroDoMes: boolean }. Dias fora do mês = { dia: null, dentroDoMes: false }. Soma de células com dia !== null = número de dias do mês (31 para dezembro).
    - agruparVencimentosPorDia com 2 itens no dia 10 e 1 no dia 25 (dueDate via Date.UTC): retorna entradas para o dia 10 (itens.length === 2) e dia 25 (itens.length === 1); agrupamento por getUTCDate.
    - totalCents do dia espelha somaFaltaPagar: item "a definir" (isVariableAmount true) usa estimatedCents (null → 0); item normal usa amountCents. PAGO também entra no total do dia? Documentar a escolha — usar: total do dia soma TODOS os itens do dia (a vencer + vencido + pago) com a mesma regra de estimativa; se divergir, documentar no comentário. (O contador/flags abaixo é o que pinta o marcador.)
    - Flags por dia a partir de um `hoje` injetável (parâmetro Date — para o teste ser determinístico): temAVencer (algum EM_ABERTO com dueDate >= hoje-UTC), temVencido (algum EM_ABERTO com dueDate < hoje), temPago (algum PAGO). Classificação de "vencido" usa `hoje` em UTC (Date.UTC dos componentes locais do hoje passado), igual à convenção de hojeUtcMs em APagarLista.
  </behavior>
  <action>
Criar as funções puras (SEM Prisma) no estilo de a-pagar/_lib/a-pagar.ts (comentário de topo explicando a regra; dinheiro = Int centavos; datas @db.Date meia-noite UTC comparadas via getTime()).

`montarGradeMes(month: string)`: usar date-fns (`startOfMonth`, `getDay`, e o nº de dias via `new Date(year, monthNum, 0).getDate()` — mesmo padrão de weeks.ts; NÃO reusar weeks.ts, que é a grade de "semanas de 7 dias a partir do dia 1", semântica diferente). Alinhar por dia da semana com INÍCIO NO DOMINGO (getDay: domingo=0) — DOCUMENTAR essa escolha no comentário de topo. Retornar `semanas: { dia: number|null; dentroDoMes: boolean }[][]`, cada subarray com length 7. Preencher placeholders no começo (offset = getDay do dia 1) e no fim (até completar a última semana de 7). Validar month com o mesmo monthRegex; lançar em formato inválido.

`agruparVencimentosPorDia(vencimentos, hoje: Date)`: agrupar por `dueDate.getUTCDate()` (ignorar itens com dueDate null por segurança). Para cada dia retornar `{ itens, totalCents, temAVencer, temVencido, temPago }`. `totalCents` por item espelha somaFaltaPagar (isVariableAmount → estimatedCents ?? 0; senão amountCents) — importar e REUSAR a lógica de somaFaltaPagar se aplicável, ou replicar a mesma regra por item documentando "espelha somaFaltaPagar". Calcular `hojeUtcMs` a partir de `hoje` (Date.UTC(hoje.getFullYear(), hoje.getMonth(), hoje.getDate())). Retornar um objeto indexado por dia (ex.: `Record<number, DiaAgrupado>`) OU Map — escolher 1 e tipar a exportação.

Escrever calendario.test.ts PRIMEIRO (RED): testes de montarGradeMes (nº de semanas, length 7 por semana, nº de dias, offset do dia 1, placeholders dentroDoMes false), e de agruparVencimentosPorDia (múltiplos itens por dia, uso de estimatedCents nas "a definir", flags a vencer/vencido/pago com datas via Date.UTC e `hoje` injetado). Rodar e ver falhar, então implementar até verde.
  </action>
  <verify>
    <automated>npx vitest run src/app/\(authed\)/calendario/_lib/calendario.test.ts</automated>
  </verify>
  <done>montarGradeMes e agruparVencimentosPorDia exportadas e puras; testes vitest verdes cobrindo grade (semanas/alinhamento/dias fora), agrupamento por dia com múltiplos itens, estimatedCents nas "a definir", e classificação a vencer/vencido/pago com hoje injetável.</done>
</task>

<task type="auto">
  <name>Task 3: UI (grade + detalhe), page, loader, revalidate /calendario e spec.md</name>
  <files>src/app/(authed)/calendario/_lib/loader.ts, src/app/(authed)/calendario/_components/CalendarioMes.tsx, src/app/(authed)/calendario/_components/DiaDetalhe.tsx, src/app/(authed)/calendario/page.tsx, src/app/(authed)/visao-geral/_lib/actions.ts, spec.md</files>
  <action>
1) loader.ts (opcional porém recomendado, no estilo de a-pagar/_lib/loader.ts): `loadCalendarioData(userId, month)` chama getVencimentosDoMes e devolve a lista crua (`vencimentos`). Não duplicar regra; o agrupamento acontece no cliente (que tem o "hoje" do navegador) OU passe `hoje` no cliente. Decisão: o agrupamento por dia depende de "hoje local" (vencido) → fazer agruparVencimentosPorDia DENTRO do CalendarioMes (client), passando `new Date()`. Então o loader só entrega a lista + a grade pode ser montada no server ou client. Mais simples: page passa `vencimentos` e `month`; CalendarioMes monta a grade (montarGradeMes) e agrupa (agruparVencimentosPorDia, new Date()).

2) CalendarioMes.tsx ('use client'): recebe `vencimentos` e `month`. Chama montarGradeMes(month) e agruparVencimentosPorDia(vencimentos, new Date()). Mantém estado `diaSelecionado: number | null`. Renderiza a grade: cabeçalho com os nomes dos dias da semana (dom, seg, ... via date-fns/locale ptBR ou labels fixos pt-BR), grid de 7 colunas. Cada célula com dia !== null é um botão clicável com `min-h-[44px]` mostrando o número do dia; se há agrupamento para o dia, mostrar marcador(es) por status + contador de itens. Cores via tokens (NÃO hex novo): a vencer = `bg-casa`/`text-casa` (token --casa), vencido = `destructive`, pago = `positive`. Cor nunca é único canal: incluir o número de itens e uma legenda curta (ex.: pontos coloridos + "azul = a vencer · vermelho = vencido · verde = pago"). "Hoje" destacado (comparar dia/mês/ano do new Date() local com a célula, considerando que a grade é do `month` exibido) — ex.: `ring` ou `border` no token casa. Ao clicar num dia, setar diaSelecionado e renderizar DiaDetalhe. Mobile-first: grade acima, detalhe abaixo; em `lg:` detalhe ao lado (grid 2 colunas).

NÃO escrever a string literal da legenda dentro de nenhum trecho que um grep negativo da verificação procure; aqui não há grep negativo de literal.

3) DiaDetalhe.tsx ('use client'): recebe `itens: LinhaAPagar[]` (os do dia) e o número/Date do dia. Título "Vencimentos de dd/mm" (usar formatDate sobre a dueDate do item, ou montar dd/mm a partir do dia+month em UTC). Lista no padrão de APagarLista: por item → descrição + StatusPill (import de '@/app/(authed)/visao-geral/_components/StatusPill') + valor via formatBRL ou "a definir" (com `~ estimativa` quando estimatedCents > 0, como em APagarLista) + botão "Marcar pago" (`min-h-[44px]`) que abre MarcarPagoDialog (import de '@/app/(authed)/visao-geral/_components/MarcarPagoDialog') passando { id, descricao, isVariableAmount, estimatedCents }. MarcarPagoDialog JÁ exige o valor nas "a definir" → nunca marca "a definir" sem valor (não re-implementar essa trava). Se o dia não tem itens: mensagem simples pt-BR (ex.: "Nada vence neste dia.").

4) page.tsx (Server Component — SUBSTITUI o placeholder): imitar a-pagar/page.tsx. `searchParams: Promise<{ month?: string }>`; auth via `createSupabaseServerClient()` + `supabase.auth.getUser()` (getUser ANTES de qualquer leitura); `userId = user!.id`; `currentMonth = month ?? new Date().toISOString().slice(0, 7)`. Carregar `getVencimentosDoMes(userId, currentMonth)` (via loader ou direto). Título "Calendário" + MonthSelector (import '@/app/(authed)/lancamentos/_components/MonthSelector', passando currentMonth — ele preserva o mês nos links da própria página). Renderizar `<CalendarioMes vencimentos={...} month={currentMonth} />`. Casa-only.

5) visao-geral/_lib/actions.ts: na `marcarPagoAction`, adicionar `revalidatePath('/calendario')` junto dos outros revalidatePath (aditivo — mesma lição de /a-pagar e /limites), com comentário curto (quick 261209-nvq).

6) spec.md: atualizar APENAS a seção "### 7. Calendário de vencimentos" (aditivo, sem reescrever o resto). Refletir o implementado: Casa-only; grade mensal por data de vencimento das saídas; dias com marcador por status (a vencer / vencido / pago, cor + contador + legenda); clicar no dia abre o detalhe com a lista e o botão "Marcar pago" (reusa o mesmo diálogo). Manter os itens ainda não implementados (Empresa, alertas 3 dias/9h, WhatsApp) como "futuro" para não mentir o estado.
  </action>
  <verify>
    <automated>bash -c "npx prisma generate >/dev/null 2>&1; rm -rf .next; npx next build 2>&1 | tail -20 | grep -qiE 'Compiled successfully|Generating static|✓' && echo BUILD_OK"</automated>
  </verify>
  <done>/calendario renderiza a grade do mês (7 colunas) com marcadores por status + contador + legenda, "hoje" destacado, dias clicáveis ≥44px; clicar abre o detalhe com StatusPill/valor/"a definir" e MarcarPagoDialog por item; page é Server Component Casa-only com auth getUser + ?month/MonthSelector; marcarPagoAction revalida /calendario; spec.md Tela 7 atualizado (aditivo); `prisma generate && rm -rf .next && next build` (sem --turbopack) compila sem erro.</done>
</task>

</tasks>

<threat_model>
## Trust Boundaries

| Boundary | Description |
|----------|-------------|
| browser → Server Component / Server Action | `?month` da URL e o `id` passado ao MarcarPagoDialog cruzam aqui (input não confiável) |
| app → Supabase/Postgres | leitura dos vencimentos e marcação de pago |

## STRIDE Threat Register

| Threat ID | Category | Component | Disposition | Mitigation Plan |
|-----------|----------|-----------|-------------|-----------------|
| T-nvq-01 | Information Disclosure | getVencimentosDoMes | mitigate | userId SEMPRE da sessão (supabase.auth.getUser), NUNCA de input; where sempre com userId + empresaId null — mesmo padrão anti-IDOR de getFaltaPagarCasa |
| T-nvq-02 | Tampering | `?month` na URL | mitigate | validar month com monthRegex no service; formato inválido → lança/ignora (não injeta na query) |
| T-nvq-03 | Elevation of Privilege | marcarPagoAction (a partir do calendário) | accept | action já reusada (visao-geral): userId da sessão + ownership no markTransacaoPagaService; reuso não altera o escopo. Só adicionamos revalidatePath('/calendario') |
</threat_model>

<verification>
- `npx vitest run` → todos os testes verdes (incluindo calendario.test.ts).
- `npx prisma generate && rm -rf .next && npx next build` (NUNCA --turbopack) → build sem erro.
- Visual/manual: abrir /calendario; ver grade do mês com dias que têm vencimento marcados por cor+contador; hoje destacado; trocar mês no MonthSelector (URL ?month preservada); clicar num dia → detalhe com lista + Marcar pago; marcar pago → item vira "pago" e cor do dia atualiza.
- Sem migration; nenhum dado apagado.
</verification>

<success_criteria>
- /calendario deixa de ser placeholder e mostra a grade mensal de vencimentos da Casa.
- Marcadores por status (azul a vencer / vermelho vencido / verde pago) com contador + legenda; cor nunca é canal único.
- Filtro do mês em janela UTC sobre dueDate; agrupamento por getUTCDate; "hoje"/"vencido" pelo relógio local — sem misturar os fusos.
- Detalhe do dia reusa StatusPill + MarcarPagoDialog; não marca "a definir" sem valor.
- marcarPagoAction revalida /calendario; pt-BR; formatBRL/formatDate; ≥44px; tokens (sem hex novo).
- spec.md Tela 7 atualizado (aditivo); build sem --turbopack verde; vitest verde.
</success_criteria>

<output>
Create `.planning/quick/261209-nvq-calendario-de-vencimentos-grade-do-mes-c/261209-nvq-SUMMARY.md` when done
</output>
