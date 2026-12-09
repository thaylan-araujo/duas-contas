---
phase: quick-261209-sre
plan: 01
type: execute
wave: 1
depends_on: []
files_modified:
  - src/app/(authed)/calendario/_components/CalendarioMes.tsx
autonomous: false
requirements: [QUICK-261209-sre]

must_haves:
  truths:
    - "No desktop, sem dia selecionado, o calendário ocupa a largura inteira do conteúdo (sem buraco à direita)."
    - "Ao selecionar um dia no desktop, aparece a coluna do detalhe (DiaDetalhe) ao lado e o calendário divide o espaço."
    - "As células dos dias ficam mais altas no sm/lg, com número do dia no topo e marcadores/contador abaixo."
    - "Células vazias (dia null) têm a MESMA altura das preenchidas em cada breakpoint — grade uniforme."
    - "No mobile cada dia continua com toque >=44px."
    - "Legenda, cores por token (casa/destructive/positive), contador, destaque de 'hoje', clique abrindo o detalhe e aria-pressed continuam funcionando."
  artifacts:
    - path: "src/app/(authed)/calendario/_components/CalendarioMes.tsx"
      provides: "Grade mensal com grid condicional ao estado e células mais altas no desktop"
      contains: "diaSelecionado !== null"
  key_links:
    - from: "src/app/(authed)/calendario/_components/CalendarioMes.tsx"
      to: "src/lib/utils.ts"
      via: "import { cn } para montar className condicional do grid"
      pattern: "import \\{ cn \\} from '@/lib/utils'"
---

<objective>
Melhorar o layout do Calendário no desktop para preencher a tela: (1) o calendário ocupa a largura inteira quando nenhum dia está selecionado — a segunda coluna só existe quando há dia selecionado; (2) as células dos dias ficam mais altas no sm/lg para parecer um calendário de verdade e preencher verticalmente.

Purpose: Hoje o grid externo reserva SEMPRE uma coluna de ~24rem para o detalhe (`lg:grid-cols-[minmax(0,1fr)_minmax(0,24rem)]`), deixando um buraco à direita até o usuário clicar num dia; e as células baixas (`min-h-[44px]`) deixam a grade curta, sobrando espaço embaixo.

Output: `CalendarioMes.tsx` com grid condicional ao `diaSelecionado` e células mais altas no desktop, sem alterar lógica, dados, _lib, service/loader ou testes.
</objective>

<execution_context>
@$HOME/.claude/gsd-core/workflows/execute-plan.md
@$HOME/.claude/gsd-core/templates/summary.md
</execution_context>

<context>
@.planning/PROJECT.md
@.planning/ROADMAP.md
@.planning/STATE.md

@src/app/(authed)/calendario/_components/CalendarioMes.tsx
@src/app/(authed)/calendario/_components/DiaDetalhe.tsx
@src/app/(authed)/calendario/page.tsx
@src/lib/utils.ts
</context>

<tasks>

<task type="auto">
  <name>Task 1: Grid condicional ao estado + células mais altas no desktop</name>
  <files>src/app/(authed)/calendario/_components/CalendarioMes.tsx</files>
  <action>
    Alterar APENAS apresentação (Tailwind/markup) em CalendarioMes.tsx. Não tocar em lógica, estado, _lib (montarGradeMes/agruparVencimentosPorDia), loader ou service.

    1. LARGURA TOTAL SEM SELEÇÃO — grid externo condicional ao `diaSelecionado`:
       - Importar `cn` de `@/lib/utils` (padrão já usado no projeto, ex.: FilterBar/SegmentedControl).
       - A `<div>` wrapper que hoje tem a className fixa `grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,24rem)]` passa a montar a className com `cn(...)`:
         - base sempre presente: `grid gap-6`.
         - só quando `diaSelecionado !== null`: aplicar `lg:grid-cols-[minmax(0,1fr)_minmax(0,24rem)]`.
       - Quando `diaSelecionado === null` NÃO renderizar nenhuma coluna/placeholder do detalhe — já é o comportamento atual (o `DiaDetalhe` fica atrás de `{diaSelecionado !== null && (...)}`). Resultado: sem seleção, o grid tem 1 coluna e a `<section>` do calendário ocupa a largura inteira do conteúdo.

    2. CÉLULAS MAIORES NO DESKTOP:
       - Botão do dia (célula preenchida): manter `min-h-[44px]` no mobile e subir nos breakpoints — adicionar `sm:min-h-[88px] lg:min-h-[104px]`.
       - Layout vertical do conteúdo da célula: número do dia no topo e marcadores/contador embaixo. Trocar `justify-start` por `justify-between` no botão e `items-center` por `items-start` para alinhar o número à esquerda-topo (mantendo legível). O bloco do número continua no topo; o bloco de marcadores+contador fica embaixo. Manter os marcadores (`temVencido`→bg-destructive, `temAVencer`→bg-casa, `temPago`→bg-positive) e o contador "N conta(s)".
       - Célula vazia (dia === null): aplicar a MESMA escala de altura do botão para a grade não ficar irregular — `min-h-[44px] sm:min-h-[88px] lg:min-h-[104px]`.
       - Toque: as células clicáveis continuam com `min-h-[44px]` no mobile (requisito >=44px mantido).

    3. PRESERVAR tudo que já existe: legenda (pontos + texto), cores SOMENTE por token (casa/positive/destructive — nenhum hex novo), contador por dia, destaque de "hoje" (border-2 border-casa + font-semibold text-casa), `onClick={() => setDiaSelecionado(dia)}`, `aria-pressed={selecionado}`, anel de seleção `ring-2 ring-casa`, `rounded-control`/`rounded-card`. Dark-mode safe (os tokens já cobrem). pt-BR intacto.

    4. Atualizar o comentário de cabeçalho do arquivo mencionando que, sem seleção, o calendário ocupa a largura total e as células crescem no desktop (sem citar literais de classe que caiam em grep negativo).
  </action>
  <verify>
    <automated>test -f src/lib/utils.ts && grep -q "import { cn } from '@/lib/utils'" "src/app/(authed)/calendario/_components/CalendarioMes.tsx" && grep -q "diaSelecionado !== null" "src/app/(authed)/calendario/_components/CalendarioMes.tsx" && grep -q "lg:min-h-\[104px\]" "src/app/(authed)/calendario/_components/CalendarioMes.tsx" && npx vitest run && (prisma generate && rm -rf .next && next build)</automated>
  </verify>
  <done>
    - Sem dia selecionado no desktop (lg), a grade do calendário ocupa a largura inteira do conteúdo e não há coluna vazia à direita.
    - Ao clicar num dia no desktop, a coluna do detalhe (DiaDetalhe ~24rem) aparece ao lado e o calendário divide o espaço (comportamento de hoje).
    - Células dos dias mais altas no sm/lg; número do dia no topo, marcadores + contador embaixo; células vazias acompanham a mesma altura.
    - Mobile: toque >=44px mantido.
    - Legenda, cores por token, contador, "hoje", clique abrindo detalhe e aria-pressed continuam funcionando.
    - `npx vitest run` verde e `prisma generate && rm -rf .next && next build` conclui sem erro (sem --turbopack).
  </done>
</task>

</tasks>

<verification>
- Nenhuma mudança em `_lib/calendario.ts`, `_lib/loader.ts`, `DiaDetalhe.tsx`, service ou testes.
- `git diff --stat` mostra apenas `CalendarioMes.tsx` modificado.
- Build de produção (sem `--turbopack`) e `npx vitest run` passam.
- Inspeção visual no desktop: sem buraco à direita quando nada está selecionado; grade mais alta preenchendo a vertical.
</verification>

<success_criteria>
- Calendário ocupa a largura total do conteúdo no desktop quando nenhum dia está selecionado; coluna do detalhe só aparece ao selecionar.
- Células dos dias mais altas no sm/lg, grade uniforme (vazias com mesma altura), toque >=44px no mobile.
- Toda a funcionalidade/estética existente preservada (legenda, tokens, contador, "hoje", clique, acessibilidade).
- Testes verdes e build limpo.
</success_criteria>

<checkpoint type="checkpoint:human-verify" gate="blocking">
  <what-built>Grid do Calendário condicional ao dia selecionado (largura total sem seleção) e células dos dias mais altas no desktop, só CSS/markup em CalendarioMes.tsx.</what-built>
  <how-to-verify>
    1. Rodar `npm run dev` (ou `next dev`) e abrir /calendario no desktop (janela larga).
    2. Sem clicar em nenhum dia: o calendário deve ocupar a largura inteira da área de conteúdo — sem espaço vazio reservado à direita.
    3. As células dos dias devem estar visivelmente mais altas, com o número no topo e os marcadores/contador embaixo; a grade preenche melhor a vertical.
    4. Clicar num dia com contas: a coluna do detalhe (DiaDetalhe) deve aparecer à direita e o calendário dividir o espaço, como antes. "Marcar pago" continua funcionando.
    5. Reduzir para largura de celular: cada dia continua tocável (>=44px) e o detalhe aparece abaixo.
    6. Conferir cores (a vencer=casa, vencido=destructive, pago=positive), legenda, contador e o destaque de "hoje".
  </how-to-verify>
  <resume-signal>Digite "aprovado" ou descreva o que ficou errado.</resume-signal>
</checkpoint>

<output>
Create `.planning/quick/261209-sre-calendario-preencher-a-tela-largura-tota/261209-sre-SUMMARY.md` when done
</output>
