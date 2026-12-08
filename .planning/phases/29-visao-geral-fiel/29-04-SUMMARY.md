---
phase: 29-visao-geral-fiel
plan: 04
subsystem: visao-geral (dashboard Casa)
status: complete
tags: [ui, dashboard, layout, organizze, casa-only]
requires:
  - "29-01 (CardColapsavel, categorySpending exposto no loader)"
  - "29-02 (OcultarValoresContext, ValorMascaravel)"
  - "29-03 (MaioresGastosCard)"
provides:
  - "Visão Geral (Casa) recomposta no padrão Organizze: barra de resumo no topo + 2 colunas masonry de cards colapsáveis, dentro do OcultarValoresProvider"
affects:
  - "src/app/(authed)/visao-geral/page.tsx"
tech-stack:
  added: []
  patterns:
    - "Masonry 2 colunas via CSS columns-1 lg:columns-2 + break-inside-avoid"
    - "Provider client (OcultarValoresProvider) envolvendo children server no JSX da página"
key-files:
  created: []
  modified:
    - "src/app/(authed)/visao-geral/page.tsx"
decisions:
  - "Evitar dupla-moldura: blocos que já renderizam <section rounded-card> próprio (ContasFixasBloco, VariavelCategoryChart, WeeklyBarChart, MetasBloco, RendaFamiliarPorOrigem) ficam DIRETOS na coluna (card nativo), NÃO re-embrulhados em CardColapsavel"
  - "Posso gastar (HeroPossoGastar, hero azul sem card branco próprio) é o único bloco embrulhado em CardColapsavel titulo='Posso gastar' — 1º card da esquerda (decisão travada 08/12) e satisfaz o uso explícito de CardColapsavel em page.tsx"
  - "DashboardCards omitido no ramo Casa para não duplicar Receita/Despesa já exibidos na barra (UI-SPEC §7 discrição); mantido só no ramo empresa (isEmpresa)"
metrics:
  tasks: 1
  files_changed: 1
  completed: 2026-12-08
requirements: [VISFID-03]
---

# Phase 29 Plan 04: Composição final da Visão Geral fiel — Summary

Recompôs `page.tsx` da Visão Geral (Casa) no padrão Organizze (prints 92/93): barra de resumo fiel no topo (`ResumoMesBar` com Receita/Despesa + olho + "+ Novo lançamento") e, abaixo, 2 colunas masonry de cards no desktop (1 no mobile), tudo envolto no `OcultarValoresProvider` — sem alterar nenhuma lógica/cálculo/dado dos blocos existentes.

## O que foi feito

- **Barra no topo:** `ResumoMesBar` recebe `dinheiroMesCents`, `totalSpentCents`, `categories` (via novo `getCategories(userId)` no `Promise.all`) e `empresaIdContexto`. O "+ Novo lançamento" reusa `NewTransactionButton`/`TransactionSheet`.
- **Provider do olho:** `OcultarValoresProvider` envolve a barra e os cards — um único provider cobrindo ambos, para o olho mascarar valores da barra e dos cards (via `ValorMascaravel`). Começa visível.
- **Layout masonry:** container `columns-1 gap-6 lg:columns-2`; cada card em `div.mb-6.break-inside-avoid` (muito respiro, sem quebra de card entre colunas).
- **Ordem (DOM / mobile):** Posso gastar → Maiores gastos → Despesas a pagar → Variável e limites (+ semanal) → Metas → Renda familiar. No desktop as `columns` distribuem/equilibram automaticamente.
- **Posso gastar:** `HeroPossoGastar` dentro de `CardColapsavel titulo="Posso gastar"` — 1º card, hero azul como conteúdo colapsável.
- **Maiores gastos:** `MaioresGastosCard categorias={categorySpending}` (ele já usa `CardColapsavel` internamente — não re-embrulhado).
- **Links discretos preservados:** "Gerir contas →", "Definir limites →" (logo abaixo dos respectivos blocos) e "Ver metas →" (interno ao `MetasBloco`).
- **Ramo empresa:** early-return simples (h1 + MonthSelector + `DashboardCards isEmpresa`) — sem barra fiel nem 2 colunas; nada quebra.

## Dupla-moldura — como foi resolvida

Regra aplicada de forma consistente: **cada bloco aparece UMA vez, em UM card, com UM título visível, sem sombra.**

- Blocos que **já** renderizam `<section rounded-card border>` com título próprio (`ContasFixasBloco`, `VariavelCategoryChart`, `WeeklyBarChart`, `MetasBloco`, `RendaFamiliarPorOrigem`) ficam **diretos** na coluna — card nativo, sem re-embrulhar em `CardColapsavel` (evita card-dentro-de-card).
- Único bloco embrulhado em `CardColapsavel`: `HeroPossoGastar` (é um hero azul, não um card branco com título — o wrapper dá o cabeçalho "Posso gastar" + colapso sem criar dupla moldura branca).
- `MaioresGastosCard` traz o próprio `CardColapsavel`.

Consequência honesta: dos blocos da Casa, "Posso gastar" e "Maiores gastos" são colapsáveis (chevron); os demais são cards nativos fixos. Isso respeita o `interface_context` ("é aceitável NÃO colapsar um bloco que já é um card") e a regra "sem moldura dupla", em troca de nem todos os cards terem chevron — ponto a confirmar no checkpoint humano.

## Deviations from Plan

None — plano executado como escrito. A escolha de não colapsar os blocos com card próprio é a discrição prevista no `interface_context`/UI-SPEC "Fora do contrato", não um desvio.

## Verification

- `npm run build`: verde (rota `/visao-geral` compila, sem import/variável órfã).
- `npx vitest run`: verde — **37 arquivos, 430 testes passando** (lógica de `_lib` intacta).
- Gates grepáveis em `page.tsx`: `ResumoMesBar` (4), `CardColapsavel` (9), `MaioresGastosCard` (4), `OcultarValoresProvider` (4), `categorySpending` (2), `getCategories` (2) — todos ≥1.

## Checkpoint humano — pendente

Task 2 (`checkpoint:human-verify`) aguarda aprovação visual com `npm run dev` em `/visao-geral` (Casa). Pontos a conferir estão em "Observações visuais" na resposta ao orquestrador.

## Self-Check: PASSED

- FOUND: src/app/(authed)/visao-geral/page.tsx
- FOUND commit: 7cd67b2 (feat(29-04): recompõe Visão Geral fiel)
