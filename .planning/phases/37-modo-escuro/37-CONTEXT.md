# Phase 37 — Modo escuro — Context

**Gathered:** 2026-12-09
**Status:** Ready for planning

<domain>
## Phase Boundary
Adicionar **tema claro/escuro** (modo escuro) ao Organiza+, no espírito do Organizze (que tem o toggle). App Casa-only, marca Organiza+. Aprovado pelo usuário. Só apresentação/tema — nenhuma mudança de lógica/dado/schema.

**Inclui:**
1. **Paleta dark** — valores escuros para TODOS os tokens de cor (bg, card, border, texto, casa/casa-light, dourado, semânticos, aliases shadcn, cores de empresa), mantendo a identidade Organiza+ (azul + dourado).
2. **Toggle de tema** — controle claro/escuro na barra superior (TopBar já tem um espaço RESERVADO à direita p/ isso). Ícone sol/lua.
3. **Persistência** — lembrar a escolha (localStorage). Opção "sistema" é discrição (pode ser só claro/escuro).
4. **Sem flash** — aplicar o tema salvo ANTES da hidratação (script inline no layout raiz) p/ não piscar branco ao carregar no escuro.

**Arquitetura (CRÍTICA — o projeto usa `@theme inline`):**
- `@theme inline` INLINA o valor na utility (ex.: `bg-bg` vira `background-color: <valor-literal>`), então **sobrescrever a var sob `.dark` NÃO funciona** se o valor estiver direto no @theme.
- Solução: declarar os valores crus em `:root` (claro) e `.dark` (escuro) como variáveis próprias (ex.: `--bg`, `--card`…), e no `@theme inline` **referenciar** via `var()` (ex.: `--color-bg: var(--bg)`). Assim as utilities compilam para `var(--bg)` e o `.dark` troca os valores. Toda a UI (que usa classes de token: bg-bg, bg-card, text-text-primary, text-casa…) vira dark automaticamente — sem precisar de `dark:` em cada componente.
- O seletor de dark: classe `.dark` no `<html>` (estratégia de classe, não `prefers-color-scheme` puro, pra permitir o toggle manual). Pode usar `@custom-variant dark` se precisar de utilities `dark:` pontuais.

**NÃO inclui:** mudar lógica/dado; recharts com tema próprio além de herdar os tokens (ajuste de cores dos gráficos no dark é discrição); modo "sistema" obrigatório; animações de transição elaboradas.
</domain>

<decisions>
## Implementation Decisions
- **Refatorar globals.css** para o padrão `:root`/`.dark` + `@theme inline` com `var()` (acima). Manter os MESMOS nomes de token `--color-*` (não quebra componentes). Os valores atuais (claros) viram os valores de `:root`.
- **Paleta dark (base; builder afina contraste/WCAG):**
  - `--bg` (canvas): #0B1220 (navy quase-preto) · `--card`: #141C2E · `--border`: #243049
  - `--text-primary`: #EEF2F8 · `--text-secondary`: #94A3B8
  - `--casa` (ação): #4F8EEB (azul suave da marca — lê melhor no escuro) · `--casa-light` (pílula ativa): #1C2A47
  - `--dourado`: #E2B86F (mantém; destaca no escuro)
  - semânticos (brilho p/ dark): positive #34D399 · warning #FBBF24 · destructive #F87171 (ajuste fino à discrição)
  - aliases shadcn: background/popover/card = `--card`; foreground/*-foreground = `--text-primary`; primary/ring = `--casa`; input/border = `--border`; secondary/muted/accent = uma superfície escura (ex.: #1A2338).
  - cores de empresa: versões escuras equivalentes (ou manter — Empresa está oculta; discrição).
- **ThemeToggle** (client): botão sol/lua na TopBar (espaço reservado). Alterna a classe `dark` no `document.documentElement` e grava em localStorage (ex.: chave `organiza-tema`). Acessível (aria-label, ≥44px).
- **No-flash:** script inline (pequeno, `dangerouslySetInnerHTML`) no `<head>`/`<html>` do layout raiz que lê localStorage e adiciona `dark` ao `<html>` antes do paint. (Padrão clássico de theme no Next.)
- **Cartão escuro sem sombra** segue o padrão (separação por contraste de superfície). ≥44px; pt-BR.

### Claude's Discretion
- Hex exatos do dark (contraste AA); incluir opção "sistema" ou só claro/escuro; ícone/posição exata do toggle; ajuste de cores dos gráficos recharts no dark (herdar tokens vs cores próprias); transição suave (ou nenhuma); se usa `next-themes` (dep nova) ou solução própria (sem dep — preferível).
</decisions>

<canonical_refs>
- Organizze: modo escuro (§12 padrão 13). `docs/research/2026-12-01-organizze-mapeamento/MAPEAMENTO-ORGANIZZE.md`.
- Tailwind v4 theming (CSS-first, `@theme inline`, `.dark`, `@custom-variant`).
- `src/app/globals.css` (tokens atuais claros), `src/app/layout.tsx` (raiz — no-flash), `src/app/(authed)/_components/TopBar.tsx` (espaço reservado p/ o toggle).
- `37-UI-SPEC.md`.
</canonical_refs>

<code_context>
- `src/app/globals.css` — refatorar p/ `:root`/`.dark` + `@theme inline` via `var()`; adicionar paleta dark.
- `src/app/layout.tsx` — script no-flash (aplica classe dark do localStorage antes do paint).
- `src/app/(authed)/_components/TopBar.tsx` — montar o ThemeToggle no espaço reservado à direita.
- NOVO: `ThemeToggle.tsx` (client — alterna classe dark + persiste). Opcional helper puro (ex.: resolver tema inicial) testado.
- Reusa lucide (Sun/Moon). SEM mudar lógica/dado. Preferir solução SEM dependência nova (não precisa de next-themes).
- Verificação: build (sem turbopack) + vitest verdes; conferência visual (claro e escuro) via screenshot/Playwright se útil; checar contraste.
</code_context>

<deferred>
Tema por página; modo "sistema" automático se não for feito; temas extras; animações; recharts com paleta dedicada além dos tokens.
</deferred>

---
*Phase: 37 — Modo escuro*
