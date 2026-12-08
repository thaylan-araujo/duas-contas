# Phase 18 — Lançamento rápido — Context

**Gathered:** 2026-12-07
**Status:** Ready for planning

<domain>
## Phase Boundary
Lançar uma despesa (ou receita) em segundos. App **Casa-only** (Empresa descontinuada), mobile-first (PWA).

**Inclui (USO-03):**
- **FAB** (botão flutuante "+") que abre o lançamento rápido; **foco automático no valor**; só **valor + categoria** obrigatórios.
- **Defaults inteligentes:** data = hoje; tipo = SAÍDA (o mais comum); **categoria provável pelo histórico do estabelecimento** (sem IA — só histórico: ao digitar a descrição, sugere a categoria mais usada para aquele texto).
- **"Salvar e criar outra":** salva e **mantém o formulário aberto** pra lançar vários seguidos, resetando valor/descrição/categoria (a categoria NÃO é herdada entre lançamentos — evita o bug do Organizze) e mantendo a data.
- **Atalhos de teclado no desktop:** abrir o rápido e navegar/salvar por teclado.

**NÃO inclui (fora):**
- Seleção em lote / drawer (Fase 19). Teclado numérico com calculadora próprio (fica como melhoria futura — usar `inputmode="decimal"` existente). Empresa/contexto (não existe mais). Schema novo.
</domain>

<decisions>
## Implementation Decisions
- **Componente:** criar um **QuickAddSheet** enxuto (dedicado ao fluxo rápido), reusando `createTransactionAction`, o `transactionSchema` (Zod) e o `parseBRLInput`/máscara já existentes do `TransactionSheet`. O `TransactionSheet` completo continua para edição e lançamento detalhado. (Evita inchar o form completo com um "modo rápido".)
- **Casa-only:** nenhum seletor de conta/contexto — o lançamento nasce sempre na Casa (`empresaId: null`). O critério "última conta/contexto" fica trivialmente satisfeito (só há Casa).
- **Campos do rápido:** Descrição (estabelecimento) + Valor (obrigatório, foco inicial, `inputmode="decimal"`) + Categoria (obrigatória, pré-selecionada pela sugestão). Tipo default **SAÍDA** com um jeito rápido de alternar pra ENTRADA (toggle/segmented). Data default hoje (editável). Resto (status/vencimento/observação) sob **"Mais opções"** (fechado por padrão) OU simplesmente fora do rápido (nasce PAGO). Discrição do builder, mantendo "só valor+categoria obrigatórios".
- **Memória por estabelecimento (sem IA):** função PURA `categoriaProvavel(descricao, historico)` que, dado o texto digitado e um mapa/histórico de lançamentos anteriores (descrição → categoria mais frequente), devolve a categoria provável. O histórico vem de uma leitura leve dos lançamentos recentes da Casa (ex.: últimos N meses) carregada uma vez; o match é no cliente conforme digita. Sem schema, sem IA.
- **Salvar e criar outra:** dois botões — "Salvar" (salva e fecha) e "Salvar e criar outra" (salva, limpa valor+descrição+categoria, mantém data, foco volta pro valor/descrição). Garantir que a categoria é LIMPA (não herdada).
- **FAB:** botão flutuante "+" (canto inferior direito), ≥44px, visível nas telas principais (ou pelo menos em Lançamentos/Visão Geral). No desktop pode conviver com o "Novo lançamento" existente.
- **Atalhos desktop:** abrir o rápido por tecla (ex.: `N` ou `+`), `Enter` salva, `Shift+Enter` salva-e-cria-outra. Discrição do builder; não quebrar digitação em inputs.

### Claude's Discretion
- QuickAddSheet dedicado vs modo compacto do TransactionSheet (recomendo dedicado).
- Onde o FAB aparece (todas as telas autenticadas vs só Lançamentos/Visão Geral).
- Exatos atalhos de teclado; se "Mais opções" existe no rápido ou se o rápido nasce PAGO sem status.
- Janela do histórico pra memória (3/6/12 meses) e formato do mapa.
- Alternância SAÍDA/ENTRADA (toggle, segmented, ou dois FABs).
</decisions>

<canonical_refs>
- `docs/research/2026-11-28-benchmark-detalhado/00-SINTESE-E-RECOMENDACOES.md` §3.4 (lançamento rápido: FAB, defaults, memória por estabelecimento SEM IA, menos campos).
- `docs/research/2026-12-01-organizze-mapeamento/MAPEAMENTO-ORGANIZZE.md` §2.4 ("Salvar e criar outra"; ⚠ categoria herdada indevida — evitar).
- `18-UI-SPEC.md`.
</canonical_refs>

<code_context>
- `src/app/(authed)/lancamentos/_components/TransactionSheet.tsx` — reusar parseBRLInput/máscara + padrão RHF; NÃO transformar no rápido.
- `src/app/(authed)/lancamentos/_components/NewTransactionButton.tsx` — análogo de abrir sheet.
- `src/app/(authed)/lancamentos/_lib/actions.ts` (`createTransactionAction`) + `schema.ts` (`transactionSchema`) — reusar para salvar.
- Novo: `QuickAddSheet.tsx` + `QuickAddFab.tsx` + função pura `categoriaProvavel` (em `_lib`, testável) + uma leitura leve de histórico (loader/service).
- Shell: `layout.tsx` (se o FAB for global).
- Verificação: build + vitest; `categoriaProvavel` testada; "salvar e criar outra" não herda categoria (teste).
</code_context>

<deferred>
Seleção em lote + drawer (Fase 19); teclado-calculadora próprio; chips de recorrentes de 1 toque; Empresa (descontinuada).
</deferred>

---
*Phase: 18 — Lançamento rápido*
