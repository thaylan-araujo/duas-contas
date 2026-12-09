# Phase 36 — UI-SPEC — Metas & Reserva

**Status:** Approved (08/12/2026). Feature nova no padrão Organiza+ (cards, azul/off-white, Inter). Casa-only. ≥44px; pt-BR; R$ 1.234,56. **Schema/migração já aplicados** (GoalMovement + Goal.icon); esta fase é SÓ app. Aportes/retiradas NÃO viram lançamento nem mexem no "posso gastar".

## 1. Card "Reserva total" (topo de /metas)
- Section no padrão card: **Σ guardado** (soma dos savedCents, destaque azul), **Σ metas** (soma targetCents), **barra geral** de progresso + **%**, e nº de metas. (Opcional: "faltam R$ X".)

## 2. GoalCard repaginado
- **Emoji/icon** da meta (quando houver) + **nome** + selo "Concluída" (100%).
- **Guardado / meta** (rótulo cinza + valor mono) + **barra de progresso** (azul; verde quando concluída; tracejada sem meta) + **%**.
- "Guardar R$/mês até [mês/ano]" (mantém computeGoalMonthly).
- Botões **Aportar** e **Retirar** (≥44px) + editar/excluir (ícone no hover, já existem).

## 3. Dialog de aporte/retirada (MovimentoMetaDialog)
- Client: **valor** (máscara R$), **data** (default hoje), **nota** (opcional). Confirmar → action aportarMeta/retirarMeta → **toast** ("Aporte registrado"/"Retirada registrada", sonner).
- **Retirada**: não deixar saldo negativo — valida `valor ≤ saldo` com erro amigável pt-BR.

## 4. Histórico de movimentos
- Lista dos movimentos da meta (tipo aporte/retirada + valor + data + nota), do mais recente ao mais antigo. Local à discrição (card expansível / GoalSheet / drawer). Estado vazio pt-BR.

## 5. Criar/editar meta (GoalSheet)
- Campo **emoji/icon** opcional (além de nome/meta/prazo já existentes). Sem mudar a lógica atual.

## Regras
- `savedCents` = saldo cacheado; aportarMeta/retirarMeta atualizam movimento + saldo **atomicamente**, escopo userId (IDOR). Aportes/retiradas **não** criam Transaction nem afetam posso gastar. revalidatePath('/metas').
- Organiza+; Inter; ≥44px; pt-BR; R$ 1.234,56; mês/data dd/mm/aaaa. Reusa GoalSheet/DeleteEntityDialog/computeGoalMonthly + sonner + format.ts. NÃO mudar schema.
- Verificação: build (sem turbopack) + vitest verdes; testar lógica pura (reserva total / validação retirada ≤ saldo).

## Fora do contrato (builder)
- Local do histórico; % e/ou "faltam R$" no card de reserva; seletor de emoji; retirada > saldo bloqueia vs avisa; densidade; aportar/retirar botões vs menu.

## Fora de escopo
- Vincular aporte a cash flow/lançamento; rendimento/juros; empresa; mais schema; "saldo inicial" automático.
