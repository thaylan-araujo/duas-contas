# Phase 14 — UI-SPEC

**Status:** Approved (30/11/2026). Mobile-first ≥44px; pt-BR; R$/datas via src/lib/format.ts; reusar shadcn + tokens.

## Form da conta fixa (FixedAccountSheet, Lançamentos › Contas fixas)
- **Seletor de categoria** (shadcn Select): lista as categorias da Casa; default "Contas fixas". Permite tagar a fixa (ex.: "Despesas mãe"). Salva em `FixedAccount.categoryId`.
- **Parcelamento — "parcela atual":** quando "É parcelado?" ligado, em vez de "Mês da 1ª parcela", o campo é **"Em qual parcela você está?"** → dois números: **parcela atual** e **total (N)** (ex.: "66" de "100"). O app calcula o início sozinho. Rótulo de apoio: "o app calcula o resto".
  - Na edição de um parcelamento existente, mostra a parcela atual já calculada.
- "Onde" (local) e valor da parcela permanecem.

## Bloco 📄 Contas (Visão Geral + aba Contas)
- Passa a listar **toda despesa da Casa com categoria tipo=CONTA** (não só "Contas fixas"). Assim, fixas com categoria própria (ex.: "Despesas mãe") aparecem. Mesmo visual (status, vencimento, N/total, progresso de parcela).
- Opcional: pequeno rótulo da categoria no item (ex.: "Despesas mãe") — discrição do builder.

## Regras
- Status/cor + ícone + texto (como hoje). Total "posso gastar" inalterado (partição por tipo, Fase 12).

## Fora do contrato (builder)
- Mostrar ou não a categoria em cada linha; se o seletor filtra só tipo CONTA; layout fino.
