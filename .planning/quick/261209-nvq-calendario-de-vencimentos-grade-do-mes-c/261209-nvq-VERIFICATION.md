---
phase: quick-261209-nvq
verified: 2026-12-09T17:30:00Z
status: passed
score: 6/6 must-haves verified
behavior_unverified: 0
overrides_applied: 0
---

# Quick 261209-nvq: Calendário de vencimentos (grade do mês) Verification Report

**Phase Goal:** Transformar `/calendario` (placeholder) numa grade mensal de vencimentos da Casa — service Casa-only em janela UTC sobre `dueDate`, funções puras testadas (grade + agrupamento por dia), UI clicável com marcadores por status, detalhe do dia reusando StatusPill + MarcarPagoDialog, page Server Component Casa-only com `?month`/MonthSelector, `revalidatePath('/calendario')` na marcarPagoAction e spec.md Tela 7 (aditivo). Sem mistura de fusos; pt-BR; tokens (sem hex novo).

**Verified:** 2026-12-09T17:30:00Z
**Status:** passed
**Re-verification:** No — initial verification

## Goal Achievement

### Observable Truths

| #   | Truth | Status | Evidence |
| --- | ----- | ------ | -------- |
| 1 | Em /calendario, o usuário vê uma grade do mês (7 colunas) com os dias numerados | ✓ VERIFIED | `CalendarioMes.tsx` renderiza `grid-cols-7` com cabeçalho `DIAS_SEMANA` (dom..sáb) e `semanas.flat().map` numerando cada célula; `montarGradeMes` testado (semanas length 7, 31 dias em dez) |
| 2 | Cada dia com vencimento mostra marcador por status (a vencer azul / vencido vermelho / pago verde) com nº de itens | ✓ VERIFIED | `CalendarioMes.tsx` L97-114: pontos `bg-casa`/`bg-destructive`/`bg-positive` por flag + contador `{grupo.itens.length} conta(s)` + legenda L48-61; flags vêm de `agruparVencimentosPorDia` (testado) |
| 3 | O dia de hoje aparece destacado na grade | ✓ VERIFIED | `CalendarioMes.tsx` L36-39 `ehMesCorrente` + `diaDeHoje`; L94 aplica `border-2 border-casa font-semibold text-casa` quando `ehHoje`. Destaca só no mês corrente |
| 4 | Clicar num dia abre o detalhe com a lista de contas e o botão Marcar pago por item | ✓ VERIFIED | `onClick={() => setDiaSelecionado(dia)}` → `<DiaDetalhe>`; `DiaDetalhe.tsx` lista itens com StatusPill + valor/"a definir" + botão "Marcar pago" (EM_ABERTO) que abre MarcarPagoDialog |
| 5 | Marcar pago a partir do calendário atualiza a tela | ✓ VERIFIED | DiaDetalhe reusa `MarcarPagoDialog` → `marcarPagoAction`; `actions.ts` L90 `revalidatePath('/calendario')` presente (aditivo, não removeu os outros) |
| 6 | Grade é Casa-only, escopada pelo userId da sessão e respeita ?month (MonthSelector) | ✓ VERIFIED | `service.ts` where `userId, empresaId: null, type: 'SAIDA'`; `page.tsx` `supabase.auth.getUser()` ANTES da leitura, `userId = user!.id`, `?month` + `<MonthSelector currentMonth>` |

**Score:** 6/6 truths verified (0 present, behavior-unverified)

### Required Artifacts

| Artifact | Expected | Status | Details |
| -------- | -------- | ------ | ------- |
| `calendario/_lib/service.ts` | getVencimentosDoMes Casa SAIDA, janela UTC dueDate, ambos status | ✓ VERIFIED | `Date.UTC(year, monthNum-1, 1)` / `Date.UTC(year, monthNum, 0, 23,59,59,999)`, `dueDate: {gte,lte,not:null}`, sem filtro de status, `monthRegex`, escopado por userId |
| `calendario/_lib/calendario.ts` | montarGradeMes + agruparVencimentosPorDia (puras) | ✓ VERIFIED | Ambas exportadas, sem Prisma; agrupa por `getUTCDate`; `hojeUtcMs` via `Date.UTC(local)`; totalCents inclui PAGO espelhando somaFaltaPagar (estimatedCents nas "a definir") |
| `calendario/_lib/calendario.test.ts` | Testes vitest da grade e agrupamento | ✓ VERIFIED | 11 testes, todos verdes; cobrem offset/semanas/dias-fora, bissexto, múltiplos itens/dia, estimatedCents, PAGO no total, flags com hoje injetado, boundary dia==hoje |
| `calendario/_components/CalendarioMes.tsx` | Grade clicável + selecionado + legenda | ✓ VERIFIED | `'use client'`, usa montarGradeMes + agruparVencimentosPorDia(`new Date()`), estado diaSelecionado, botões `min-h-[44px]`, legenda, tokens |
| `calendario/_components/DiaDetalhe.tsx` | Detalhe do dia reusa StatusPill + MarcarPagoDialog | ✓ VERIFIED | Importa StatusPill e MarcarPagoDialog de visao-geral; "Marcar pago" só em EM_ABERTO; dialog com {id,descricao,isVariableAmount,estimatedCents} |
| `calendario/_lib/loader.ts` | loadCalendarioData orquestra service | ✓ VERIFIED | Chama getVencimentosDoMes, entrega lista crua (agrupa no cliente) |
| `calendario/page.tsx` | Server Component, placeholder substituído | ✓ VERIFIED | getUser antes de ler, `?month` default mês atual, MonthSelector, renderiza CalendarioMes; não há "em breve" renderizado (só comentário explicativo) |

### Key Link Verification

| From | To | Via | Status |
| ---- | -- | --- | ------ |
| page.tsx | service.ts (via loader) | `loadCalendarioData(userId, currentMonth)` → getVencimentosDoMes | ✓ WIRED |
| CalendarioMes.tsx | calendario.ts | montarGradeMes(month) + agruparVencimentosPorDia(vencimentos, new Date()) | ✓ WIRED |
| DiaDetalhe.tsx | visao-geral/MarcarPagoDialog.tsx | import + render com transacao prop (shape bate exatamente) | ✓ WIRED |
| visao-geral/actions.ts | /calendario | `revalidatePath('/calendario')` L90 | ✓ WIRED |

### Data-Flow Trace (Level 4)

| Artifact | Data Variable | Source | Produces Real Data | Status |
| -------- | ------------- | ------ | ------------------ | ------ |
| CalendarioMes | `vencimentos` prop | page.tsx → loader → `prisma.transaction.findMany` (Casa SAIDA, dueDate UTC) | Yes (query Prisma real) | ✓ FLOWING |
| DiaDetalhe | `itens` | porDia[diaSelecionado].itens (agrupado dos vencimentos reais) | Yes | ✓ FLOWING |

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
| -------- | ------- | ------ | ------ |
| Funções puras + classificação vencido/a-vencer/pago | `vitest run calendario.test.ts` | 11 passed | ✓ PASS |
| Suite completa não regrediu | `vitest run` | 584 passed (49 files) | ✓ PASS |
| Build de produção sem turbopack | `prisma generate && rm -rf .next && next build` | ✓ Compiled successfully; /calendario 6.74 kB; 21/21 static | ✓ PASS |

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
| ---- | ---- | ------- | -------- | ------ |
| — | — | Nenhum hex novo nos arquivos de calendario; nenhum TODO/FIXME/XXX/TBD; "em breve" só em comentário explicativo | ℹ️ Info | Nenhum |

### Timezone (fuso) correctness

Confirmado que NÃO há mistura de fusos: `agruparVencimentosPorDia` agrupa por `dueDate.getUTCDate()` (UTC, pois `@db.Date` é meia-noite UTC) e compara vencido via `dueDate.getTime() < hojeUtcMs`, onde `hojeUtcMs = Date.UTC(hoje.getFullYear(), hoje.getMonth(), hoje.getDate())` normaliza o "hoje local" para a MESMA escala UTC-meia-noite antes de comparar. O teste (dia 15 == hoje → `temAVencer`, não `temVencido`) prova o limite. O service filtra a janela do mês em UTC sobre `dueDate` — consistente com o agrupamento.

### Gaps Summary

Nenhum gap. Os 6 must-haves (truths), todos os artefatos (service, funções puras + teste, CalendarioMes, DiaDetalhe, loader, page), os 4 key links e as 3 verificações comportamentais passam. Fuso tratado corretamente (dueDate UTC vs hoje local sem mistura). 584 testes verdes, build limpo. spec.md Tela 7 atualizado de forma aditiva (entregue Casa-only + futuro Empresa/alertas/WhatsApp). Tokens casa/positive/destructive mapeados em `@theme inline`; sem hex novo.

---

_Verified: 2026-12-09T17:30:00Z_
_Verifier: Claude (gsd-verifier)_
