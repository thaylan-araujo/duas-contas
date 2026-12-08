---
quick_id: 261208-ief
type: quick
subsystem: visao-geral
status: complete
tags: [ui, visao-geral, contas-fixas, dialog, readonly]
key-files:
  modified:
    - src/app/(authed)/visao-geral/_components/ContasFixasBloco.tsx
decisions:
  - "Título do modal: 'Contas fixas do mês' (consistente com o cabeçalho do card)."
  - "PREVIEW = 4 contas inline; 'Ver todas (N)' só aparece quando linhas.length > 4."
metrics:
  tasks: 1
  files: 1
---

# Quick 261208-ief: Contas fixas na Visão Geral — prévia + "Ver todas" em modal

Card de Contas fixas da Visão Geral agora mostra só uma prévia de 4 contas inline e, quando há mais, um botão "Ver todas (N)" que abre um Dialog rolável com a lista completa — puro visual, sem tocar em dado/cálculo/schema.

## O que foi feito

- Extraí o markup do `<li>` de cada linha para um helper interno `renderLinha(l)` dentro do componente — o MESMO render é usado na prévia e no modal, sem duplicar markup nem alterar conteúdo/estilo da linha.
- Defini `const PREVIEW = 4`. O `<ul>` inline agora mapeia apenas `linhas.slice(0, PREVIEW)`.
- Quando `linhas.length > PREVIEW`, um botão discreto "Ver todas (N)" (`min-h-[44px]`, largura total) abre o Dialog. Estado via `useState` (`verTodas`).
- Reusei `@/components/ui/dialog`: `Dialog` + `DialogContent` + `DialogHeader` + `DialogTitle` com título "Contas fixas do mês"; corpo é a lista COMPLETA (`linhas.map(renderLinha)`) dentro de `<ul>` com `max-h-[70vh] overflow-y-auto`.
- Preservado tudo que já existia: cabeçalho, total/em aberto, estados vazios, "Tudo pago ✓", "gerar contas do mês" (só `!readOnly`), "marcar pago"/`MarcarPagoDialog` (só `!readOnly`). No modo readOnly da Visão Geral o modal também fica só leitura (o helper reusa a mesma guarda `!readOnly` para os controles de mutação).
- pt-BR mantido; nenhum pacote novo; nenhuma mudança em dado/cálculo.

## Como testar

- Visão Geral → card "Contas fixas": com mais de 4 contas, no máximo 4 linhas aparecem inline e surge "Ver todas (N)". Clicar abre o modal com a lista completa rolável. Com 4 ou menos, nenhum botão extra e nenhuma mudança visível.
- Nenhum valor/total/status muda — só a apresentação.

## Deviations from Plan

None - plan executed exactly as written.

## Verification

- `npx vitest run`: 430 passed (37 arquivos).
- `npm run build`: sucesso (18/18 páginas, `/visao-geral` compila).
- `grep "Ver todas"` e `grep "Dialog"` no componente: OK.

## Self-Check: PASSED

- FOUND: src/app/(authed)/visao-geral/_components/ContasFixasBloco.tsx (modificado)
