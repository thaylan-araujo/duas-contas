---
quick_id: 261207-klo
type: execute
wave: 1
depends_on: []
autonomous: true
files_modified:
  - src/app/(authed)/layout.tsx
  - src/app/(authed)/_components/Sidebar.tsx
  - src/app/(authed)/_components/BottomNav.tsx
  - src/store/conta.ts
must_haves:
  truths:
    - "O cabeçalho não exibe mais o seletor Casa/Empresa; o app aparenta ser só da Casa."
    - "O menu lateral (desktop) mostra só Visão geral, Lançamentos, Metas, Calendário e Relatório mensal — sem Canais, Consolidado ou Dívidas."
    - "O menu inferior (mobile/PWA) mostra só itens da Casa/compartilhados — sem Canais, Consolidado ou Dívidas."
    - "Sessões antigas com contexto EMPRESA salvo no localStorage voltam para Casa sozinhas, sem o usuário precisar trocar."
    - "Toda página resolve o contexto como Casa (empresaId nulo); nenhuma filtra por uma empresa-fantasma."
    - "A Casa continua funcionando igual (Visão geral, Lançamentos com a cara das Fases 15/16, Metas), em pt-BR e com toques ≥44px."
  artifacts:
    - path: "src/app/(authed)/layout.tsx"
      provides: "Shell sem ContaSelector e sem carregar getEmpresas; header-cartão preservado (Fase 15)."
    - path: "src/app/(authed)/_components/Sidebar.tsx"
      provides: "Navegação lateral só com itens da Casa/compartilhados."
    - path: "src/app/(authed)/_components/BottomNav.tsx"
      provides: "Navegação inferior só com itens da Casa/compartilhados."
    - path: "src/store/conta.ts"
      provides: "Store que força contaAtiva = CASA na hidratação (migração v1→v2) e nunca mais aponta para EMPRESA."
  key_links:
    - from: "src/store/conta.ts"
      to: "src/app/(authed)/visao-geral/page.tsx, src/app/(authed)/lancamentos/page.tsx"
      via: "contaAtiva sempre CASA → empresaIdDoContexto resolve null → páginas filtram empresaId IS NULL"
      pattern: "empresaIdDoContexto"
---

<objective>
Esconder a Empresa da INTERFACE do Duas Contas, transformando-o numa ferramenta só de controle pessoal (só a Casa), de forma totalmente reversível e sem nada destrutivo.

Mudança SÓ de interface: o seletor global Casa/Empresa some do cabeçalho; os itens de empresa (Canais, Consolidado, Dívidas) somem dos dois menus (lateral e inferior); e o store de contexto passa a forçar sempre a Casa, inclusive resetando um valor EMPRESA que tenha ficado salvo em sessão antiga do navegador. As rotas e o código de empresa (/canais, /consolidado, /dividas, /empresas e seus _lib) continuam no repositório, só ficam inacessíveis pelo menu.

Purpose: O usuário quer usar o app apenas para o controle da Casa agora (prioridade de go-live dez/2026). Esconder — e não remover — mantém tudo reversível e preserva o trabalho de empresa já feito.

Output: layout.tsx, Sidebar.tsx, BottomNav.tsx e store/conta.ts ajustados; `npm run build` e `npx vitest run` verdes.

NÃO tocar: schema, migração, Prisma, banco ou dados. Nada de /canais, /consolidado, /dividas, /empresas ou seus _lib é removido.
</objective>

<context>
@.planning/STATE.md
@./CLAUDE.md
@./.claude/CLAUDE.md
@src/app/(authed)/layout.tsx
@src/app/(authed)/_components/Sidebar.tsx
@src/app/(authed)/_components/BottomNav.tsx
@src/store/conta.ts
@src/store/conta.test.ts

Notas de contexto (já investigadas):
- `empresaIdDoContexto(contaAtiva)` já retorna `null` quando `contaAtiva.tipo === 'CASA'`. Logo, forçar o contexto para CASA no store é o suficiente para TODAS as páginas (visao-geral, lancamentos, canais) resolverem `empresaId = null` — não é preciso alterar nenhuma página.
- O store persiste em `localStorage` com `name: 'duas-contas-store'` e `version: 1`. A forma nova (v1) de `contaAtiva` pode ser `{ tipo: 'EMPRESA', empresaId }`. Para garantir que nenhum navegador fique preso num contexto EMPRESA antigo, subimos para `version: 2` e, na migração v1→v2, reescrevemos qualquer `contaAtiva` EMPRESA para `{ tipo: 'CASA' }`.
- `src/store/conta.test.ts` já tem um caso que chama `migrateContaStore(atual, 1)` com `{ tipo: 'EMPRESA', empresaId: 'xyz' }` e espera que permaneça intacto. Esse caso continua válido (v1 passa intacto); a NOVA regra vale só para `version === 1` ao migrar PARA v2 — tratada por um ramo separado. Não altere nem remova os testes existentes; apenas acrescente cobertura para o novo ramo v1→v2.
- `MonthSelector.tsx` só usa `setMesSelecionado` do store — não é afetado.
- O BottomNav (mobile/PWA) hoje expõe empresa: "Canais e caixa" nos itens primários e "Consolidado"/"Dívidas" no sheet "Mais". Como o Duas Contas é um PWA cujo uso principal é mobile, esconder a empresa da interface EXIGE também limpar o BottomNav — caso contrário a empresa continuaria acessível no celular.
</context>

<tasks>

<task type="auto">
  <name>Task 1: Remover o seletor de conta do cabeçalho (layout.tsx)</name>
  <files>src/app/(authed)/layout.tsx</files>
  <action>
No shell dos autenticados, remover o seletor global Casa/Empresa e parar de carregar empresas, mantendo o cabeçalho-cartão flutuante introduzido na Fase 15.

Remover o import de `ContaSelector` (de `./_components/ContaSelector`) e o import de `getEmpresas` (de `./empresas/_lib/loader`). NÃO apagar o arquivo ContaSelector.tsx nem o loader — apenas deixar de importá-los aqui.

Remover as linhas que carregam e mapeiam empresas (a chamada a `getEmpresas(user.id)` e a construção de `empresasSelector`). A chamada a `supabase.auth.getUser()` pode permanecer se nada mais a usa — se `user` ficar sem uso após a remoção, retire a desestruturação para não deixar variável órfã (evite warning de lint/TS). Checar se `createSupabaseServerClient` ainda é necessário: se, após remover o carregamento de empresas, nada mais usa o client, remova também o import e a criação do client; caso o `getUser` permaneça por outra razão, mantenha-os. Objetivo: zero imports/variáveis sem uso.

No JSX, dentro do `<header>`, remover o `<ContaSelector ... />`. Preservar o `<header>` com as MESMAS classes atuais (cartão flutuante: `rounded-card bg-card m-3 px-4 py-3 ...` e `min-h-[44px]`) para não quebrar o layout flutuante. À sua discrição (constraint permite): deixar o header exibindo o nome do app "Duas Contas" (ex.: um `<span>` com `text-base font-semibold text-text-primary`) OU deixá-lo sem conteúdo. Preferir exibir "Duas Contas" para o cartão não ficar visualmente vazio. Todo texto em pt-BR. Não introduzir altura de toque < 44px.

Não alterar `<Sidebar />`, `<BottomNav />` nem o container `<main>`/`<div>` de conteúdo.
  </action>
  <verify>
    <automated>test -z "$(grep -n 'ContaSelector\|getEmpresas\|empresasSelector' 'src/app/(authed)/layout.tsx')" && echo OK-no-selector-no-empresas</automated>
  </verify>
  <done>layout.tsx não importa nem renderiza ContaSelector e não chama getEmpresas; o header-cartão (classes da Fase 15) segue presente, em pt-BR, sem variáveis/imports órfãos; `npm run build` compila.</done>
</task>

<task type="auto">
  <name>Task 2: Tirar os itens de empresa dos dois menus (Sidebar e BottomNav)</name>
  <files>src/app/(authed)/_components/Sidebar.tsx, src/app/(authed)/_components/BottomNav.tsx</files>
  <action>
Objetivo: nenhum dos menus exibe mais Canais, Consolidado ou Dívidas, e o agrupamento deixa de depender de troca de contexto (não há mais contexto de empresa). Casa e itens compartilhados continuam idênticos.

Sidebar.tsx:
- Em `navItems`, remover as três entradas de empresa: "Canais e caixa" (/canais), "Consolidado" (/consolidado) e "Dívidas" (/dividas). Devem sobrar: Visão geral, Lançamentos, Metas, Calendário, Relatório mensal.
- Como não há mais contexto de empresa, simplificar a lógica dependente de contexto: remover o uso de `empresaIdDoContexto`/`contaAtiva` para decidir visibilidade e para montar `hrefWith` (os links da Casa nunca carregam `?empresaId`). Retirar os imports `useContaStore` e `empresaIdDoContexto` se ficarem sem uso. Pode-se também remover a função `showInContext` (ou simplificá-la para sempre verdadeiro) e o filtro por contexto, já que só restam itens 'shared' e o item 'casa' (Metas) — que agora aparece sempre.
- `isEmpresaRoute` e o ramo de estilo `bg-empresa-light text-empresa` ficam sem uso depois de remover os itens de empresa: remova-os para não deixar código morto / imports de ícones não usados (`TrendingUp`, `Layers`, `CreditCard`). Mantenha os ícones ainda usados (LayoutDashboard, ArrowLeftRight, Target, Calendar, FileText).
- Preservar o cabeçalho "Duas Contas" do topo da sidebar, o grupo "Geral" (Calendário, Relatório mensal) e as classes de layout/estilo atuais (inclusive `min-h-[44px]`). O grupo "Casa" pode continuar existindo como rótulo para Metas, ou Metas pode ir para os itens não agrupados — à discrição, desde que Metas apareça.

BottomNav.tsx (mobile/PWA — mesma regra):
- Em `primaryItems`, remover "Canais e caixa" (/canais). Sobram: Visão geral, Lançamentos, Metas.
- Em `sheetItems`, remover "Consolidado" (/consolidado) e "Dívidas" (/dividas). Sobram: Calendário, Relatório mensal.
- Simplificar a lógica de contexto igual à Sidebar: remover `useContaStore`/`empresaIdDoContexto`/`contaAtiva`, o `hrefWith` com `?empresaId`, e `showInContext`/`isEmpresaRoute`/o ramo de cor `text-empresa`/`bg-empresa-light` que ficam sem uso. Remover os ícones não usados (`Briefcase`, `Layers`, `CreditCard`). Manter LayoutGrid, PlusCircle, Target, Menu, Calendar, FileText.
- Preservar a estrutura visual do bottom nav, o botão "Mais"/Sheet (agora só com Calendário e Relatório), `env(safe-area-inset-bottom)`, todos os toques `min-h-[44px] min-w-[44px]` e textos pt-BR.

Em ambos: NÃO remover as rotas/páginas/_lib de empresa — só os itens de menu. NÃO introduzir alvos de toque < 44px.
  </action>
  <verify>
    <automated>test -z "$(grep -nE '/canais|/consolidado|/dividas|Canais|Consolidado|Dívidas' 'src/app/(authed)/_components/Sidebar.tsx' 'src/app/(authed)/_components/BottomNav.tsx')" && echo OK-no-empresa-items</automated>
  </verify>
  <done>Sidebar e BottomNav não contêm mais Canais/Consolidado/Dívidas nem rotas /canais//consolidado//dividas; não há imports de ícones nem símbolos de store órfãos; itens da Casa/compartilhados (Visão geral, Lançamentos, Metas, Calendário, Relatório) seguem presentes com toques ≥44px; `npm run build` compila.</done>
</task>

<task type="auto">
  <name>Task 3: Forçar o contexto sempre CASA no store (migração v1→v2)</name>
  <files>src/store/conta.ts, src/store/conta.test.ts</files>
  <action>
Objetivo: garantir que `contaAtiva` seja SEMPRE `{ tipo: 'CASA' }` em uso normal — inclusive quando o navegador tiver um valor EMPRESA salvo de uma sessão anterior — para que `empresaIdDoContexto` resolva sempre `null` e nenhuma página filtre por uma empresa-fantasma. NÃO remover os tipos nem o helper existentes (preserva reversibilidade).

conta.ts:
- Subir a `version` do persist de `1` para `2`.
- Em `migrateContaStore(persisted, version)`, acrescentar o tratamento do novo ramo: ao migrar a partir de `version === 1` (persistido na forma nova), se `contaAtiva.tipo === 'EMPRESA'`, reescrever para `{ tipo: 'CASA' }`; se já for CASA, manter. Preservar `mesSelecionado`. O ramo `version === 0` existente continua caindo para `{ tipo: 'CASA' }` (já reseta empresa) — mantenha-o como está. Atenção à ordem/condições para que o caso de teste existente `migrateContaStore(atual, 1)` continue válido: o comportamento "v1 passa intacto" vale para a chamada direta do teste com `version === 1` esperando passthrough — portanto implemente o reset EMPRESA→CASA de forma que NÃO quebre esse teste existente. Como a função é chamada pelo Zustand com `version` = versão PERSISTIDA, e o teste existente afirma passthrough para `version === 1`, implemente o reset v1→v2 de modo coerente: a opção mais segura é tratar o reset dentro do ramo `version === 0` e `version === 1` sem alterar o retorno esperado pelos testes atuais. Se houver conflito direto com o assert existente (`migrateContaStore(atual,1)` deve manter EMPRESA intacto), então mova a garantia de "sempre CASA" para o estado inicial + um guard na hidratação (ver abaixo) em vez de alterar o passthrough v1 — escolha o caminho que mantém TODOS os testes atuais verdes.
- Guard de hidratação (caminho robusto, independente de migração): adicionar `onRehydrateStorage` ao persist para que, após hidratar, se `state.contaAtiva?.tipo === 'EMPRESA'`, chame `setContaAtiva({ tipo: 'CASA' })`. Isso cobre QUALQUER valor EMPRESA remanescente (de v1 ou v2) sem depender de bump de versão e sem quebrar os testes puros de `migrateContaStore`. Preferir este guard como mecanismo principal de "forçar CASA" por ser o que não conflita com os testes existentes; o bump de versão/migração é complementar.
- Não alterar `empresaIdDoContexto` (já resolve CASA→null, que é exatamente o comportamento desejado agora).

conta.test.ts:
- NÃO alterar os asserts existentes. Acrescentar cobertura do novo comportamento sem quebrá-los. Ex.: um teste puro de que o guard de hidratação (ou a nova regra de migração escolhida) resulta em `{ tipo: 'CASA' }` quando a entrada é EMPRESA. Se o mecanismo escolhido for `onRehydrateStorage`, teste a função pura/lógica equivalente (ex.: extraia um helper puro `resolveContaInicial(contaAtiva)` que devolve CASA quando EMPRESA, e teste-o) para manter a verificação automatizada barata. Mantenha o texto dos testes em pt-BR.

Mantenha tudo em pt-BR. Nada destrutivo no banco/schema — isto é só estado do cliente (localStorage/Zustand).
  </action>
  <verify>
    <automated>npx vitest run src/store/conta.test.ts</automated>
  </verify>
  <done>O store inicia e permanece em `{ tipo: 'CASA' }`; qualquer valor EMPRESA persistido é reescrito para CASA (via guard de hidratação e/ou migração) sem quebrar nenhum teste existente de conta.test.ts; `empresaIdDoContexto` resolve sempre null em uso normal; `npx vitest run src/store/conta.test.ts` passa.</done>
</task>

</tasks>

<verification>
Verificação grepável + funcional de todo o plano (pt-BR, ≥44px preservados):

1. ContaSelector fora do shell:
   `grep -nE 'ContaSelector|getEmpresas' "src/app/(authed)/layout.tsx"` → sem resultados.

2. Menus sem empresa (desktop + mobile):
   `grep -nE '/canais|/consolidado|/dividas|Canais|Consolidado|Dívidas' "src/app/(authed)/_components/Sidebar.tsx" "src/app/(authed)/_components/BottomNav.tsx"` → sem resultados.

3. Store força Casa:
   `grep -nE "onRehydrateStorage|tipo: 'CASA'" src/store/conta.ts` → presente; `empresaIdDoContexto` inalterado (CASA→null).

4. Nada de empresa removido do repo:
   `ls "src/app/(authed)/canais" "src/app/(authed)/consolidado" "src/app/(authed)/dividas" "src/app/(authed)/empresas"` → todas as pastas continuam existindo.

5. Build e testes:
   `npm run build` → verde.
   `npx vitest run` → verde (ajustar APENAS testes que assertem sobre ContaSelector ou itens de menu de empresa; não houve testes assim no inventário, mas confirmar na execução).

6. Funcional (manual, à parte): abrir o app → cabeçalho sem seletor; menus (lateral e inferior) só com Casa/compartilhados; Visão geral e Lançamentos com a cara das Fases 15/16; se o navegador tinha contexto EMPRESA salvo, ao recarregar volta para Casa sozinho.
</verification>

<success_criteria>
- Cabeçalho sem o seletor Casa/Empresa; header-cartão (Fase 15) preservado, em pt-BR.
- Sidebar e BottomNav sem Canais/Consolidado/Dívidas; itens da Casa/compartilhados intactos, toques ≥44px.
- Store resolve sempre CASA (inclusive resetando EMPRESA de sessão antiga); nenhuma página filtra por empresa-fantasma.
- Rotas/código de empresa (/canais, /consolidado, /dividas, /empresas e _lib) permanecem no repo, apenas inacessíveis pelo menu.
- Nenhuma mudança em schema/migração/Prisma/banco/dados. Nada destrutivo.
- `npm run build` e `npx vitest run` verdes.
- Reversível: reverter estes 3 (quatro arquivos) commits restaura a interface de empresa.
</success_criteria>

<output>
Create `.planning/quick/261207-klo-esconder-empresa-da-interface-app-s-pess/261207-klo-SUMMARY.md` when done.
</output>
