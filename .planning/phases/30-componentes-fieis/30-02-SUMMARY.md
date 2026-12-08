---
phase: 30-componentes-fieis
plan: 02
subsystem: lancamentos
status: complete
tags: [ui, modal, dialog, fidelidade-visual, casa-only]
requires:
  - "30-01: SegmentedControl (componente reusado para Despesa|Receita)"
  - "@/components/ui/dialog (Dialog centralizado com X embutido)"
provides:
  - "Modal de lançamento fiel ao print 06: Dialog centralizado + segmented control Despesa|Receita + Valor/Data em grid + botão circular azul, com TODA a lógica atual preservada"
affects:
  - "src/app/(authed)/lancamentos/_components/TransactionSheet.tsx"
tech-stack:
  added: []
  patterns:
    - "Sheet lateral → Dialog centralizado (envelope único, responsivo)"
    - "Select de Tipo → SegmentedControl (azul no ativo)"
    - "Botão submit retangular → botão circular ✓ com aria-label e aria-busy"
key-files:
  created: []
  modified:
    - "src/app/(authed)/lancamentos/_components/TransactionSheet.tsx"
decisions:
  - "Rótulo do toggle mantido como 'Deixar em aberto (a pagar)' (não invertido para 'Lançamento pago') para preservar byte-a-byte o valor gravado em status (ligado = EM_ABERTO), conforme guarda do UI-SPEC/constraints."
  - "Segmento de Pró-labore removido da UI (empresa-only); mecanismo isProLabore/handleTipoChange/PRO_LABORE_SENTINEL/ramo no onSubmit preservado e inerte na Casa."
  - "Botão de excluir discreto em edição NÃO adicionado (opcional por discrição) — evita acoplar fluxo de exclusão novo ao modal; exclusão continua no drawer/DeleteDialog."
metrics:
  duration: "~10min"
  completed: "2026-12-08"
  tasks: 2
  files: 1
---

# Phase 30 Plan 02: Modal de lançamento (Dialog fiel ao print 06) Summary

Modal de lançamento migrado de Sheet lateral para Dialog centralizado fiel ao print 06 (segmented control Despesa|Receita em azul, Valor+Data em grid, botão circular ✓), preservando 100% da lógica de criar/editar/pró-labore/categoria inline/status/destaque.

## O que foi feito

### Task 1 — Envelope Sheet → Dialog centralizado
- Removidos os imports de `@/components/ui/sheet`; adicionados `Dialog`/`DialogContent`/`DialogHeader`/`DialogTitle` de `@/components/ui/dialog`.
- Os DOIS `SheetContent` (mobile `side="bottom"` + desktop `side="right"`) foram substituídos por UM único `DialogContent` centralizado e responsivo: `w-[calc(100vw-2rem)] max-w-md max-h-[90vh] overflow-y-auto` (ocupa quase a tela no mobile, caixa centralizada no desktop).
- Título condicional `{isEditing ? 'Editar lançamento' : 'Novo lançamento'}`; X embutido do próprio `DialogContent` (não foi adicionado X manual).
- Guarda de fechamento `!isPending` mantida no `onOpenChange`.
- Ramo `isPaired` (pró-labore read-only) também migrado para Dialog, preservando o aviso e o botão "Excluir pró-labore" (`deleteProLaboreAction(transaction.pairId)`).
- `SheetFormContent` passou a ser renderizado UMA vez dentro do `DialogContent`.

### Task 2 — Segmented control, grid Valor/Data e botão circular
- Bloco do `<Select>` de Tipo (com os SelectItem ENTRADA/SAIDA e o PRO_LABORE_SENTINEL) substituído por `<SegmentedControl options={[{value:'SAIDA',label:'Despesa'},{value:'ENTRADA',label:'Receita'}]} value={displayTipoValue} onChange={...setValue('type',...)} ariaLabel="Tipo do lançamento" />`.
- Valor e Data envolvidos num `<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">`, com Valor à esquerda e Data à direita (fiel ao print 06); Descrição movida para cima em largura total.
- Botão submit retangular trocado por botão **circular** azul (`rounded-full bg-casa text-white`, `h-14 w-14 min-h-[44px] min-w-[44px]`) centralizado (`flex justify-center`), com ícone `Check` de `lucide-react`, `aria-label` dinâmico (Salvando…/Salvar lançamento/Salvar alterações/Registrar Pró-labore) e `aria-busy`/`disabled`.

## O que foi PRESERVADO (byte-a-byte no que grava)
- `useForm<...>({ resolver: zodResolver(transactionSchema), defaultValues: {...} })` inalterado.
- `onSubmit` completo: ramo pró-labore (`createProLaboreAction`), criar (`createTransactionAction`) e editar (`updateTransactionAction`); `setError('root', …)`.
- Destaque `?novo=<id>` via `URLSearchParams` preservando os demais params (aba/month/empresaId) com `router.push`.
- Categoria inline: `handleCategoryChange`/`handleAddCategory`/`NEW_CATEGORY_SENTINEL`/`createCategoryAction` e o input inline intactos.
- Status/vencimento: toggle `status` (checked = EM_ABERTO) + campo Vencimento quando EM_ABERTO; rótulo "Deixar em aberto" mantido para não alterar o valor gravado.
- Mecanismo pró-labore: `isProLabore`, `handleTipoChange`, `PRO_LABORE_SENTINEL`, `displayTipoValue`, condicionais `{!isProLabore && (…)}` — preservados e inertes na Casa (`empresaIdContexto === null`).
- Contrato de props de `TransactionSheet` inalterado: `{ open, onClose, transaction, categories, empresaIdContexto }`. Chamadores (NewTransactionButton, TransactionDrawer→editar) não precisam de ajuste.
- Nenhuma assinatura de action, schema, cálculo ou dado gravado mudou.

## Deviations from Plan
None — plano executado exatamente como escrito. (Botão de excluir em edição e troca de ícone por spinner em "Salvando…" eram opcionais e por discrição NÃO foram adicionados, para não introduzir lógica nova.)

## Verification
- `npx vitest run`: **430 passed (37 arquivos)** — testes de `_lib` (schema/valor/selo/parcela/seleção/service) intactos.
- `npm run build`: **verde** (sem erro de tipo/import/variável não usada; imports de `@/components/ui/sheet` removidos; `/lancamentos` compila em 55.7 kB).
- Grep gates (todos ✓): DialogContent=5 (≥1); SheetContent/side=0 (==0); SegmentedControl=2 (≥1); rounded-full=1 (≥1); bg-casa=1 (≥1); grid-cols-2=1 (≥1); actions=8 (≥4); 'novo'=1 (≥1); zodResolver=1 (≥1); emerald|green-[0-9]=0 (==0).

## Commits
- `955c30a`: feat(30-02): modal de lançamento em Dialog fiel ao print 06

## Observações para o checkpoint visual humano (comparar com print 06)
- O print 06 mostra 3 abas (Despesa|Receita|**Transferência**) e um check **verde**; o nosso é Casa-only → apenas **Despesa|Receita** e check **azul** (`bg-casa`), por desenho.
- O print 06 rotula o toggle "Lançamento pago" (ligado). O nosso mantém "Deixar em aberto (a pagar)" com o significado invertido no texto mas o **mesmo dado gravado** (ligado = EM_ABERTO) — decisão deliberada para não mudar `status`. Se o humano preferir o rótulo "Lançamento pago", isso exigiria inverter a lógica do checked (fora do escopo seguro desta fatia).
- O print 06 tem "Conta/Cartão (BTG)" e ícones extras (repetir/comentário/anexo/tag) e um botão de excluir à esquerda — todos **fora de escopo** (Casa-only, sem Conta/Cartão/Tags/Anexos). Esperado não aparecerem.
- Pontos a confirmar visualmente: (1) modal abre centralizado, não desliza da lateral; (2) segmented azul no ativo e migra ao clicar Receita; (3) Valor e Data lado a lado no desktop; (4) "+ Nova categoria…" inline seleciona a nova categoria; (5) toggle em aberto revela Vencimento; (6) botão circular ≥44px salva e destaca a linha nova (?novo); (7) editar abre pré-preenchido; (8) pró-labore pareado mostra read-only + "Excluir pró-labore".

## Self-Check: PASSED
- FOUND: src/app/(authed)/lancamentos/_components/TransactionSheet.tsx
- FOUND: commit 955c30a
