---
phase: quick-261209-mjo
plan: 01
type: tdd
wave: 1
depends_on: []
files_modified:
  - src/app/(authed)/relatorio/_lib/comparativo.ts
  - src/app/(authed)/relatorio/_lib/comparativo.test.ts
  - src/app/(authed)/relatorio/_components/ComparativoMesAnteriorCard.tsx
  - src/app/(authed)/relatorio/page.tsx
autonomous: true
requirements:
  - QUICK-261209-mjo

must_haves:
  truths:
    - "No Relatório, o usuário vê um bloco 'Comparado a <mês anterior>' com Receita, Despesa e Saldo do mês selecionado e a variação vs o mês anterior"
    - "A variação é colorida por BOM/RUIM, não só pela direção: despesa menor = verde, despesa maior = vermelho; receita/saldo maior = verde, menor = vermelho"
    - "Cada variação tem seta (↑/↓) e texto além da cor (cor nunca é o único canal)"
    - "Quando o mês anterior não tem dados (tudo 0), o bloco mostra 'sem dados do mês anterior' em vez de % quebrado"
    - "O bloco lista as categorias com maior variação (top por |delta|) com nome + ↑/↓ R$ delta, com cor BOM/RUIM de despesa"
    - "Os dados do mês anterior são carregados em paralelo reusando getTotalEntradas/getTotalSpent/getCategorySpending (sem query de agregação nova, sem mudar schema)"
  artifacts:
    - path: "src/app/(authed)/relatorio/_lib/comparativo.ts"
      provides: "Função pura compararValores + helper de cor semântica corVariacao (bom/ruim/neutro por token)"
      exports: ["compararValores", "corVariacao"]
      min_lines: 40
    - path: "src/app/(authed)/relatorio/_lib/comparativo.test.ts"
      provides: "Testes vitest: subiu, caiu, igual, anterior=0 (sem %), atual=0; e corVariacao por tipo"
      contains: "describe"
    - path: "src/app/(authed)/relatorio/_components/ComparativoMesAnteriorCard.tsx"
      provides: "Card 'Comparado a <mês anterior>' com 3 linhas (Receita/Despesa/Saldo) + variação por categoria"
      contains: "ComparativoMesAnteriorCard"
    - path: "src/app/(authed)/relatorio/page.tsx"
      provides: "Loader que busca o mês anterior em paralelo e renderiza o card no grid"
      contains: "ComparativoMesAnteriorCard"
  key_links:
    - from: "src/app/(authed)/relatorio/page.tsx"
      to: "src/app/(authed)/visao-geral/_lib/service.ts"
      via: "getTotalEntradas/getTotalSpent/getCategorySpending chamadas com o MÊS ANTERIOR"
      pattern: "getTotalEntradas\\(userId, mesAnterior"
    - from: "src/app/(authed)/relatorio/page.tsx"
      to: "src/app/(authed)/relatorio/_lib/evolucao.ts"
      via: "montarMesesAte(currentMonth, 2)[0] para obter o mês anterior + rotuloMesAno"
      pattern: "montarMesesAte\\(currentMonth, 2\\)"
    - from: "src/app/(authed)/relatorio/_components/ComparativoMesAnteriorCard.tsx"
      to: "src/app/(authed)/relatorio/_lib/comparativo.ts"
      via: "compararValores + corVariacao para montar cada linha"
      pattern: "compararValores|corVariacao"
---

<objective>
Adicionar ao Relatório mensal (Casa) um bloco de COMPARAÇÃO "mês atual × mês anterior": Receita, Despesa e Saldo com a variação (R$ e %) colorida por BOM/RUIM, mais a variação por categoria (top por |delta|).

Purpose: dar ao usuário, em uma olhada, a resposta "melhorou ou piorou vs o mês passado?" — com cor que reflete o SIGNIFICADO (gastar menos é bom, mesmo que seja "caiu").
Output: uma função pura testada de comparação + helper de cor semântica, um card de UI novo, e o loader do Relatório buscando o mês anterior em paralelo reusando as funções de dados existentes.
</objective>

<execution_context>
@$HOME/.claude/gsd-core/workflows/execute-plan.md
@$HOME/.claude/gsd-core/templates/summary.md
</execution_context>

<context>
@.planning/STATE.md
@./CLAUDE.md
@./.claude/CLAUDE.md

# Tela atual + camadas que vamos reusar/estender
@src/app/(authed)/relatorio/page.tsx
@src/app/(authed)/relatorio/_lib/service.ts
@src/app/(authed)/relatorio/_lib/evolucao.ts
@src/app/(authed)/relatorio/_lib/evolucao.test.ts
@src/app/(authed)/visao-geral/_lib/service.ts
@src/app/(authed)/visao-geral/_components/MaioresGastosCard.tsx
@src/lib/format.ts
</context>

<tasks>

<task type="tdd" tdd="true">
  <name>Task 1: Função pura de comparação + helper de cor semântica (TDD)</name>
  <files>src/app/(authed)/relatorio/_lib/comparativo.ts, src/app/(authed)/relatorio/_lib/comparativo.test.ts</files>
  <behavior>
    compararValores(atualCents, anteriorCents) → { deltaCents, pct, direcao }
    - deltaCents = atualCents - anteriorCents (número inteiro de centavos)
    - direcao: 'subiu' se delta > 0, 'caiu' se delta < 0, 'igual' se delta === 0
    - pct: variação percentual = delta/anterior * 100, arredondada a 1 casa (number).
      Guarda contra divisão por zero: anterior === 0 → pct = null (o UI mostra "novo"/"sem dados", nunca Infinity/NaN).
    Cases a cobrir nos testes vitest:
    - subiu: compararValores(15000, 10000) → deltaCents 5000, pct 50, direcao 'subiu'
    - caiu:  compararValores(8000, 10000) → deltaCents -2000, pct -20, direcao 'caiu'
    - igual: compararValores(10000, 10000) → deltaCents 0, pct 0, direcao 'igual'
    - anterior=0 (sem %): compararValores(5000, 0) → deltaCents 5000, pct null, direcao 'subiu'
    - atual=0: compararValores(0, 10000) → deltaCents -10000, pct -100, direcao 'caiu'
    - ambos 0: compararValores(0, 0) → deltaCents 0, pct null, direcao 'igual'

    corVariacao(tipo, deltaCents) → 'bom' | 'ruim' | 'neutro'
    - A cor reflete BOM/RUIM, não a direção crua.
    - tipo 'despesa': delta < 0 (gastou menos) → 'bom'; delta > 0 (gastou mais) → 'ruim'; delta === 0 → 'neutro'
    - tipo 'receita': delta > 0 (recebeu mais) → 'bom'; delta < 0 → 'ruim'; 0 → 'neutro'
    - tipo 'saldo':   delta > 0 (saldo maior) → 'bom'; delta < 0 → 'ruim'; 0 → 'neutro'
    Cases a cobrir: despesa negativa→'bom', despesa positiva→'ruim', receita positiva→'bom', receita negativa→'ruim', saldo negativo→'ruim', delta 0 em cada tipo→'neutro'.
  </behavior>
  <action>
    RED primeiro: criar src/app/(authed)/relatorio/_lib/comparativo.test.ts no mesmo espírito de evolucao.test.ts (importar de vitest: describe/it/expect; importar de './comparativo'). Escrever os casos listados em <behavior> para compararValores e corVariacao. Rodar `npx vitest run src/app/\(authed\)/relatorio/_lib/comparativo.test.ts` e confirmar que FALHA (módulo ainda não existe).

    GREEN: criar src/app/(authed)/relatorio/_lib/comparativo.ts — TypeScript PURO, sem React, sem Prisma, sem 'use client' (espelha evolucao.ts). Exportar:
    - tipo Comparacao = { deltaCents: number; pct: number | null; direcao: 'subiu' | 'caiu' | 'igual' }
    - tipo TipoMetrica = 'receita' | 'despesa' | 'saldo'
    - function compararValores(atualCents: number, anteriorCents: number): Comparacao — implementar exatamente a semântica de <behavior>; pct arredondado a 1 casa com Math.round(x*10)/10; anterior 0 → pct null.
    - function corVariacao(tipo: TipoMetrica, deltaCents: number): 'bom' | 'ruim' | 'neutro' — mapa de significado de <behavior>.
    Não inventar formatação de moeda aqui (quem formata é o card via formatBRL). Rodar vitest e confirmar VERDE.
  </action>
  <verify>
    <automated>npx vitest run src/app/\(authed\)/relatorio/_lib/comparativo.test.ts</automated>
  </verify>
  <done>comparativo.test.ts cobre subiu/caiu/igual/anterior=0/atual=0/ambos-0 para compararValores e os casos bom/ruim/neutro por tipo em corVariacao; `npx vitest run` passa verde; comparativo.ts exporta compararValores + corVariacao sem depender de React/Prisma.</done>
</task>

<task type="auto" tdd="true">
  <name>Task 2: ComparativoMesAnteriorCard (3 linhas + variação por categoria)</name>
  <files>src/app/(authed)/relatorio/_components/ComparativoMesAnteriorCard.tsx</files>
  <behavior>
    - Renderiza um <section> no mesmo molde visual dos blocos do Relatório (rounded-card border border-border bg-card p-6), com título "Comparado a {rotuloMesAnteriorPorExtenso}".
    - 3 linhas (Receita, Despesa, Saldo): cada uma com o valor ATUAL (formatBRL, font-mono) e a variação ao lado: seta ↑ (delta>0) / ↓ (delta<0) / — (0), formatBRL(Math.abs(deltaCents)) e, quando pct != null, "· {pct de forma +/-}%". A cor da variação vem de corVariacao(tipo, delta) mapeada para token: 'bom' → var(--color-positive), 'ruim' → var(--color-destructive), 'neutro' → var(--color-text-secondary). Sempre acompanhar seta + texto (cor nunca é o único canal).
    - Estado "sem dados do mês anterior": quando entradasAnt + despesasAnt === 0 (mês anterior vazio), NÃO mostrar % nem setas enganosas — mostrar o texto "sem dados do mês anterior" (text-secondary) no lugar da variação das 3 linhas e omitir a seção de categorias.
    - Variação por categoria (compacta): receber as top categorias já calculadas e ordenadas por |delta| (do loader) e listar nome + seta + formatBRL(|delta|), cor por corVariacao('despesa', delta) (gasto subir = vermelho, cair = verde). Lista simples (nome + delta); CategoriaIcone é opcional e só se não complicar.
  </behavior>
  <action>
    Criar src/app/(authed)/relatorio/_components/ComparativoMesAnteriorCard.tsx. Pode ser Server Component (sem interatividade) — NÃO marque 'use client' a menos que precise; segue o padrão da section "Resumo do mês" do page.tsx (que é inline, server).

    Props (tudo vem pronto do loader — o card é só apresentação):
      - rotuloMesAnterior: string (ex.: "novembro de 2026" ou "nov/26" — o loader passa o rótulo já formatado via rotuloMesAno)
      - linhas: Array<{ tipo: 'receita' | 'despesa' | 'saldo'; rotulo: string; atualCents: number; comparacao: Comparacao }>
      - categorias: Array<{ categoryId: string; name: string; deltaCents: number }>  (já ordenada por |delta| desc, top N do loader)
      - mesAnteriorSemDados: boolean

    Importar compararValores/corVariacao NÃO é necessário aqui se o loader já passar Comparacao pronta; mas IMPORTAR o tipo Comparacao e o helper corVariacao de '../_lib/comparativo' para mapear 'bom'/'ruim'/'neutro' → token. Importar formatBRL de '@/lib/format'. Importar o tipo Comparacao e TipoMetrica de '../_lib/comparativo'.

    Mapa de cor por token (igual ao padrão do page.tsx que usa var(--color-positive)/var(--color-destructive) em style inline): 'bom' → var(--color-positive), 'ruim' → var(--color-destructive), 'neutro' → var(--color-text-secondary). Para a seta use '↑' / '↓' / '—'. Formate o delta com formatBRL(Math.abs(deltaCents)); o sinal fica na seta. Quando comparacao.pct for null, não escreva porcentagem.

    Estrutura visual: <section className="rounded-card border border-border bg-card p-6">, <h2 className="mb-4 text-base font-semibold text-text-primary">, depois um <dl>/lista das 3 linhas e, abaixo (se houver e !mesAnteriorSemDados), um bloco "Maiores variações por categoria" com <ul>. Tudo pt-BR. Rótulos das linhas: "Receita", "Despesa", "Saldo". Se alguma linha/categoria tiver toque (não precisa), min 44px — aqui é leitura, sem botões.
  </action>
  <verify>
    <automated>prisma generate && rm -rf .next && next build</automated>
  </verify>
  <done>O componente compila no build (sem --turbopack); usa formatBRL e tokens via var(--color-*) (sem hex novo); renderiza 3 linhas com seta+texto+cor semântica, trata o estado "sem dados do mês anterior", e lista as categorias de maior variação com cor de despesa. Nenhuma função de dados existente foi alterada.</done>
</task>

<task type="auto">
  <name>Task 3: Loader do Relatório busca o mês anterior em paralelo e renderiza o card</name>
  <files>src/app/(authed)/relatorio/page.tsx</files>
  <behavior>
    - Além do que já carrega para o mês atual, o Relatório calcula o mês anterior e busca EM PARALELO (dentro do mesmo Promise.all) os dados do mês anterior reusando getTotalEntradas/getTotalSpent/getCategorySpending — SEM nova função de agregação.
    - O mês anterior vem de montarMesesAte(currentMonth, 2)[0] (o [0] é o mês anterior; [1] é o atual).
    - Monta as 3 linhas (Receita/Despesa/Saldo) com compararValores(atual, anterior) e a variação por categoria: faz o full-join dos categorySpending atual × anterior por categoryId (categorias presentes só em um dos meses contam com 0 do outro), calcula deltaCents por categoria, ordena por |delta| desc e corta no top 4.
    - mesAnteriorSemDados = (entradasAnt === 0 && despesasAnt === 0).
    - Passa tudo pronto para <ComparativoMesAnteriorCard/>, inserido no grid lg:grid-cols-2 junto com os blocos existentes (ex.: logo após o Resumo).
  </behavior>
  <action>
    Editar src/app/(authed)/relatorio/page.tsx.

    1. Imports novos: import { montarMesesAte, rotuloMesAno } from './_lib/evolucao'; import { compararValores } from './_lib/comparativo'; import { ComparativoMesAnteriorCard } from './_components/ComparativoMesAnteriorCard'.

    2. Calcular o mês anterior a partir do currentMonth:
       const mesAnterior = montarMesesAte(currentMonth, 2)[0]
       (montarMesesAte já valida o formato e trata a virada de ano via date-fns — não hand-roll de ano/mês. Como são strings 'YYYY-MM', não há armadilha de fuso.)

    3. Estender o Promise.all existente para incluir as 3 chamadas do mês anterior (Casa-only, empresaId default null), por userId:
         getTotalEntradas(userId, mesAnterior),
         getTotalSpent(userId, mesAnterior),
         getCategorySpending(userId, mesAnterior),
       (Reusar as funções existentes com outro mês — NÃO criar nem alterar função de dados.)

    4. Derivar, em memória:
       - saldoAnteriorCents = entradasAntCents - despesasAntCents
       - comparacaoReceita = compararValores(entradasCents, entradasAntCents)
       - comparacaoDespesa = compararValores(despesasCents, despesasAntCents)
       - comparacaoSaldo   = compararValores(saldoCents, saldoAnteriorCents)
       - linhas = [{tipo:'receita',rotulo:'Receita',atualCents:entradasCents,comparacao:comparacaoReceita}, {tipo:'despesa',rotulo:'Despesa',atualCents:despesasCents,comparacao:comparacaoDespesa}, {tipo:'saldo',rotulo:'Saldo',atualCents:saldoCents,comparacao:comparacaoSaldo}]
       - categoriasVariacao: full-join de categorySpending (atual) e categorySpendingAnterior por categoryId → mapa categoryId → { name, atual, anterior }; deltaCents = atual - anterior; ordenar por Math.abs(deltaCents) desc; pegar top 4; shape { categoryId, name, deltaCents }. (Para o name, preferir o do mês atual; se a categoria só existir no mês anterior, usar o name do anterior.)
       - mesAnteriorSemDados = entradasAntCents === 0 && despesasAntCents === 0
       - rotuloAnterior = rotuloMesAno(mesAnterior)

    5. Renderizar <ComparativoMesAnteriorCard rotuloMesAnterior={rotuloAnterior} linhas={linhas} categorias={categoriasVariacao} mesAnteriorSemDados={mesAnteriorSemDados} /> dentro do grid lg:grid-cols-2, logo após a section "Resumo do mês".

    Não remover nem alterar os 4 blocos existentes. Manter Casa-only (não passar empresaId) e userId vindo da sessão (nunca do cliente).
  </action>
  <verify>
    <automated>prisma generate && rm -rf .next && next build && npx vitest run</automated>
  </verify>
  <done>O Relatório carrega mês atual E mês anterior no mesmo Promise.all reusando getTotalEntradas/getTotalSpent/getCategorySpending com mesAnterior = montarMesesAte(currentMonth, 2)[0]; o grid mostra o novo card com Receita/Despesa/Saldo + variação por categoria (top 4 por |delta|); build sem --turbopack passa e `npx vitest run` continua verde; nenhuma função de dados foi alterada e nenhum schema/migration foi tocado.</done>
</task>

</tasks>

<threat_model>
## Trust Boundaries

| Boundary | Description |
|----------|-------------|
| client → Server Component | `month` chega pela query string (searchParams) — entrada não confiável |
| Server Component → DB (Prisma) | leitura agregada escopada por userId |

## STRIDE Threat Register

| Threat ID | Category | Component | Disposition | Mitigation Plan |
|-----------|----------|-----------|-------------|-----------------|
| T-mjo-01 | Tampering | `month`/`mesAnterior` derivado da query string | mitigate | `montarMesesAte` valida o formato 'YYYY-MM' (monthRegex) e lança em mês inválido antes de virar janela de datas; as funções de dados revalidam o mês |
| T-mjo-02 | Information Disclosure (IDOR) | getTotalEntradas/getTotalSpent/getCategorySpending com mesAnterior | mitigate | userId vem SEMPRE da sessão (supabase.auth.getUser), nunca do cliente; as funções reusadas já filtram por userId no where — não foram alteradas |
| T-mjo-03 | Denial of Service | divisão por zero no cálculo de % | mitigate | compararValores retorna pct null quando anterior === 0 (sem Infinity/NaN); UI mostra "sem dados do mês anterior" |
| T-mjo-SC | Tampering | npm/pip/cargo installs | accept | nenhuma dependência nova é instalada (reuso de date-fns/recharts/formatBRL já no projeto) |
</threat_model>

<verification>
- `npx vitest run` passa verde (inclui comparativo.test.ts e os testes existentes).
- `prisma generate && rm -rf .next && next build` compila sem erros e SEM --turbopack.
- Casa-only: nenhuma chamada passa empresaId; userId sempre da sessão.
- Nenhuma função de dados existente (getTotalEntradas/getTotalSpent/getCategorySpending) foi modificada; sem migration/schema change.
- Cores só via tokens var(--color-positive/--color-destructive/--color-text-secondary) — sem hex novo. Textos em pt-BR; valores via formatBRL.
</verification>

<success_criteria>
- No Relatório, o bloco "Comparado a <mês anterior>" mostra Receita, Despesa e Saldo com variação (R$ e %) e cor por BOM/RUIM, cada uma com seta + texto.
- Mês anterior vazio → "sem dados do mês anterior" em vez de % quebrado.
- Lista das top 4 categorias por maior variação, com cor de despesa (subir = vermelho, cair = verde).
- Função pura compararValores + helper corVariacao testados em vitest (subiu/caiu/igual/anterior=0/atual=0 + cores por tipo).
- Dados do mês anterior buscados em paralelo reusando as funções existentes, sem query de agregação nova e sem mudar schema.
</success_criteria>

<output>
Create `.planning/quick/261209-mjo-relatorio-bloco-de-comparacao-mes-atual-/261209-mjo-SUMMARY.md` when done
</output>
