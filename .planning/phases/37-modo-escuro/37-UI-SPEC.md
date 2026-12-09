# Phase 37 — UI-SPEC — Modo escuro

**Status:** Approved (09/12/2026). Tema claro/escuro, marca Organiza+ (azul + dourado). Casa-only. ≥44px; pt-BR. Só tema/apresentação — nenhuma lógica/dado/schema muda. Preferir SEM dependência nova.

## 1. Arquitetura de tokens (crítico — `@theme inline`)
- Declarar valores crus em `:root` (claro) e `.dark` (escuro) como vars próprias (`--bg`, `--card`, `--border`, `--text-primary`, `--text-secondary`, `--casa`, `--casa-light`, `--dourado`, `--positive`, `--warning`, `--destructive`, superfícies shadcn, etc.).
- No `@theme inline`, mapear cada `--color-*` para `var(--<raw>)` (ex.: `--color-bg: var(--bg)`). Assim as utilities (bg-bg, bg-card, text-text-primary…) passam a referenciar a var e o `.dark` troca os valores — **toda a UI vira dark automaticamente**, sem `dark:` espalhado.
- Dark por **classe `.dark` no `<html>`** (toggle manual).
- Valores claros de `:root` = os atuais (não mudar o visual claro). Mesmos nomes `--color-*` (não quebra componentes).

## 2. Paleta dark (base; afinar contraste AA)
- Canvas `--bg`: #0B1220 · Superfície `--card`: #141C2E · `--border`: #243049
- Texto `--text-primary`: #EEF2F8 · `--text-secondary`: #94A3B8
- Ação `--casa`: #4F8EEB (azul suave) · pílula ativa `--casa-light`: #1C2A47
- `--dourado`: #E2B86F
- Semânticos: positive #34D399 · warning #FBBF24 · destructive #F87171
- shadcn: background/popover = `--card`; foreground/*-foreground = `--text-primary`; primary/ring = `--casa`; input/border = `--border`; secondary/muted/accent = #1A2338.

## 3. Toggle de tema (TopBar)
- Botão **sol/lua** (lucide Sun/Moon) no **espaço reservado à direita da TopBar**. Alterna `.dark` no `document.documentElement` e **persiste** em localStorage (ex.: `organiza-tema` = 'claro'|'escuro'). aria-label pt-BR ("Ativar modo escuro"/"Ativar modo claro"), ≥44px.

## 4. Sem flash (no-flash)
- Script inline pequeno no layout raiz (`<html>`/`<head>`, via `dangerouslySetInnerHTML`) que, antes do paint, lê o localStorage e adiciona `dark` ao `<html>` se for o caso. Evita piscar branco ao abrir no escuro.

## 5. Gráficos / detalhes
- Recharts e demais herdam os tokens onde possível; onde há cor fixa (ex.: eixos/linhas), ajustar p/ ficar legível no escuro (discrição). Cartões no escuro seguem sem sombra (separação por contraste de superfície).

## Regras
- Marca Organiza+ (azul/dourado) nos dois temas. Sem dependência nova (solução própria). NÃO mudar lógica/dado/schema. Mesmos nomes de token. ≥44px; pt-BR. Build (sem turbopack) + vitest verdes.

## Fora do contrato (builder)
- Hex exatos do dark (contraste AA); incluir "sistema" ou só claro/escuro; ícone/posição fina do toggle; cores dos gráficos no dark; transição suave; chave do localStorage.

## Fora de escopo
- next-themes (dep nova); temas extras; tema por página; animações elaboradas; mudança de lógica/dado.
