# Phase 15 — Tokens de forma + layout flutuante — Context

**Gathered:** 2026-12-01
**Status:** Ready for planning

<domain>
## Phase Boundary

Primeira fase do milestone v2.0 (Trilha A — Visual). Entrega a "cara nova" de **forma e layout do shell**, sem tocar em cor, fonte, lógica ou dados.

**Inclui (VIS-01 + VIS-02):**
- Tokens de FORMA em `globals.css` (`@theme`): raios de cartão 24 / menu 28 / item 14 / botões-campos 12 / selo 8; espaçamento mais generoso. Pílulas totalmente arredondadas (usar `rounded-full` existente).
- Menu lateral vira **cartão flutuante** (margem da borda, altura total, raio ~28, sem `border-r`). Barra superior vira **cartão**. Conteúdo com **largura máxima centralizada**.
- **Cartões sem sombra**: remover `shadow-sm` dos cartões; separação pelo contraste fundo×cartão. Bordas só em campos, botões de contorno e divisórias.
- Troca mecânica nos cartões existentes: `rounded-2xl` → `rounded-card` (24 arquivos) e remover `shadow-sm` (16 arquivos).

**NÃO inclui (fora do escopo desta fase):**
- Nenhuma mudança de cor ou fonte (tokens de cor do `globals.css` e Manrope/IBM Plex Mono permanecem).
- Componentes internos (lista em cartão único, modal segmented control, chips/selos) → Fase 16 (VIS-03).
- Microinterações (destaque do item novo, transições, tooltips) → Fase 16 (VIS-04).
- Menu recolhível, modo escuro → fases posteriores (GER-02 etc.).
- Qualquer mudança em schema, service, action ou cálculo.
</domain>

<decisions>
## Implementation Decisions

- **Tokens no `@theme` do Tailwind v4:** `--radius-card: 24px`, `--radius-sidebar: 28px`, `--radius-item: 14px`, `--radius-control: 12px`, `--radius-badge: 8px`. O namespace `--radius-*` do Tailwind v4 gera os utilitários `rounded-card`, `rounded-sidebar`, etc. Pílulas continuam com `rounded-full` (já existe). Sem token de cor novo.
- **Espaçamento:** padding dos cartões 32px → 40px em telas largas; gap entre cartões 16px. Pode usar utilitários Tailwind existentes (`p-8 lg:p-10`, `gap-4`) ou vars `--space-card`/`--space-card-gap` aplicadas — à discrição do builder. Nenhum respiro novo deve reduzir alvos de toque.
- **44px inviolável:** botões e campos usam `rounded-control` (12px) MAS mantêm `min-h-[44px]` no celular — isso SOBREPÕE os 40px do guia (regra do projeto/CLAUDE.md).
- **Menu lateral (`Sidebar.tsx`):** cartão flutuante — margem ao redor, `rounded-sidebar`, remover `border-r`, altura total com a margem. Item ativo continua em "tinta clara" do contexto (`bg-casa-light`/`bg-empresa-light`), agora com `rounded-item`.
- **Barra superior (`layout.tsx` header):** vira cartão (raio, margem, sem `border-b`). Conteúdo principal com `max-w-*` centralizado (`mx-auto`).
- **Cartões sem sombra:** remover `shadow-sm` dos cartões de conteúdo. Sombra pode permanecer SÓ em elementos flutuantes (dropdown, Sheet/Dialog) — à discrição do builder.
- **Troca mecânica segura:** `rounded-2xl`→`rounded-card` só onde for cartão; não trocar `rounded-full` (pílulas) nem `rounded-lg`/`rounded-md` de controles pequenos sem necessidade. Verificar visualmente que nada quebrou.

### Claude's Discretion
- Valor exato das margens do shell (menu/barra/conteúdo) e da largura máxima do conteúdo.
- Se mantém uma sombra sutil em elementos flutuantes (dropdown/sheet) ou remove tudo.
- Ordem de aplicação dos arquivos; se cria utilitário próprio p/ espaçamento ou usa classes Tailwind.
- Ajustes finos de raio em controles pequenos (chips já `rounded-full`, selos `rounded-badge`).
</decisions>

<canonical_refs>
## Canonical References

- `docs/research/2026-12-01-organizze-mapeamento/GUIA-VISUAL-UI.md` — **seção 6** (de-para papel→token + bloco CSS dos tokens de forma) é autoritativa para esta fase; seções 2–3 dão os valores medidos.
- `docs/research/2026-12-01-organizze-mapeamento/ANALISE-LACUNAS-E-REPLANEJAMENTO.md` — §7 Trilha A (A1 tokens, A2 layout).
- `src/app/globals.css` — `@theme` atual (tokens de cor/fonte que NÃO mudam; adicionar só tokens de forma).
- `spec.md` §Visual — fonte de verdade (a ser atualizada com o texto de forma, mas isso é passo de doc, não bloqueia a fase).
</canonical_refs>

<code_context>
- `src/app/globals.css` — adicionar tokens de forma ao `@theme` (sem tocar cores/fontes).
- `src/app/(authed)/layout.tsx` — shell: barra superior em cartão + margem do menu + largura máxima do conteúdo.
- `src/app/(authed)/_components/Sidebar.tsx` — menu lateral flutuante (remover `border-r`, `rounded-sidebar`, margem, item `rounded-item`).
- `src/app/(authed)/_components/BottomNav.tsx` — alinhar raios/forma no mobile (sem quebrar alvos ≥44px).
- ~24 arquivos com `rounded-2xl` e ~16 com `shadow-sm` em `src/app/**/_components/` e `src/components/ui/` — troca mecânica para `rounded-card` + remover sombra nos cartões.
- Build/testes: `npm run build` e `npx vitest run` devem continuar passando (fase só visual — nenhum teste de lógica deve mudar).
</code_context>

<deferred>
Componentes internos (lista cartão único, modal segmented, chips/selos — VIS-03) e microinterações (VIS-04) → Fase 16. Menu recolhível, modo escuro → depois. Atualização do texto da seção Visual do `spec.md` → passo de doc junto/ao fim da fase.
</deferred>

---
*Phase: 15 — Tokens de forma + layout flutuante*
