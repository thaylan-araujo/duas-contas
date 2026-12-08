# Phase 19 — Seleção em massa + drawer de detalhes — Context

**Gathered:** 2026-12-08
**Status:** Ready for planning

<domain>
## Phase Boundary
Fecha a Trilha B (usabilidade da Casa). App Casa-only, mobile-first.

**Inclui:**
- **USO-04 — Seleção em massa:** modo "Selecionar" que mostra checkboxes nas linhas + uma **barra flutuante** (pílula escura) com **contador + soma dos selecionados** e ações em lote: **marcar pago**, **recategorizar**, **excluir**.
- **USO-05 — Drawer de detalhes:** clicar numa linha abre um **painel lateral (drawer, à direita)** com os detalhes do lançamento (em vez de ir direto pro form de edição). Quando o lançamento vem de um **parcelamento**, o drawer mostra o **navegador de parcelas** (parcela atual, faltam X de N, quando termina).

**NÃO inclui (fora):**
- Empresa (descontinuada). Tags/anexos (não existem). Import/export. Modo escuro (Fase 23).
- Mudança no cálculo "posso gastar"/chips, na lista/filtros (Fase 17) ou no schema.
</domain>

<decisions>
## Implementation Decisions
- **Ações em lote (server):** novas actions que recebem um array de ids e agem com escopo por userId (IDOR):
  - `marcarPagoLoteAction(ids)` — `updateMany` status=PAGO. **Edge "a definir"** (fixa variável, amountCents 0 + estimatedCents): não dá pra setar valor em lote → essas ficam de fora do lote (a UI desabilita/avisa, OU marca só as de valor definido). À discrição do builder, mas NÃO marcar "a definir" como paga com valor 0.
  - `recategorizarLoteAction(ids, categoryId)` — `updateMany` categoryId (categoria da Casa).
  - `excluirLoteAction(ids)` — `deleteMany`. **Edge pró-labore:** lançamentos com `pairId` são par atômico (legado) — o lote deve excluir o par inteiro OU recusar/pular esses; nunca quebrar o par. À discrição do builder (seguro: pular/avisar).
  - Todas revalidam `/lancamentos` e `/visao-geral`.
- **Seleção (cliente):** um toggle "Selecionar" no topo da lista liga o modo; checkboxes (ui/checkbox já existe) nas linhas; "Selecionar todos (N)"; estado de seleção no componente da lista. A **soma** é dos selecionados (pura, testável).
- **Barra de lote:** pílula escura flutuante (fundo = `--color-text-primary`, texto branco — padrão do guia), contador em selo, soma formatada R$, ícones/botões ≥44px das 3 ações + "Cancelar".
- **Drawer de detalhes:** `Sheet side="right"` (shadcn, já suporta) com os detalhes em leitura (descrição, valor, data, categoria, status/vencimento, conta=Casa) + rodapé com ações (Marcar pago, **Editar** → abre o TransactionSheet existente, Excluir). O **clique na linha** passa a abrir o drawer (não mais o form direto); o "Editar" do drawer (ou o lápis) abre o form completo.
- **Navegador de parcelas:** quando a linha veio de uma conta fixa PARCELADA (fixedAccountId + recorrencia PARCELADA + totalParcelas + parcelaInicioMonth), mostrar "Parcela N de total", "faltam X", "termina em MMM/yyyy" reusando `parcelaNumero`/`mesFinal`/`formatarMesAno` (puros, já existem). Precisa trazer os campos da fixa na leitura da linha/drawer (select leve, sem schema novo).

### Claude's Discretion
- Como a linha expõe o modo-seleção (toggle no header da lista) e o layout da barra de lote.
- Tratamento exato do "a definir" no marcar-pago em lote e do pró-labore no excluir em lote (desde que não quebre invariantes).
- Se o drawer é read-only + "Editar" abre o sheet, ou edição inline leve no drawer (preferir read-only + Editar).
- Quais campos da fixa trazer pro navegador de parcelas.
</decisions>

<canonical_refs>
- `docs/research/2026-12-01-organizze-mapeamento/MAPEAMENTO-ORGANIZZE.md` §2.3 (drawer + navegador de parcelas), §2.5 (seleção em massa + barra de lote).
- `docs/research/2026-11-28-benchmark-detalhado/00-SINTESE-E-RECOMENDACOES.md` (ações em lote; status com cor+ícone+texto).
- `19-UI-SPEC.md`.
</canonical_refs>

<code_context>
- `src/app/(authed)/lancamentos/_components/TransactionRow.tsx` / `TransactionList.tsx` — modo seleção (checkbox), clique → drawer.
- Novo: `BatchActionBar.tsx` (pílula de lote), `TransactionDrawer.tsx` (detalhe + navegador de parcelas).
- `src/app/(authed)/lancamentos/_lib/actions.ts` — novas actions de lote (reusar services; Prisma updateMany/deleteMany escopado por userId).
- `src/app/(authed)/lancamentos/_lib/loader.ts` — trazer campos da fixa (recorrencia/totalParcelas/parcelaInicioMonth) na linha/drawer (select leve).
- `src/app/(authed)/visao-geral/_lib/geracao-mensal.ts` — `parcelaNumero`/`mesFinal`/`formatarMesAno` (reusar).
- `src/components/ui/{checkbox,sheet}.tsx` — já existem.
- Verificação: build + vitest; soma dos selecionados e navegador de parcelas testados (puros); ações de lote escopadas por userId.
</code_context>

<deferred>
Tags/anexos no drawer; import/export; edição inline; Empresa; modo escuro.
</deferred>

---
*Phase: 19 — Seleção em massa + drawer de detalhes*
