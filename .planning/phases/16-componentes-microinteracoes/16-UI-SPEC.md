# Phase 16 — UI-SPEC (design contract)

**Status:** Approved (01/12/2026). Fonte: `GUIA-VISUAL-UI.md` §4 + §6. Só FORMA + microinterações; nenhuma cor nova (usa tokens existentes); sem mudança de lógica/dado. Mobile-first; ≥44px; pt-BR.

## 1. Lista de lançamentos em cartão único (print 21) — VIS-03

- `TransactionList` envolve tudo num **cartão** (`rounded-card`, `bg-card`, sem sombra).
- **Cabeçalho** do cartão: título/contexto (reaproveitar o existente).
- **Subcabeçalho por data**: cada grupo de dia abre com uma linha fina — data pequena em `--color-text-secondary`; **"Hoje"** destacado. Agrupamento é cálculo puro sobre os lançamentos já carregados.
- **Linha** (`TransactionRow`): [ícone redondo de categoria] · descrição · (conta/contexto) · valor à direita · ações. Mantém o selo "A pagar/A receber" e o botão "marcar pago" já existentes.
- **Ícone redondo de categoria:** `rounded-full`, ~32–40px, fundo `--color-empresa-<cor>-light` + glifo lucide em `--color-empresa-<cor>`, cor escolhida deterministicamente pelo `categoryId` (hash → verde/roxo/rosa/âmbar/cinza, já no `@theme`). Sem cor nova, sem schema.
- **Rodapé de totais** no mesmo cartão: `Saldo` (Σ PAGO) e `Previsto` (Σ pago + em aberto), rótulo cinza + valor em destaque, alinhados à direita. Valores em R$ 1.234,56 (fonte mono).

> Fronteira: a **Fase 17** adiciona a barra de filtros/busca acima da lista e refina a semântica; a Fase 16 entrega o cartão único + agrupamento + ícones + rodapé prontos.

## 2. Segmented control + controles de formulário — VIS-03

- `tabs.tsx`: trilho em `--color-bg`/`bg-muted` com `rounded-control`; aba ativa em cartão (`bg-card`/`bg-background`) com `rounded-item`. Aplica às abas do hub Lançamentos (Lançamentos/Contas fixas/Limites).
- `ui/button`, `ui/input`: `rounded-control` (12px), `min-h-[44px]` mantido; foco com anel/borda da cor do contexto.
- Chips: `rounded-full`. Selos (`ui/badge`, StatusPill, "A pagar/A receber"): `rounded-badge`/`rounded-full`, texto curto.
- NÃO converter o seletor de Tipo (Entrada/Saída/Pró-labore) em abas — permanece Select.

## 3. Microinterações — VIS-04

- **Destaque do item recém-criado:** ao criar um lançamento, a linha nova pisca por ~1–2s na cor-clara do contexto (`bg-casa-light` na Casa, `bg-empresa-light` na Empresa) e volta ao normal. Sem cor nova (nada de amarelo). Mecanismo à discrição (id mais recente + classe transitória/animação CSS).
- **Transições:** `transition-colors`/`transition-all` suaves em cartões, linhas e botões (hover/foco). Sutil, nunca chamativo.
- **Tooltips:** adicionar `components/ui/tooltip.tsx` (shadcn/Radix) e envolver **todos os botões só-ícone** (editar, excluir, marcar pago, etc.) com um rótulo curto pt-BR.

## Regras (invioláveis)
- Nenhuma cor/fonte nova; só tokens existentes (inclui a paleta `--color-empresa-*` para ícones de categoria).
- ≥44px em botões/campos/itens tocáveis; pt-BR (R$ 1.234,56, dd/mm/aaaa).
- Nenhuma mudança de lógica, cálculo ("posso gastar"/chips), dado ou separação Casa/Empresa.
- `npm run build` + `npx vitest run` verdes; testes de lógica inalterados.

## Fora do contrato (discrição do builder)
- Glifo lucide por categoria; hash id→cor; layout fino do cabeçalho/rodapé; duração/curva da animação; se instala `@radix-ui/react-tooltip`.

## Fora de escopo
Filtros/busca, seleção em lote, lançamento rápido, drawer, modo escuro → fases seguintes. Conversão do seletor de Tipo em abas.
