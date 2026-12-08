# Phase 18 — UI-SPEC (design contract)

**Status:** Approved (07/12/2026). Casa-only. Mobile-first (PWA); ≥44px; pt-BR (R$ 1.234,56, dd/mm/aaaa). Reusa a cara nova das Fases 15/16.

## FAB (botão flutuante)
- "+" flutuante no **canto inferior direito**, acima do BottomNav no mobile; ≥44px (ideal 56px), cor do contexto Casa (`--color-casa`), ícone branco, `rounded-full`, sombra leve (é elemento flutuante). Tooltip "Lançamento rápido" no desktop.
- Abre o **QuickAddSheet**. aria-label pt-BR.

## QuickAddSheet (lançamento rápido)
- Sheet/modal enxuto com a forma nova (cantos, sem sombra interna). Título "Lançamento rápido".
- **Foco automático no campo Valor** ao abrir.
- Campos visíveis:
  1. **Valor** — obrigatório, grande, `inputmode="decimal"`, máscara R$ (reusa `parseBRLInput`). É o foco.
  2. **Descrição** (estabelecimento) — ao digitar, dispara a **sugestão de categoria** (memória por histórico).
  3. **Categoria** — obrigatória, **pré-selecionada** pela sugestão (editável); lista categorias da Casa.
  4. **Tipo** — SAÍDA default, com alternância rápida pra ENTRADA (segmented/toggle ≥44px).
  5. **Data** — default hoje (editável, dd/mm/aaaa).
- "Mais opções" (opcional, fechado): observação/status — discrição do builder. Nasce PAGO por padrão.
- **Rodapé:** dois botões ≥44px — **"Salvar"** (salva e fecha) e **"Salvar e criar outra"** (salva, limpa valor+descrição+categoria, mantém a data, foco volta pro Valor). Toast/realce de sucesso reusando o que já existe (destaque do item novo — Fase 16).

## Memória por estabelecimento (sem IA)
- Ao digitar a descrição, a categoria mais usada para aquele texto no histórico é sugerida (pré-seleciona a categoria). Função pura, testável. Nunca "trava" a escolha — o usuário pode trocar.
- Entre lançamentos (salvar e criar outra), a categoria é **sempre limpa** e re-sugerida pela nova descrição (não herda).

## Atalhos (desktop)
- Tecla para abrir o rápido (ex.: `N`), `Enter` salva, `Shift+Enter` salva-e-cria-outra. Não interferir na digitação dentro de inputs além do esperado.

## Regras
- Só **valor + categoria** obrigatórios. Casa-only (`empresaId: null`). Reusa `createTransactionAction`/`transactionSchema`. Nenhuma mudança no "posso gastar"/cálculos; sem schema novo.

## Fora do contrato (builder)
- FAB global vs só Lançamentos/Visão Geral; existência do "Mais opções"; atalhos exatos; janela do histórico; visual da alternância SAÍDA/ENTRADA.

## Fora de escopo
Seleção em lote, drawer (Fase 19); teclado-calculadora; chips de recorrentes; Empresa.
