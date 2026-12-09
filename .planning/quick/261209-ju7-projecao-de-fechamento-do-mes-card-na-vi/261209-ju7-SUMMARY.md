---
phase: quick-261209-ju7
plan: 01
subsystem: visao-geral
status: complete
tags: [visao-geral, casa, projecao, card, tdd]
requires:
  - "a-pagar/_lib/service#getFaltaPagarCasa"
  - "a-pagar/_lib/a-pagar#somaFaltaPagar"
  - "lib/format#formatBRL"
  - "visao-geral/_components/CardColapsavel"
provides:
  - "visao-geral/_lib/projecao-fechamento#projetarFechamento"
  - "visao-geral/_components/ProjecaoFechamentoCard"
affects:
  - "visao-geral/_lib/loader (retorna projecao/mesEhAtual/diasDecorridos)"
  - "visao-geral/page.tsx (renderiza o card na coluna Casa)"
tech-stack:
  added: []
  patterns:
    - "Função pura testável (TypeScript, sem Prisma/React) no molde de variavel-pace.ts/a-pagar.ts"
    - "hoje/diasDecorridos/mesEhAtual pelo relógio LOCAL (new Date()) — nunca @db.Date (evita bug de fuso)"
    - "Cor via tokens (text-positive/text-destructive); sinal à frente do valor absoluto"
key-files:
  created:
    - "src/app/(authed)/visao-geral/_lib/projecao-fechamento.ts"
    - "src/app/(authed)/visao-geral/_lib/projecao-fechamento.test.ts"
    - "src/app/(authed)/visao-geral/_components/ProjecaoFechamentoCard.tsx"
  modified:
    - "src/app/(authed)/visao-geral/_lib/loader.ts"
    - "src/app/(authed)/visao-geral/page.tsx"
    - "spec.md"
decisions:
  - "Reusa getFaltaPagarCasa/somaFaltaPagar da tela A pagar para o faltaPagarCents — sem query de gasto nova"
  - "Card Casa-only: no ramo empresa projecao = null e o card não aparece"
  - "CardColapsavel titulo='Projeção do mês' (título no wrapper); card renderiza só o corpo — sem duplicar título"
  - "loader expõe diasDecorridos no retorno para o card usar na nota < 3 dias (observação do checker)"
metrics:
  duration: "~6 min"
  completed: "2026-12-09"
  tasks: 3
  files: 6
---

# Quick 261209-ju7: Projeção de fechamento do mês (card na Visão Geral) Summary

Card "Projeção do mês" na Visão Geral da Casa que estima o fechamento pela média diária do gasto variável — função pura testada (TDD), ingredientes montados no loader reaproveitando números existentes + getFaltaPagarCasa, e card renderizado abaixo do "Posso gastar". Casa-only, sem migration, sem tocar no "posso gastar".

## O que foi feito

1. **Função pura `projetarFechamento`** (`projecao-fechamento.ts`) + testes vitest (`projecao-fechamento.test.ts`): fórmula do fechamento do mês em Int centavos. O gasto variável futuro só é estimado no mês atual com `diasDecorridos > 0` (guarda contra divisão por zero). 7 casos de teste: meio do mês, início, mês não-atual, saldo negativo, dinheiro zero, diasDecorridos=0, arredondamento Int. TDD: RED (módulo ausente) → GREEN (7/7 passando).
2. **Loader + card + page**: o ramo Casa de `loadDashboardData` monta os ingredientes reaproveitando `dinheiroMesCents`, `totalSpentCents` (= já pago), `variavelPagoCents` (já somado) e `getFaltaPagarCasa`+`somaFaltaPagar` (sem query de gasto nova). `diasNoMes`/`diasDecorridos`/`mesEhAtual` vêm do `new Date()` LOCAL e do month selecionado. Expõe `projecao`, `mesEhAtual`, `diasDecorridos`. `ProjecaoFechamentoCard` (Client) embrulha em `CardColapsavel titulo="Projeção do mês"`, usa `formatBRL`, sinal à frente do valor absoluto, cor por tokens (positive/destructive) e nota de estabilidade quando `diasDecorridos < 3`. A page renderiza o card abaixo do "Posso gastar" só quando `projecao != null` (Casa).
3. **spec.md**: bullet aditivo "Projeção de fechamento (Casa)" na seção Cálculos, após "Semanas do mês", sem remover conteúdo.

## Como testar

- Build: `npm run build` (= `prisma generate && rm -rf .next && next build`, sem --turbopack) — VERDE.
- Testes: `npx vitest run` — 557/557 VERDE (inclui os 7 novos).
- Visão Geral da Casa no mês corrente: card "Projeção do mês" mostra "Nesse ritmo, {mês} fecha em +/− R$ X", cor correta e nota quando faltam poucos dias do início do mês.
- Selecionar um mês passado: card mostra "{Mês} deve fechar em …" sem "nesse ritmo" e sem projeção futura.
- Trocar para contexto de empresa: o card não aparece.

## Deviations from Plan

None - plan executed exactly as written. As duas observações do checker foram atendidas: (1) loader expõe `diasDecorridos` no retorno; (2) card usa `CardColapsavel titulo="Projeção do mês"` renderizando só o corpo (sem duplicar título).

## Verification

- `npx vitest run`: 47 arquivos, 557 testes — todos verdes.
- `npm run build`: sucesso, sem erros. Warnings de lint presentes são pré-existentes e em arquivos não tocados (tema, prisma config, outra page) — fora de escopo.
- `grep -c "Projeção de fechamento (Casa)" spec.md` → 1.

## Commits

- `1512e03` feat(quick-261209-ju7): função pura projetarFechamento + testes
- `a2ca877` feat(quick-261209-ju7): card "Projeção do mês" na Visão Geral da Casa
- `55a5327` docs(quick-261209-ju7): bullet "Projeção de fechamento (Casa)" no spec

## Self-Check: PASSED

- Arquivos criados: FOUND (projecao-fechamento.ts, .test.ts, ProjecaoFechamentoCard.tsx)
- Commits: FOUND (1512e03, a2ca877, 55a5327)
