# Phase 35 — UI-SPEC — UX do lançamento

**Status:** Approved (08/12/2026). Melhorias de UX no fluxo de lançamento, padrão Organiza+ (Inter, azul/off-white, toast no canto). Casa-only. ≥44px; pt-BR. Só app — sem mudança de schema/cálculo. Dependência nova: `sonner`.

## 1. Toasts de sucesso
- `sonner` + `<Toaster/>` no layout autenticado (canto; cores Organiza+: sucesso `--color-positive`, erro vermelho). Duração curta (~3s).
- Disparar após a action retornar sucesso, no client:
  - criar lançamento → "Lançamento adicionado"
  - editar → "Alterações salvas"
  - excluir → "Lançamento excluído"
  - marcar pago → "Marcado como pago"
- (Opcional/discrição) toast de erro quando a action falha.
- NÃO mudar as server actions/serviço — só disparar o toast onde já se trata o `success`.

## 2. "Salvar e criar outra" (fiel print 18)
- No modal de **novo** lançamento (não no editar): botão **secundário** ao lado do confirmar circular.
- Ao clicar: valida+salva (mesmo fluxo do salvar normal); no sucesso **mantém o modal aberto**, faz reset **preservando `type` e `date`** e limpando descrição/valor/categoria/tags/observação (status volta ao default), **foca a descrição** e dispara o toast "Lançamento adicionado".
- Reusa toda a validação/lógica existente (zod, categoria inline, tags). Em caso de erro, comporta-se como o salvar normal (mostra erro, mantém aberto).

## 3. Atalhos de teclado (fiel D/R, sem T)
- Em **/lancamentos**: `d`/`D` abre o modal de **Nova despesa** (tipo SAIDA); `r`/`R` abre **Nova receita** (tipo ENTRADA).
- **Guards:** ignora se o foco está em input/textarea/select/contentEditable, se já há modal/sheet aberto, ou se há modificador (ctrl/cmd/alt). Não interfere na digitação. Esc já fecha (Dialog).
- Abrir o TransactionSheet já com o tipo inicial correto (prop de tipo inicial no NewTransactionButton/TransactionSheet).

## Regras
- Casa-only; Inter; ≥44px; pt-BR; cores dos tokens (sem cor nova além do que o sonner herda). Toasts e atalhos são client. NÃO mudar schema/actions/serviço.
- Verificação: build (sem turbopack) + vitest verdes; se houver helper puro (ex.: "deve ignorar atalho?"), testar.

## Fora do contrato (builder)
- Posição/duração do toast; textos exatos; toast de erro ou não; rótulo do botão; atalho abrir modal central vs QuickAdd; dica visual dos atalhos; como passar o tipo inicial.

## Fora de escopo
- Anexos; Importação OFX/CSV; toasts fora do lançamento; Transferência; empresa; schema.
