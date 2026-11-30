# Phase 12 — Casa em 3 blocos (Contas/Variável/Metas) — Context

**Gathered:** 2026-11-30
**Status:** Ready for planning

<domain>
## Phase Boundary

Reorganiza a Casa em **3 blocos conceituais** com a regra de ouro **limite só no Variável**, consertando a
confusão de aplicar "teto" a tudo (inclusive "Contas fixas"). Reaproveita Fases 10/11.

Entrega:
1. **Category.tipo** (CONTA | VARIAVEL) para categorias da Casa — migração aditiva + backfill.
2. **Limite (CategoryBudget) só em categoria VARIAVEL** — a UI de limites lista só VARIAVEL; impossível definir limite numa CONTA.
3. **Visão Geral em 3 blocos** (mockup aprovado): 📄 Contas (status+vencimento, sem limite) · 🛒 Variável (gasto/limite) · 🎯 Metas (progresso). **Remover o "gastos por semana" duplicado**; ≤1 gráfico.
4. **Posso gastar = Renda − Contas − Variável** (Metas NÃO descontam — só acompanhamento). Total inalterado vs Fase 10.
5. Aba "Tetos & categorias" → **"Limites"**: lista só VARIAVEL + marcar o tipo da categoria. Microcopy "Definir limite de <categoria>".

**Fora:** lançamento rápido novo; calendário/lembretes (Fase 5); qualquer coisa do lado Empresa; mudar a mecânica de contas fixas (Fase 10) — só reenquadra no bloco Contas.
</domain>

<decisions>
## Implementation Decisions (do design aprovado 30/11)
- **Modelo subtrativo** (Simplifi/Monarch): `posso gastar = renda − contas − variável`. **Metas = só acompanhamento** (travado — não descontam).
- **Category.tipo** CONTA/VARIAVEL (Casa; empresaId null). Default VARIAVEL. Backfill: "Contas fixas"/"Cartão"/"Parcelas" → CONTA; "Alimentação"/"Combustível"/"Lazer"/"Farmácia"/"Outros" → VARIAVEL.
- **Limite só em VARIAVEL** (anti-objetivo: nunca "definir limite" numa CONTA).
- **Bloco Contas** = despesas-obrigação: geradas de conta fixa (Fase 10) + em aberto (com vencimento) + lançamentos em categoria CONTA. Sem barra de limite.
- **Bloco Variável** = categorias VARIAVEL do mês; com limite → barra gasto/limite; sem limite → só gasto. Inclui semanal (R$ 500) reaproveitado.
- **Visão Geral só-leitura** (Fase 11); editar nas abas de Lançamentos; "Tetos" → "Limites".
- Não muda o cálculo "posso gastar" da Fase 10 — reparticiona em 3 chips.

### Claude's Discretion
- Onde marcar o tipo da categoria (Gerenciar categorias / aba Limites).
- Backfill exato e default de categorias novas.
- Qual gráfico fica na Visão Geral; layout fino dos blocos.
- Como derivar "despesa-conta" (categoria CONTA vs em-aberto vs fixedAccountId) sem dupla contagem.
</decisions>

<canonical_refs>
## Canonical References
- `docs/superpowers/specs/2026-11-30-casa-3-blocos-design.md` — **design autoritativo**.
- `docs/research/2026-11-28-benchmark-detalhado/00-SINTESE-E-RECOMENDACOES.md` — modelo subtrativo + prioridades.
- Mockup aprovado: `.superpowers/brainstorm/.../casa-3blocos.html`.
- Fases 10 (`...casa-pago-a-pagar-design.md`) e 11 (`...casa-reorganizacao-ia-design.md`) — componentes reusados.
</canonical_refs>

<code_context>
## Existing Code Insights
- `prisma/schema.prisma` — `Category` (add `tipo`), `Transaction` (status/dueDate/fixedAccountId da Fase 10), `CategoryBudget` (limites), `Goal` (metas). Casa = empresaId null.
- `src/app/(authed)/visao-geral/` — hero (HeroPossoGastar), ContasFixasBloco (só-leitura na Fase 11), DashboardCards, gráfico semanal (REMOVER a duplicação), renda familiar. Reorganizar em 3 blocos.
- `src/app/(authed)/visao-geral/_lib/{service,loader}.ts` + `planejamento/_lib/*` — cálculo do comprometido/chips; `getCategorySpending` (filtrar VARIAVEL no bloco Variável), leitores PAGO (R-1 da Fase 10 intacto).
- `src/app/(authed)/lancamentos/_components/` — aba "Tetos & categorias" (→ "Limites", só VARIAVEL + tipo); ContasFixasBloco interativo; TransactionSheet.
- `src/app/(authed)/contas-fixas/_lib/` + metas — gerenciar categorias (marcar tipo).
- Migração aditiva (Category.tipo): backup, DIRECT_URL/5432, migrate diff+deploy (sem shadow-db), default preserva tudo.
</code_context>

<deferred>
## Deferred Ideas
Lançamento rápido (FAB/teclado/memória por estabelecimento); calendário de vencimentos + lembretes; contas a pagar/receber + DAS real + fluxo previsto×realizado da Empresa; WhatsApp (pausado).
</deferred>

---

*Phase: 12 — Casa em 3 blocos*
*Context gathered: 2026-11-30*
