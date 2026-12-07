---
quick_id: 261207-klo
type: execute
subsystem: navegação / contexto de conta
status: complete
tags: [interface, navegação, store, zustand, reversível]
dependency-graph:
  requires:
    - "src/store/conta.ts (empresaIdDoContexto já resolvia CASA→null)"
  provides:
    - "Interface só-Casa: cabeçalho sem seletor, menus sem itens de empresa, store sempre CASA"
  affects:
    - "src/app/(authed)/visao-geral/page.tsx (contexto sempre CASA → empresaId null)"
    - "src/app/(authed)/lancamentos/page.tsx (idem)"
tech-stack:
  added: []
  patterns:
    - "onRehydrateStorage guard no persist Zustand para forçar estado seguro"
    - "helper puro (resolveContaInicial) testável isoladamente, reutilizado pelo guard"
key-files:
  created: []
  modified:
    - "src/app/(authed)/layout.tsx"
    - "src/app/(authed)/_components/Sidebar.tsx"
    - "src/app/(authed)/_components/BottomNav.tsx"
    - "src/store/conta.ts"
    - "src/store/conta.test.ts"
decisions:
  - "Forçar CASA via onRehydrateStorage + helper puro resolveContaInicial, mantendo version=1 do persist — evita conflito com o teste de passthrough v1 de migrateContaStore e cobre qualquer EMPRESA remanescente."
metrics:
  duration: "~2 min"
  completed: "2026-12-07"
  tasks: 3
  files: 5
---

# Quick 261207-klo: Esconder a Empresa da interface (app só-Casa) Summary

Transformou o Duas Contas numa ferramenta só da Casa escondendo a Empresa da interface, de forma totalmente reversível: tirou o seletor Casa/Empresa do cabeçalho, removeu Canais/Consolidado/Dívidas dos dois menus (lateral e inferior) e fez o store de contexto forçar sempre a Casa — inclusive reescrevendo um contexto EMPRESA salvo de sessão antiga. Nenhuma rota, código, schema ou dado de empresa foi removido.

## O que foi feito

### Task 1 — Cabeçalho sem seletor (layout.tsx) — commit 8def846
- Removidos o `ContaSelector` e o carregamento de `getEmpresas` do shell autenticado.
- Como nada mais usava o client Supabase/`getUser` após a remoção, os imports `createSupabaseServerClient` e `getEmpresas` saíram (zero variáveis/imports órfãos); o componente deixou de ser `async`.
- Header-cartão flutuante da Fase 15 preservado (mesmas classes `rounded-card bg-card m-3 ... min-h-[44px]`), agora exibindo o nome "Duas Contas" em pt-BR para o cartão não ficar vazio.

### Task 2 — Menus sem itens de empresa (Sidebar + BottomNav) — commit d469da8
- **Sidebar:** `navItems` agora só tem Visão geral, Lançamentos, Metas, Calendário e Relatório mensal. Removidas as três entradas de empresa, a lógica de contexto (`useContaStore`/`empresaIdDoContexto`/`hrefWith`/`showInContext`), a função `isEmpresaRoute`, o ramo de estilo `bg-empresa-light text-empresa` e os ícones órfãos (`TrendingUp`, `Layers`, `CreditCard`). Cabeçalho "Duas Contas", grupos "Casa" e "Geral" e classes de layout (`min-h-[44px]`) preservados.
- **BottomNav:** primários = Visão geral, Lançamentos, Metas; sheet "Mais" = Calendário, Relatório mensal. Removidas Canais/Consolidado/Dívidas, a mesma lógica de contexto e os ícones órfãos (`Briefcase`, `Layers`, `CreditCard`). `env(safe-area-inset-bottom)` e todos os toques `min-h-[44px] min-w-[44px]` preservados; textos pt-BR.

### Task 3 — Store força sempre Casa (conta.ts) — commit bb64802
- Adicionado o helper puro `resolveContaInicial(contaAtiva)`: EMPRESA ou ausente → `{ tipo: 'CASA' }`; CASA passa intacto.
- Adicionado `onRehydrateStorage` ao persist: ao hidratar, se o navegador tinha contexto EMPRESA salvo de uma sessão antiga, o store volta para a Casa sozinho (usa o helper). `version` mantida em `1` e `migrateContaStore` inalterada — isso cobre qualquer EMPRESA remanescente sem quebrar o teste de passthrough v1 existente.
- `empresaIdDoContexto` inalterado (CASA → null), de modo que todas as páginas (visao-geral, lancamentos, canais) resolvem `empresaId = null` sem alteração.
- Tipos (`ContaAtiva`) e helpers existentes preservados — reversibilidade garantida.
- Testes: 3 casos novos para `resolveContaInicial` (EMPRESA→CASA, CASA→CASA, undefined→CASA), sem alterar nenhum assert existente.

## Decisão de implementação

O plano apontava um possível conflito: Zustand chama `migrate(persisted, versãoPersistida)`, e o teste existente afirma que `migrateContaStore(atual, 1)` mantém EMPRESA intacto. Bumpar para `version: 2` faria o reset v1→v2 colidir com esse assert. Seguindo a orientação do plano ("preferir o guard que não conflita com os testes"), a garantia de "sempre CASA" ficou no `onRehydrateStorage` + `resolveContaInicial`, mantendo `version: 1`. O guard cobre qualquer valor EMPRESA (de v1 ou futuro) e é independente de migração.

## Deviations from Plan

Nenhuma. O plano foi executado como escrito; a opção de design (guard de hidratação como mecanismo principal em vez de bump de versão) já estava explicitamente prevista no próprio plano como o caminho preferido.

## Verificação

- `npx vitest run src/store/conta.test.ts` → 9 testes passam.
- `npx vitest run` (suite completa) → **322 testes, 28 arquivos, todos verdes**.
- `npm run build` → **verde** (18 páginas). Rotas `/canais`, `/consolidado`, `/dividas`, `/empresas` continuam compilando — permanecem no repo, só saíram dos menus.
- `ls` confirma: pastas `canais`, `consolidado`, `dividas`, `empresas` em `src/app/(authed)/` todas presentes.
- Greps de verificação: `layout.tsx` sem `ContaSelector`/`getEmpresas`; `Sidebar.tsx`/`BottomNav.tsx` sem `/canais|/consolidado|/dividas|Canais|Consolidado|Dívidas`.
- Nenhuma mudança em schema/migração/Prisma/banco/dados — só interface e estado do cliente (localStorage/Zustand).

## Como o usuário confere na interface

1. Abra o app: o cabeçalho (cartão flutuante) agora mostra só "Duas Contas", sem o seletor Casa/Empresa.
2. No desktop, o menu lateral tem só: Visão geral, Lançamentos, Metas, Calendário, Relatório mensal.
3. No celular/PWA, a barra inferior tem Visão geral, Lançamentos, Metas e o botão "Mais" (que abre só Calendário e Relatório mensal) — sem Canais/Consolidado/Dívidas.
4. Se o seu navegador estava com a Empresa selecionada de antes, ao recarregar ele volta para a Casa sozinho, sem você precisar trocar.
5. Visão geral, Lançamentos (com a cara das Fases 15/16) e Metas continuam funcionando igual.

## Reversível

Reverter os 3 commits (8def846, d469da8, bb64802) restaura integralmente a interface de empresa.

## Self-Check: PASSED
