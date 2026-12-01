# Phase 15 — UI-SPEC (design contract)

**Status:** Approved (01/12/2026). Fonte autoritativa: `docs/research/2026-12-01-organizze-mapeamento/GUIA-VISUAL-UI.md` §6. Só FORMA — nenhuma cor/fonte muda. Mobile-first; ≥44px; pt-BR (R$ 1.234,56, dd/mm/aaaa).

## Tokens de forma (adicionar ao `@theme` de `globals.css`)

```css
@theme inline {
  /* ... tokens de cor/fonte existentes INTACTOS ... */
  --radius-card: 24px;     /* cartões → rounded-card */
  --radius-sidebar: 28px;  /* menu lateral flutuante */
  --radius-item: 14px;     /* item de menu / botão-ícone */
  --radius-control: 12px;  /* botões e campos */
  --radius-badge: 8px;     /* selos pequenos */
}
```
- Pílulas/chips/toggles/avatar: `rounded-full` (já existe). Sem token de cor novo.
- Espaçamento: cartões com padding 32px (`p-8`) → 40px em `lg` (`lg:p-10`); gap entre cartões 16px (`gap-4`). Builder pode usar vars próprias `--space-card`/`--space-card-gap` se preferir.

## De-para (papel visual → token do Duas Contas) — sem cor nova

| Papel | Usar |
|---|---|
| Fundo da página | `--color-bg` (existente) |
| Cartão / menu lateral | `--color-card` (existente) |
| Bordas/divisórias/trilhos | `--color-border` (existente) |
| Ação / ativo / foco | `--color-casa` na Casa, `--color-empresa` na Empresa (existentes) |
| "Tinta clara" (item ativo, selo) | `--color-casa-light` / `--color-empresa-light` (existentes) |

## Layout (VIS-02)

- **Menu lateral** (`Sidebar.tsx`): cartão flutuante — margem ao redor (ex.: `m-3`/`m-4`), `rounded-sidebar`, **sem `border-r`**, altura total descontada a margem, `overflow-y-auto`. Item ativo em tinta clara do contexto com `rounded-item`; itens com padding confortável, alvo ≥44px.
- **Barra superior** (`layout.tsx` `<header>`): vira **cartão** (fundo `--color-card`, `rounded-card` ou `rounded-control`, margem, **sem `border-b`**).
- **Conteúdo**: largura máxima centralizada (`max-w-*` + `mx-auto`); respiro lateral mantido.
- **Mobile** (`BottomNav.tsx`): manter 4 itens + "Mais"; alinhar raios/forma; alvos ≥44px.

## Cartões (VIS-01, troca mecânica)

- Todos os cartões de conteúdo: `rounded-2xl` → `rounded-card`; **remover `shadow-sm`** (e `shadow-md`/`shadow-lg` de cartões). Separação pelo contraste fundo×cartão.
- Bordas só em: campos, botões de contorno, divisórias (`--color-border`).
- Sombra permitida só em elementos flutuantes (dropdown, Sheet/Dialog) — discrição do builder.
- Telas afetadas: `visao-geral/_components/*`, `planejamento/*`, `consolidado/*`, `canais/*`, `metas`, `empresas/*`, `contas-fixas/*`, `lancamentos/_components/*`, `login`, e `components/ui/card.tsx` se aplicável.

## Regras (invioláveis)

- Botões e campos: `rounded-control` (12px) **com `min-h-[44px]`** no celular (sobrepõe os 40px do guia).
- Nenhuma cor ou fonte nova; só os tokens de cor existentes. pt-BR intacto.
- Nenhuma mudança de lógica, dado, cálculo ("posso gastar"/chips) ou separação Casa/Empresa.

## Fora do contrato (discrição do builder)

- Margens exatas do shell e largura máxima do conteúdo.
- Manter ou não sombra sutil em flutuantes.
- Se cria utilitário de espaçamento próprio ou usa classes Tailwind.
- Ajustes finos de raio em controles pequenos.

## Fora de escopo (próxima fase)

Lista em cartão único com rodapé Saldo×Previsto, modal com segmented control, chips/selos renovados, microinterações (destaque do item novo, transições, tooltips) → **Fase 16** (VIS-03/04).
