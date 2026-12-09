---
phase: 35-ux-lancamento
plan: 01
subsystem: lancamentos
status: complete
tags: [ux, toast, sonner, feedback]
requires:
  - "layout autenticado (shell) existente"
  - "ramos result.success já tratados em TransactionSheet/DeleteDialog/marcarPagoAction"
provides:
  - "feedback de sucesso via toast (sonner) nos 4 pontos do fluxo de lançamento"
  - "ToasterProvider montado no shell autenticado"
affects:
  - "TransactionSheet, DeleteDialog, TransactionDrawer, TransactionRow"
tech-stack:
  added:
    - "sonner ^2.0.8"
  patterns:
    - "wrapper 'use client' (ToasterProvider) para montar componente client em Server Component async"
    - "toast disparado no client somente após result.success (actions intocadas)"
key-files:
  created:
    - "src/app/(authed)/_components/ToasterProvider.tsx"
  modified:
    - "package.json"
    - "src/app/(authed)/layout.tsx"
    - "src/app/(authed)/lancamentos/_components/TransactionSheet.tsx"
    - "src/app/(authed)/lancamentos/_components/DeleteDialog.tsx"
    - "src/app/(authed)/lancamentos/_components/TransactionDrawer.tsx"
    - "src/app/(authed)/lancamentos/_components/TransactionRow.tsx"
decisions:
  - "Toast de sucesso em verde Organiza+ via classNames.success com !bg-[var(--color-positive)] — sem cor nova fora dos tokens"
  - "Mensagem criar/editar unificada em ternário toast.success(isEditing ? 'Alterações salvas' : 'Lançamento adicionado') — ambas as mensagens pt-BR presentes"
  - "Toast de erro não adicionado (opcional no contrato); discrição"
metrics:
  duration: "~6 min"
  completed: "2026-12-08"
  tasks: 2
  files: 6
requirements:
  - UXL-01
---

# Phase 35 Plan 01: Toasts de sucesso no fluxo de lançamento — Summary

Instala `sonner`, monta o `<Toaster/>` no shell autenticado (via wrapper 'use client' `ToasterProvider`) com cores Organiza+ (sucesso verde `--color-positive`, erro vermelho do `richColors`), e dispara toasts de sucesso curtos (~3s, canto superior direito) nos quatro pontos do fluxo que já tratam `result.success`: criar, editar, excluir e marcar pago. Nenhuma server action, serviço ou cálculo foi tocado — o toast é 100% client, após o success. Implementa UXL-01.

## O que foi feito

### Task 1 — sonner + ToasterProvider no shell
- `npm install sonner` (entrou em `dependencies`, `^2.0.8`).
- `ToasterProvider.tsx` ('use client'): renderiza `<Toaster position="top-right" richColors duration={3000} />` com `toastOptions.classNames.success` pintando o sucesso em `--color-positive` (verde Organiza+). O erro herda o vermelho padrão do `richColors`.
- O layout autenticado (Server Component async) importa e monta `<ToasterProvider/>` uma vez no shell, ao lado do `<QuickAddFab/>`. RSC pode renderizar Client Components, por isso o wrapper fino é válido.

### Task 2 — toasts de sucesso nos 4 pontos
- **TransactionSheet** (`onSubmit`, ramo comum): dentro de `if (result.success)`, `toast.success(isEditing ? 'Alterações salvas' : 'Lançamento adicionado')`. Ramo pró-labore (empresa-only, inerte na Casa) NÃO tocado; o `router.push(...?novo=)` segue igual.
- **DeleteDialog** (`handleConfirm`, dentro de `if (result.success)`): `toast.success('Lançamento excluído')`.
- **TransactionDrawer** (`handleMarcarPago`, ramo comum): captura o retorno de `marcarPagoAction` e dispara `toast.success('Marcado como pago')` apenas quando `result.success`. Ramo "a definir" (MarcarPagoDialog) intocado.
- **TransactionRow** (`handleMarcarPago`, ramo comum): mesma lógica. Ramo "a definir" intocado.

## Verificação

- `npm run build` (sem turbopack) — verde.
- `npx vitest run` — 40 arquivos, 473 testes, todos verdes.
- Conferência manual pendente do usuário: criar/editar/excluir/marcar pago mostra o toast correspondente no canto, verde, some em ~3s.

## Deviations from Plan

Nenhuma mudança de lógica. Uma observação sobre a verificação automatizada do plano:

- A grep de verificação da Task 2 esperava `toast.success('Lançamento adicionado')` e `toast.success('Alterações salvas')` como strings literais isoladas. A própria instrução `<action>` do plano pede a forma em ternário `toast.success(isEditing ? 'Alterações salvas' : 'Lançamento adicionado')`, que foi a implementada — ambas as mensagens pt-BR exatas estão presentes. Conflito interno do plano (grep vs. action); seguida a action. Não é desvio de comportamento.

## Known Stubs

Nenhum.

## Threat Flags

Nenhuma superfície de segurança nova. `sonner` é o pacote de toast oficial do ecossistema shadcn/Next (legítimo); mensagens são textos fixos pt-BR sem PII.

## Self-Check: PASSED
- src/app/(authed)/_components/ToasterProvider.tsx — FOUND
- commit 01ab1f1 (Task 1) — FOUND
- commit 4a6d46e (Task 2) — FOUND
- build verde, vitest 473/473 verde
