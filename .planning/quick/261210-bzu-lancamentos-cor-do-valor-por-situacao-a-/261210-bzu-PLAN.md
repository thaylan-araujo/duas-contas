---
phase: quick-261210-bzu
plan: 01
type: execute
wave: 1
depends_on: []
files_modified:
  - src/app/(authed)/lancamentos/_lib/lista-visual.ts
  - src/app/(authed)/lancamentos/_lib/lista-visual.test.ts
  - src/app/(authed)/lancamentos/_components/TransactionRow.tsx
  - src/app/(authed)/lancamentos/_components/TransactionList.tsx
autonomous: true
requirements:
  - QUICK-261210-bzu
must_haves:
  truths:
    - "Na lista de Lançamentos, o valor de um item EM_ABERTO (a pagar) aparece em vermelho (token destructive)"
    - "O valor de uma despesa paga (PAGO + SAIDA) aparece em cinza neutro (token text-secondary)"
    - "O valor de uma receita recebida (PAGO + ENTRADA) aparece em verde (token positive)"
    - "Os itens EM_ABERTO aparecem numa seção 'A pagar' no topo da lista, ordenados por vencimento (mais cedo primeiro, sem vencimento por último)"
    - "Os itens PAGO seguem abaixo, agrupados por dia como hoje"
    - "Sem nenhum item EM_ABERTO (ou escondido por filtro de status), a seção 'A pagar' não é renderizada (sem cabeçalho órfão)"
    - "A regra de cor e a seção A pagar valem nos dois layouts: mobile (cartão) e desktop (tabela)"
    - "Clique na linha (drawer), marcar pago, selo, tags, destaque de linha nova, totais do rodapé e modo seleção continuam funcionando"
  artifacts:
    - path: "src/app/(authed)/lancamentos/_lib/lista-visual.ts"
      provides: "corValorLancamento (classe de cor por situação) e separarAPagarDoResto (separa EM_ABERTO ordenado por vencimento dos PAGO agrupados por dia)"
      contains: "export function corValorLancamento"
    - path: "src/app/(authed)/lancamentos/_lib/lista-visual.test.ts"
      provides: "Testes vitest de corValorLancamento (3 casos + EM_ABERTO+ENTRADA) e separarAPagarDoResto"
      contains: "corValorLancamento"
    - path: "src/app/(authed)/lancamentos/_components/TransactionRow.tsx"
      provides: "Valor colorido por situação (via corValorLancamento) nos dois layouts; sem text-red-600 fixo"
      contains: "corValorLancamento"
    - path: "src/app/(authed)/lancamentos/_components/TransactionList.tsx"
      provides: "Seção 'A pagar' no topo + grupos por dia dos PAGO, nos dois layouts"
      contains: "separarAPagarDoResto"
  key_links:
    - from: "src/app/(authed)/lancamentos/_components/TransactionRow.tsx"
      to: "src/app/(authed)/lancamentos/_lib/lista-visual.ts"
      via: "importa corValorLancamento e aplica a classe no span do valor (mobile e desktop)"
      pattern: "corValorLancamento"
    - from: "src/app/(authed)/lancamentos/_components/TransactionList.tsx"
      to: "src/app/(authed)/lancamentos/_lib/lista-visual.ts"
      via: "importa separarAPagarDoResto; renderiza aPagar no topo e grupos abaixo"
      pattern: "separarAPagarDoResto"
    - from: "src/app/(authed)/lancamentos/_lib/lista-visual.ts"
      to: "src/app/(authed)/a-pagar/_lib/a-pagar.ts"
      via: "reusa a semântica de ordenarPorVencimento (dueDate asc, null por último, UTC via getTime)"
      pattern: "getTime"
---

<objective>
Na lista de Lançamentos: (1) colorir o valor pela SITUAÇÃO de pagamento (não mais pelo tipo) e (2) jogar os "a pagar" (EM_ABERTO) para o TOPO numa seção "A pagar" ordenada por vencimento, mantendo o restante (PAGO) agrupado por dia como hoje.

Purpose: Deixar claro o que falta pagar (vermelho, no topo) vs. o que já está resolvido, sem bagunçar a leitura entrada × saída.
Output: Duas funções puras testadas em `lista-visual.ts` + ajuste de apresentação em `TransactionRow.tsx` (cor) e `TransactionList.tsx` (seção A pagar). Nenhuma mudança de dados, query, schema ou cálculo.
</objective>

<execution_context>
@$HOME/.claude/gsd-core/workflows/execute-plan.md
@$HOME/.claude/gsd-core/templates/summary.md
</execution_context>

<context>
@.planning/STATE.md
@CLAUDE.md
@.claude/CLAUDE.md

@src/app/(authed)/lancamentos/_lib/lista-visual.ts
@src/app/(authed)/lancamentos/_lib/lista-visual.test.ts
@src/app/(authed)/lancamentos/_components/TransactionRow.tsx
@src/app/(authed)/lancamentos/_components/TransactionList.tsx
@src/app/(authed)/a-pagar/_lib/a-pagar.ts
</context>

<tasks>

<task type="auto" tdd="true">
  <name>Task 1: Funções puras corValorLancamento e separarAPagarDoResto (+ testes vitest)</name>
  <files>src/app/(authed)/lancamentos/_lib/lista-visual.ts, src/app/(authed)/lancamentos/_lib/lista-visual.test.ts</files>
  <behavior>
    corValorLancamento({ type, status }) devolve a classe de cor do valor:
    - status 'EM_ABERTO' → classe do token destructive, independente do type (inclui o caso EM_ABERTO + ENTRADA → ainda vermelho, pois é "a pagar/a receber pendente"). Pode incluir font-semibold para destaque.
    - status 'PAGO' + type 'SAIDA' → classe do token text-secondary (cinza neutro).
    - status 'PAGO' + type 'ENTRADA' → classe do token positive (verde).
    separarAPagarDoResto(lista) devolve { aPagar, grupos }:
    - aPagar = itens com status 'EM_ABERTO' ordenados por dueDate ascendente; itens sem dueDate (null/ausente) vão para o fim; comparação em UTC via getTime() (Infinity para ausência). Não muta a entrada.
    - grupos = os demais itens (status 'PAGO') passados por agruparPorData (reuso; mantém o agrupamento/ordenação por dia atual).
    Testes: 3 casos de cor + o caso EM_ABERTO+ENTRADA (→ vermelho); separarAPagarDoResto com mix de EM_ABERTO (com e sem dueDate) e PAGO conferindo ordem por vencimento, null por último, e que os PAGO entram nos grupos por dia.
  </behavior>
  <action>Em `lista-visual.ts` adicionar duas funções PURAS, seguindo o estilo do arquivo (classes de cor ESTÁTICAS e completas, nunca interpoladas, por causa do JIT do Tailwind v4). (1) `corValorLancamento(t: Pick<LinhaLista, 'type' | 'status'>): string` — retorna a classe utilitária mapeada a token: EM_ABERTO → 'text-destructive font-semibold'; PAGO+SAIDA → 'text-text-secondary'; PAGO+ENTRADA → 'text-positive'. NÃO usar hex nem text-red-600; usar as classes de token confirmadas no projeto (text-destructive, text-positive, text-text-secondary, todas em globals.css e já usadas em a-pagar). (2) `separarAPagarDoResto<T extends Pick<LinhaLista,'status'> & { date: Date; dueDate?: Date | null }>(lista: readonly T[]): { aPagar: T[]; grupos: GrupoDia<T>[] }` — separa os EM_ABERTO, ordena-os por vencimento replicando a semântica de ordenarPorVencimento (a-pagar.ts): `const t = x.dueDate ? x.dueDate.getTime() : Infinity`, sort asc; os PAGO vão por `agruparPorData` (reuso da função já existente no mesmo arquivo). Não mutar a entrada (usar spread antes de sort / filter). Em `lista-visual.test.ts` adicionar os testes descritos em behavior, no mesmo padrão do arquivo (describe/it/expect, helper `linha`, dueDate como new Date(ano, mes, dia)). Atualizar o import do topo do teste para incluir as duas novas funções.</action>
  <verify>
    <automated>npx vitest run src/app/\(authed\)/lancamentos/_lib/lista-visual.test.ts</automated>
  </verify>
  <done>Testes de corValorLancamento (EM_ABERTO, PAGO+SAIDA, PAGO+ENTRADA, EM_ABERTO+ENTRADA) e de separarAPagarDoResto (ordem por vencimento, null por último, PAGO agrupado por dia) passam. As funções não mutam a entrada. Nenhum hex/text-red-600 nas classes retornadas.</done>
</task>

<task type="auto">
  <name>Task 2: TransactionRow — cor do valor por situação (via corValorLancamento) nos dois layouts</name>
  <files>src/app/(authed)/lancamentos/_components/TransactionRow.tsx</files>
  <action>Trocar a cor do valor, que hoje é por TIPO, pela cor por SITUAÇÃO. Importar `corValorLancamento` de `../_lib/lista-visual`. Nos DOIS spans do valor — layout mobile (hoje `cn('font-mono text-sm font-medium', isEntrada ? 'text-positive' : 'text-red-600')`) e layout desktop (mesma expressão dentro do `<td>` do valor) — substituir a expressão ternária `isEntrada ? 'text-positive' : 'text-red-600'` por `corValorLancamento({ type: transaction.type, status: transaction.status })`. Remover o `text-red-600` fixo (era o único uso). Manter font-mono text-sm e o resto do span inalterado. A variável `isEntrada` pode permanecer se usada em outro lugar; se ficar sem uso após a troca, removê-la para não quebrar o lint (conferir que nenhum outro ponto do arquivo usa `isEntrada`). Não tocar em selo, vencimento, tags, StatusDiscreto, drawer, destaqueClasse nem no modo seleção.</action>
  <verify>
    <automated>! grep -q "text-red-600" src/app/\(authed\)/lancamentos/_components/TransactionRow.tsx && grep -q "corValorLancamento" src/app/\(authed\)/lancamentos/_components/TransactionRow.tsx && echo OK</automated>
  </verify>
  <done>Nos dois layouts o valor usa corValorLancamento({type,status}); não há mais text-red-600 no arquivo; build e testes continuam verdes (conferidos na Task 3). Clique na linha, selo, tags e StatusDiscreto intactos.</done>
</task>

<task type="auto">
  <name>Task 3: TransactionList — seção "A pagar" no topo + grupos PAGO abaixo (mobile e desktop) e build/testes verdes</name>
  <files>src/app/(authed)/lancamentos/_components/TransactionList.tsx</files>
  <action>Importar `separarAPagarDoResto` de `../_lib/lista-visual` (ao lado dos imports já existentes agruparPorData/calcularTotais/ehHoje/filtrarLancamentos). Substituir `const grupos = agruparPorData(filtradas)` por `const { aPagar, grupos } = separarAPagarDoResto(filtradas)` — assim `grupos` passa a conter SÓ os PAGO (os EM_ABERTO saem para aPagar). calcularTotais continua recebendo `filtradas` (não muda — totais do rodapé inalterados). No ramo MOBILE (dentro do cartão, acima do `grupos.map`) e no ramo DESKTOP (dentro da `<table>`, acima do `grupos.map`), renderizar PRIMEIRO, SOMENTE se `aPagar.length > 0`, uma seção "A pagar": um subcabeçalho próprio com o rótulo "A pagar" (mesmo estilo visual do SubcabecalhoDia / do subcabeçalho de dia desktop — no desktop use um `<tbody>` com uma `<tr>` de subcabeçalho `colSpan={4}`), seguido das linhas de `aPagar` renderizadas com TransactionRow exatamente como os grupos (mesmas props: categories, tags, empresaIdContexto, destacar={t.id===novoId}, modoSelecao, selecionado, onToggleSelecao). DEPOIS, manter o `grupos.map` dos PAGO como está hoje. Se `aPagar.length === 0`, NÃO renderizar o subcabeçalho "A pagar" (sem cabeçalho órfão) — isso cobre o filtro status=PAGO. Com status=EM_ABERTO, `grupos` fica vazio e só a seção A pagar aparece, o que é o comportamento desejado. `semResultadoFiltro` (filtradas.length===0) continua tendo prioridade e mostrando o estado vazio. Não alterar o rodapé de totais, o modo seleção, a BatchActionBar, os sheets nem o cabecalhoCartao. pt-BR em todo texto novo. Após editar, rodar o build e os testes.</action>
  <verify>
    <automated>npx prisma generate && rm -rf .next && npx next build && npx vitest run</automated>
  </verify>
  <done>Build (sem --turbopack) e vitest verdes. Na lista com EM_ABERTO presentes, aparece a seção "A pagar" no topo (ordenada por vencimento) e os PAGO abaixo agrupados por dia, nos dois layouts. Sem EM_ABERTO (ou filtro status=PAGO), nenhuma seção "A pagar" é renderizada. Com status=EM_ABERTO, só a seção A pagar aparece. Rodapé de totais e modo seleção inalterados.</done>
</task>

</tasks>

<verification>
- `npx vitest run` — todos os testes verdes, incluindo os novos de corValorLancamento e separarAPagarDoResto.
- `npx prisma generate && rm -rf .next && npx next build` — build de produção sem erros (NUNCA --turbopack).
- Inspeção visual (manual, pós-build): abrir /lancamentos num mês com itens a pagar e pagos — conferir seção "A pagar" no topo ordenada por vencimento, cores (vermelho a pagar / cinza despesa paga / verde receita recebida) nos dois layouts, e que filtros de status (PAGO / EM_ABERTO / TODOS) escondem/mostram a seção corretamente.
- `grep -rn "text-red-600" src/app/(authed)/lancamentos/` não retorna nada (cor fixa trocada por token).
</verification>

<success_criteria>
- Valor colorido por situação (EM_ABERTO=vermelho, PAGO+SAIDA=cinza, PAGO+ENTRADA=verde) nos layouts mobile e desktop, via função pura testada e tokens (dark-mode safe).
- Seção "A pagar" no topo (ordenada por vencimento, null por último) e PAGO agrupados por dia abaixo, nos dois layouts; sem cabeçalho órfão quando não há a pagar; respeita o filtro de status.
- Nenhuma mudança de dados/query/schema/cálculo; totais do rodapé, drawer, marcar pago, selo, tags, destaque de linha nova e modo seleção continuam funcionando.
- Build e vitest verdes.
</success_criteria>

<output>
Create `.planning/quick/261210-bzu-lancamentos-cor-do-valor-por-situacao-a-/261210-bzu-SUMMARY.md` when done
</output>
