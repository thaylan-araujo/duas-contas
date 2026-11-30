# Phase 13 — UI-SPEC: Parcelamentos

**Status:** Approved (design 30/11/2026)
**Plataforma:** PWA mobile-first; ≥44px; pt-BR; R$/datas via `src/lib/format.ts`. Reusar shadcn + tokens.

## Cadastro — Lançamentos › Contas fixas (estende o FixedAccountSheet da Fase 10)
- Toggle **"É parcelado?"** (Switch). Desligado = conta fixa normal (comportamento atual).
- Ligado, mostra:
  - **Valor da parcela** (o campo de valor existente; rótulo deixa claro "valor da parcela") + texto de apoio "Total: R$ X (N parcelas)".
  - **Nº de parcelas** (input numérico, ≥1).
  - **Mês da 1ª parcela** (seletor de mês/ano; default = mês atual).
  - **Dia de vencimento** (o `dueDay` já existente).
- Campo opcional **"Onde"** (texto livre, ex.: "cartão do sogro") — também disponível para fixas.
- Edição/validação pt-BR; botões ≥44px.

## Bloco 📄 Contas (Visão Geral read-only + aba Contas de Lançamentos)
- A parcela do mês aparece como **conta a pagar**, com:
  - Nome **"Caldas novas 3/6"** (descrição + N/total).
  - Vencimento (dd/mm) + **pílula de status** (pago/em aberto) — igual às contas fixas.
  - Linha de apoio discreta: **"faltam 4 de 6 · termina em abr/2027"** (só para parcelamentos).
  - `local` (se preenchido) pode aparecer discreto ("cartão do sogro").
- **Marcar pago**: idêntico ao fluxo da Fase 10 (na aba Contas, interativo; na Visão Geral, só-leitura).
- Conta fixa normal (FIXA): sem o "N/total" nem a linha de progresso.

## Regras visuais
- Rótulo **"N/total"** sempre no nome da parcela. Progresso em pt-BR ("faltam X de N · termina em mmm/aaaa").
- Status nunca só por cor (cor + ícone + texto), como nas fixas.

## Fora do contrato (builder decide)
- Onde exatamente a linha de progresso aparece (sob o item × agrupado); se o total aparece no cadastro como hint vs campo.
