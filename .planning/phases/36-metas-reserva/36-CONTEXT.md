# Phase 36 — Metas & Reserva (aportes/retiradas + reserva total + visual) — Context

**Gathered:** 2026-12-08
**Status:** Ready for planning (schema/migração já feitos)

<domain>
## Phase Boundary
Melhorar a tela **Metas** (`/metas`) no estilo Organizze — último item da fila [[fila-funcionalidades-organizze]]. App Casa-only, padrão Organiza+. Aprovado pelo usuário.

**JÁ FEITO pelo orquestrador (commit a6ad730):**
- Backup JSON. Migração **aditiva** `add_goal_movement` aplicada (dados intactos): modelo **`GoalMovement { goalId, userId, tipo (APORTE|RETIRADA), amountCents, date, note?, createdAt }`** + coluna **`icon`** (emoji opcional) em Goal + relação `movements`. `Goal.savedCents` = saldo cacheado.

**Falta (esta fase — SÓ app, sem mais schema):**
1. **Registrar aporte/retirada** (actions): criar GoalMovement + atualizar `savedCents` atomicamente (aporte soma, retirada subtrai). Escopo userId (IDOR). Retirada não deixa saldo negativo (valida amount ≤ savedCents; erro amigável).
2. **Card "Reserva total"** no topo de /metas: Σ savedCents (guardado) + Σ targetCents (metas) + barra geral + nº de metas.
3. **GoalCard repaginado** (visual): emoji/icon + nome + barra de progresso + **%** + guardado/meta + "guardar R$/mês até [data]" + selo "Concluída"; botões **Aportar** e **Retirar** (+ editar/excluir já existem).
4. **Dialog de aporte/retirada**: valor + data + nota opcional.
5. **Histórico** de movimentos da meta (ver aportes/retiradas — ex.: "ver histórico"/lista no card ou drawer).
6. (Visual) GoalSheet ganha campo `icon` (emoji) opcional ao criar/editar meta.

**Regra de negócio importante:** aportes/retiradas **NÃO viram Transaction** nem entram no "posso gastar" — Metas são caixinhas à parte (mantém o comportamento atual: MetasBloco é só acompanhamento, não subtrai do posso gastar).

**NÃO inclui (fora):** mais schema; vincular aporte a lançamento/cash flow; rendimento/juros da reserva; empresa; mudar o cálculo do posso gastar.
</domain>

<decisions>
## Implementation Decisions
- **savedCents = saldo cacheado.** aportarMeta/retirarMeta fazem, numa transação Prisma: cria GoalMovement + `update savedCents` (increment/decrement). Escopo userId. Retirada: validar `amount ≤ savedCents` (não negativar) com erro pt-BR. `revalidatePath('/metas')` (e /visao-geral se o MetasBloco mostra saldo).
- **Não backfill:** o histórico começa vazio; o savedCents atual é o saldo inicial (sem criar "saldo inicial" automático — evita escrita surpresa). (Usuário pode registrar um aporte "saldo inicial" manualmente se quiser.)
- **Reserva total:** componente/section no topo somando goals (guardado/meta/%); dado já disponível (loadContasFixasData traz goals com savedCents/targetCents). Se precisar dos movimentos, getGoalMovements(goalId, userId).
- **GoalCard:** reaproveitar o card atual (Fase 31) elevando: emoji (se houver icon), barra, %, selo Concluída, + dois botões Aportar/Retirar que abrem o dialog. Editar/excluir (GoalSheet/DeleteEntityDialog) mantidos.
- **Dialog aporte/retirada:** client, campos valor (máscara R$)/data (default hoje)/nota; chama a action; toast de sucesso (sonner já instalado) "Aporte registrado"/"Retirada registrada".
- **Histórico:** lista simples dos movimentos da meta (tipo, valor, data, nota) — no GoalSheet (aba/seção) ou um "ver histórico" no card (discrição). Excluir meta apaga movimentos em cascata (onDelete Cascade já no schema).
- **Visual Organiza+;** Inter; ≥44px; pt-BR; R$ 1.234,56; mês/data dd/mm/aaaa.

### Claude's Discretion
- Onde o histórico aparece (card expansível vs GoalSheet vs drawer); se o card de reserva total mostra % e/ou "faltam R$"; seletor de emoji (lista curta vs input); se retirada > saldo bloqueia ou avisa; densidade/layout; se aportar/retirar são botões ou menu.
</decisions>

<canonical_refs>
- Organizze não tem "Metas" (Investimentos é Open Finance, fora). Padrão: cartões/《reserva》no estilo Organiza+ das fases 27/29/31.
- `36-UI-SPEC.md`.
</canonical_refs>

<code_context>
- `prisma/schema.prisma` — GoalMovement + Goal.icon (JÁ feito). NÃO mudar schema.
- `src/app/(authed)/metas/page.tsx` — + card Reserva total; passa goals (+ movimentos se preciso).
- `src/app/(authed)/contas-fixas/_components/GoalCard.tsx` — repaginar + botões Aportar/Retirar.
- `src/app/(authed)/contas-fixas/_components/GoalSheet.tsx` — + campo icon (emoji); possível aba de histórico.
- `src/app/(authed)/contas-fixas/_lib/` (service/loader) — getGoalMovements; loadContasFixasData já traz goals. Novas actions aportarMeta/retirarMeta (+ schema zod).
- NOVOS componentes client: MovimentoMetaDialog (aporte/retirada), ReservaTotalCard, (opcional) HistoricoMeta. Reusa sonner (toast), format.ts.
- Verificação: build (sem turbopack) + vitest verdes; testes p/ lógica pura (ex.: cálculo da reserva total / validação de retirada ≤ saldo).
</code_context>

<deferred>
Vincular aporte a cash flow/lançamento; rendimento/juros; empresa; mais schema; "saldo inicial" automático.
</deferred>

---
*Phase: 36 — Metas & Reserva*
