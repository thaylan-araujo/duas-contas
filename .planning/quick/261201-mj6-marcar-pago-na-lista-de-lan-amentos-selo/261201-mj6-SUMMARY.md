---
phase: quick-261201-mj6
plan: 01
subsystem: lancamentos
status: complete
tags: [lancamentos, marcar-pago, selo, reuso-fase-10]
requires:
  - "marcarPagoAction (Fase 10)"
  - "MarcarPagoDialog (Fase 10)"
  - "StatusPill visual EM_ABERTO (Fase 10)"
provides:
  - "Selo por tipo + vencimento + botão 'marcar pago' de um toque na lista de Lançamentos"
  - "seloEmAberto(type) — helper puro do rótulo do selo"
  - "marcarPagoAction revalidando /lancamentos"
affects:
  - "src/app/(authed)/lancamentos"
  - "src/app/(authed)/visao-geral/_lib/actions.ts"
tech-stack:
  added: []
  patterns:
    - "Rótulo do selo por TIPO fica em helper puro (seloEmAberto), testável em node, sem tocar StatusPill (que rotula por STATUS e é usado pelo bloco Contas fixas)"
    - "Decisão de linha espelha ContasFixasBloco: isVariableAmount && EM_ABERTO → MarcarPagoDialog; senão quita direto via marcarPagoAction"
key-files:
  created:
    - "src/app/(authed)/lancamentos/_lib/selo.ts"
    - "src/app/(authed)/lancamentos/_lib/selo.test.ts"
    - "src/app/(authed)/visao-geral/_lib/actions.test.ts"
  modified:
    - "src/app/(authed)/visao-geral/_lib/actions.ts"
    - "src/app/(authed)/lancamentos/_lib/loader.ts"
    - "src/app/(authed)/lancamentos/_components/TransactionList.tsx"
    - "src/app/(authed)/lancamentos/_components/TransactionRow.tsx"
decisions:
  - "Selo por tipo renderizado na própria TransactionRow (pílula âmbar, mesmo visual do EM_ABERTO), sem alterar StatusPill — evita quebrar o bloco Contas fixas"
  - "Linhas PAGO na lista: sem selo e sem vencimento (lista limpa, por design); só editar/excluir"
  - "Loader mantém include (não select) e só acrescenta fixedAccount.isVariableAmount — campos escalares status/dueDate/estimatedCents já vinham por padrão"
metrics:
  duration: "~3 min"
  completed: "2026-12-01"
  tasks: 3
  files: 7
---

# Quick Task 261201-mj6: Marcar pago na lista de Lançamentos (selo) — Summary

Lançamentos EM_ABERTO agora aparecem com selo por tipo ("A pagar" para SAÍDA, "A receber" para ENTRADA) + "Vence dd/mm/aaaa" quando há vencimento, e um botão "Marcar pago" de um toque (≥44px) na própria linha — reusando verbatim os três artefatos da Fase 10 (marcarPagoAction, MarcarPagoDialog, visual do EM_ABERTO), sem nenhuma lógica duplicada.

## O que mudou

**Task 1 — Action + helper (TDD, commit b9ff6c4)**
- `marcarPagoAction` passou a revalidar também `'/lancamentos'` no caminho de sucesso (ao lado de `/visao-geral` e `/planejamento` já existentes). Assinatura, validação de `id` e tratamento de erros intactos.
- Novo helper puro `seloEmAberto(type)` + constantes `SELO_A_PAGAR`/`SELO_A_RECEBER`: SAÍDA → "A pagar", ENTRADA → "A receber". Módulo TS puro (sem React/JSX) para rodar no ambiente `node` do vitest.
- Testes: `selo.test.ts` (dois ramos) e `actions.test.ts` (sucesso revalida `/lancamentos` + mantém as demais; erro conhecido vira `{ success:false, error }`; id vazio rejeitado sem chamar o service). Padrão de mock espelhando `service.test.ts` (prisma via `vi.hoisted`, supabase getUser, `next/cache`).

**Task 2 — Loader + tipo (commit d53e0ce)**
- `getTransactions` amplia o `include` com `fixedAccount: { select: { isVariableAmount: true } }` (mantendo `category: true`). Campos escalares `status`/`dueDate`/`estimatedCents` já vinham por padrão (não há `select` restringindo).
- `TransactionWithCategory` em `TransactionList` ganhou `status`, `dueDate`, `estimatedCents`, `fixedAccount`.

**Task 3 — TransactionRow (commit ed97916)**
- Selo âmbar por tipo + vencimento renderizados nos dois layouts (mobile no bloco de metadados; desktop na célula de Descrição), só quando `status === 'EM_ABERTO'`.
- Botão "Marcar pago" (ícone Check + texto, `min-h-[44px]`, `aria-busy`/`disabled` no pending) só em linhas EM_ABERTO; nos dois layouts com `e.stopPropagation()` para não abrir o Sheet de edição.
- Decisão de um toque: `ehADefinir` (fixa `isVariableAmount` + EM_ABERTO) → abre `MarcarPagoDialog`; senão → `startTransition(() => marcarPagoAction(id))` quita direto.
- Linhas PAGO inalteradas: só editar/excluir, sem selo/vencimento/botão.

## Separação Casa/Empresa

Nada foi alterado no cálculo "posso gastar"/chips, no bloco Contas fixas, nem em `StatusPill.tsx`. O selo/botão valem nos dois contextos pelo `status` do lançamento; a ownership continua garantida no service (`findFirst({ id, userId })` da Fase 10), que este plano reusa sem tocar.

## Deviations from Plan

None — plano executado exatamente como escrito.

## Threat surface

Nenhuma nova superfície. T-mj6-01 (IDOR) e T-mj6-02 (tampering de valor) permanecem mitigados no service da Fase 10; este plano só adiciona `revalidatePath` e reusa action/dialog. Nenhum pacote novo instalado.

## Known Stubs

None.

## Verificação (como testar)

Na lista de Lançamentos: um lançamento EM_ABERTO de SAÍDA mostra "A pagar" + vencimento; de ENTRADA mostra "A receber"; o botão "Marcar pago" aparece só nessas linhas; tocar num lançamento comum quita e a lista atualiza sozinha; num "a definir" abre o dialog pedindo o valor. Bloco Contas fixas e "posso gastar" inalterados.

- `npx vitest run`: 304 passed (27 arquivos).
- `npm run build`: PASS.
- `npx tsc --noEmit`: limpo.

## Self-Check: PASSED

- Arquivos criados: selo.ts, selo.test.ts, actions.test.ts — FOUND
- Commits b9ff6c4, d53e0ce, ed97916 — FOUND
