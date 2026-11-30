# Phase 13 — Parcelamentos (conta fixa com fim) — Context

**Gathered:** 2026-11-30
**Status:** Ready for planning

<domain>
## Phase Boundary

Adiciona **parcelamento**: uma compra parcelada (N×) que é uma conta fixa COM FIM. Reaproveita a
geração mensal + bloco Contas + marcar pago (Fases 10/12).

Entrega:
1. **FixedAccount** ganha `recorrencia` (FIXA|PARCELADA), `totalParcelas`, `parcelaInicioMonth` ('YYYY-MM'), `local` (opcional). Migração aditiva.
2. **Geração mensal** estendida: PARCELADA gera a parcela do mês só dentro de [início, início+total−1]; `description` do lançamento = "Descrição N/total"; **para após a última**; idempotente.
3. **Cadastro** (Lançamentos › Contas fixas): toggle "É parcelado?" → nº de parcelas + mês da 1ª + "Onde". Valor = valor da parcela (mostra total = valor × N).
4. **Bloco Contas**: parcela aparece como conta a pagar "Caldas novas 3/6" + vencimento + status + linha "faltam X de N · termina em mmm/aaaa".
5. **Marcar pago**: reusa o fluxo da Fase 10.

**Fora:** juros/IOF/fatura do cartão; mudar valor no meio; antecipar/renegociar; lado Empresa; notificações (Fase 5).
</domain>

<decisions>
## Implementation Decisions (do design aprovado 30/11)
- Parcelamento **junto das contas do mês** (conta no "posso gastar"; marca pago mensal) — não um quadro à parte.
- `FixedAccount.recorrencia` FIXA (atual, pra sempre) × PARCELADA (início + fim). `amountCents` = valor da parcela.
- Geração: FIXA inalterada; PARCELADA só nos N meses, rótulo "N/total", para após N, idempotente (chave fixedAccountId+dueDate já existente).
- Cadastro informa **valor da parcela** + nº + mês da 1ª; `local` opcional (também serve às fixas).
- Reaproveita Fase 10 (geração/marcar pago) e Fase 12 (tipo CONTA/bloco Contas).

### Claude's Discretion
- Nomes finais dos campos/enum; cálculo de "meses entre" (date-fns) e bordas de mês.
- Onde exibir "faltam X · termina em" (no item × cabeçalho).
- Se aceita "valor total ÷ N" como atalho (default: valor da parcela).
- Se `local` aparece no item ou só no cadastro.
</decisions>

<canonical_refs>
## Canonical References
- `docs/superpowers/specs/2026-11-30-parcelamentos-design.md` — **design autoritativo**.
- `.planning/phases/13-parcelamentos/13-UI-SPEC.md` — contrato visual.
- Fase 10 (`...casa-pago-a-pagar-design.md`) — geração mensal + marcar pago reaproveitados.
- Fase 12 (`...casa-3-blocos-design.md`) — bloco Contas / tipo CONTA.
</canonical_refs>

<code_context>
## Existing Code Insights
- `prisma/schema.prisma` — `FixedAccount` (add recorrencia/totalParcelas/parcelaInicioMonth/local); `Transaction` (status/dueDate/fixedAccountId da Fase 10). Casa = empresaId null.
- `src/app/(authed)/visao-geral/_lib/geracao-mensal.ts` (ou onde vive `gerarContasDoMesService` / `fixasFaltandoGerar` / `valorLinhaGerada` / `dataVencimentoNoMes`) — estender para PARCELADA (nº da parcela, parar após N, rótulo). Idempotência pela unique (fixedAccountId, dueDate) da Fase 10.
- `src/app/(authed)/contas-fixas/_lib/` + o form `FixedAccountSheet` (Fase 10) — toggle parcelado + campos; schema/service/actions.
- `src/app/(authed)/visao-geral/_components/ContasFixasBloco.tsx` + o bloco Contas de Lançamentos — rótulo "N/total" + progresso.
- `src/lib/format.ts`, date-fns (meses). Migração aditiva: backup, DIRECT_URL/5432, migrate diff+deploy (sem shadow-db), default FIXA preserva tudo.
</code_context>

<deferred>
## Deferred Ideas
Juros/fatura do cartão; renegociar/antecipar parcelas; parcelamento no lado Empresa; lembretes (Calendário Fase 5); lançamento rápido.
</deferred>

---

*Phase: 13 — Parcelamentos*
*Context gathered: 2026-11-30*
