# Phase 35 — UX do lançamento (toasts, salvar e criar outra, atalhos) — Context

**Gathered:** 2026-12-08
**Status:** Ready for planning

<domain>
## Phase Boundary
Melhorias de UX no fluxo de lançamento, no estilo Organizze (2ª da fila [[fila-funcionalidades-organizze]], parte "UX miúda"). App Casa-only, padrão Organiza+. Só app — nenhuma mudança de schema/cálculo. Aprovado ("pode seguir").

**3 partes coesas:**
1. **Toasts de sucesso** (padrão "toast no canto" do GUIA): feedback ao **criar / editar / excluir / marcar pago** um lançamento. Mensagens pt-BR curtas ("Lançamento adicionado", "Alterações salvas", "Lançamento excluído", "Marcado como pago"). Toast de erro opcional quando a action falha.
2. **"Salvar e criar outra"** (fiel ao print 18 do Organizze): botão secundário no modal de **novo** lançamento que salva e **mantém o modal aberto**, zerando descrição/valor/categoria/tags mas **preservando o tipo e a data** (fluxo de lançar vários seguidos), foco volta pra descrição, + toast de sucesso. Só no modo criar (não editar).
3. **Atalhos de teclado** (fiel ao Organizze D/R/T): em **/lancamentos**, **D** abre "Nova despesa", **R** abre "Nova receita". SEM "T" (não há Transferência — Casa-only). Ignora quando o foco está em input/textarea/select ou com modal aberto; Esc já fecha o modal (Dialog).

**Dependência nova:** `sonner` (toast padrão shadcn/Next, ~5KB) + `<Toaster/>` no layout autenticado, estilizado Organiza+.

**NÃO inclui (fora):** Anexos e Importação (próximas fases da fila); mudança de schema/cálculo; toasts fora do fluxo de lançamento (podem vir depois); Transferência; empresa.
</domain>

<decisions>
## Implementation Decisions
- **Toast = sonner.** Instalar `sonner`; `<Toaster />` no `(authed)/layout.tsx` (posição canto — top-right desktop / seguro no mobile), cores Organiza+ (sucesso verde `--color-positive`, erro vermelho). Helper fino se precisar padronizar.
- **Disparo dos toasts:** nos pontos que JÁ chamam as actions com sucesso — TransactionSheet (criar/editar), TransactionDrawer/DeleteDialog (excluir), marcarPago (Row/Drawer). Toast no client, após a action retornar success. NÃO mudar as actions/serviço.
- **"Salvar e criar outra":** no TransactionSheet (modo criar): botão secundário ao lado do confirmar circular. Ao clicar: roda o mesmo onSubmit; no sucesso, **não fecha** — faz `reset` preservando `type` e `date` atuais (zera description/amount/category/tags/notes/status→default), foca a descrição, dispara toast. Reusa toda a lógica/validação existente. (O destaque `?novo` não se aplica aqui; discrição.)
- **Atalhos:** hook/listener client na página de Lançamentos (ou num wrapper client) que escuta `keydown` global: `d`/`D` → abre modal novo com tipo SAIDA; `r`/`R` → tipo ENTRADA. Guard: ignora se `event.target` é input/textarea/select/contentEditable, se há modais abertos, ou com meta/ctrl/alt. Acessível (não captura quando digitando). Reusa o NewTransactionButton/TransactionSheet (abrir com tipo inicial).
- **Casa-only; Inter; ≥44px; pt-BR.**

### Claude's Discretion
- Posição/duração exatas do toast; texto exato das mensagens; se há toast de erro; rótulo do botão ("Salvar e criar outra" vs "Salvar e novo"); se os atalhos abrem o modal central ou o QuickAdd; se adiciona dica visual dos atalhos; como abrir o modal já com o tipo (prop vs estado).
</decisions>

<canonical_refs>
- Organizze: print 18 (toast + form mantido "Salvar e criar outra"), §2.1/§2.4 atalhos D/R/T. `docs/research/2026-12-01-organizze-mapeamento/MAPEAMENTO-ORGANIZZE.md`.
- GUIA-VISUAL-UI §(feedback): "toast no canto".
- `35-UI-SPEC.md`.
</canonical_refs>

<code_context>
- `package.json` — + sonner.
- `src/app/(authed)/layout.tsx` — `<Toaster/>` (client — pode precisar de um wrapper 'use client' se o layout é server).
- `src/app/(authed)/lancamentos/_components/TransactionSheet.tsx` — toast ao salvar/editar + botão "Salvar e criar outra" (modo criar) com reset parcial.
- `src/app/(authed)/lancamentos/_components/TransactionDrawer.tsx` + `DeleteDialog.tsx` — toast ao excluir / marcar pago.
- `src/app/(authed)/lancamentos/_components/TransactionRow.tsx` — toast ao marcar pago em 1 clique (se aplicável).
- Novo: hook/componente client de atalhos (ex.: `AtalhosLancamento.tsx`) montado em `lancamentos/page.tsx` + abrir TransactionSheet com tipo inicial (prop em NewTransactionButton/TransactionSheet).
- Verificação: build (sem turbopack) + vitest verdes. (Toasts/atalhos são UI; se houver lógica pura — ex.: guard de "deve ignorar atalho" — testar.)
</code_context>

<deferred>
Anexos; Importação OFX/CSV; toasts fora do lançamento; Transferência; empresa; schema.
</deferred>

---
*Phase: 35 — UX do lançamento*
