# Phase 16 — Componentes + microinterações — Context

**Gathered:** 2026-12-01
**Status:** Ready for planning

<domain>
## Phase Boundary

Segunda e última fase da Trilha A (Visual). Fecha a "cara nova" aplicando o novo padrão de forma aos **componentes-chave** e adicionando **microinterações sutis**. Depende da Fase 15 (tokens + shell já prontos). Sem cor nova (usa só tokens existentes); sem mudança de lógica de negócio, dado ou cálculo.

**Inclui (VIS-03 + VIS-04):**
- **Lista de lançamentos em cartão único** (`TransactionList`/`TransactionRow`): um cartão envolvendo tudo — cabeçalho, **subcabeçalhos por data** ("Hoje" destacado), **ícone redondo colorido por categoria** em cada linha, e **rodapé de totais** (Saldo × Previsto).
- **Segmented control**: polir o `tabs.tsx` no novo padrão de forma (trilho + aba ativa) — aplica às abas do hub Lançamentos.
- **Botões, campos, chips e selos** no novo padrão (raios `rounded-control`/`rounded-full`/`rounded-badge`), mantendo ≥44px.
- **Microinterações:** destaque temporário do item recém-criado (cor-clara do contexto Casa/Empresa); transições suaves de hover/foco; **tooltips** nos botões só-ícone (adicionar componente Tooltip shadcn).

**Fronteira com a Fase 17 (evitar retrabalho/conflito):**
- A Fase 16 é dona do **visual** da lista: o cartão único, o agrupamento por data, os ícones redondos e a linha de rodapé (exibindo Saldo = Σ pago, Previsto = Σ tudo do mês).
- A Fase 17 (USO-01/02) adiciona por cima a **barra de filtros + busca** e refina a semântica/"Hoje" — NÃO vai re-reestruturar a lista. O planner deve deixar o rodapé e o agrupamento prontos aqui, de forma que a 17 só acrescente filtros.

**NÃO inclui (fora):**
- Filtros, busca, lançamento rápido, seleção em lote, drawer → Trilhas B (Fases 17–19).
- Converter o seletor de Tipo (Entrada/Saída/Pró-labore) de Select para abas — é mudança de interação, não forma. Fica como está.
- Modo escuro, novas cores, schema.
</domain>

<decisions>
## Implementation Decisions

- **Ícone redondo de categoria (sem cor nova, sem schema):** um círculo (`rounded-full`) com fundo = token `--color-empresa-<cor>-light` e glifo = `--color-empresa-<cor>`, escolhido **deterministicamente** pelo `categoryId` (hash → uma das 5 cores existentes: verde/roxo/rosa/âmbar/cinza). Ícone lucide genérico (ou por palavra-chave do nome, à discrição). Nenhuma coluna nova no banco; nenhuma cor nova no `@theme`. (Guia §6 de-para: "ícone redondo de categoria → cores de categoria já existentes".)
- **Agrupamento por data:** agrupar as linhas por dia com um subcabeçalho pequeno cinza; "Hoje" destacado. Cálculo puro (sem Prisma novo).
- **Rodapé de totais:** Saldo = Σ dos lançamentos PAGO; Previsto = Σ de todos (pago + em aberto) do mês. Deriva dos lançamentos já carregados; sem query nova.
- **Segmented control:** ajustar `tabs.tsx` ao novo padrão (trilho `bg-muted`/`--color-bg`, `rounded-control`; aba ativa `rounded-item`, fundo cartão). Sem mudar comportamento das abas.
- **Botões/campos/chips/selos:** `ui/button` e `ui/input` → `rounded-control`; `ui/badge`, `StatusPill`, selo "A pagar/A receber" → `rounded-badge`/`rounded-full`; manter `min-h-[44px]`.
- **Destaque do item recém-criado:** após criar um lançamento, a linha nova pisca por ~1–2s na cor-clara do contexto (`bg-casa-light`/`bg-empresa-light`) e some. Mecanismo à discrição (ex.: marcar o id mais recente via query param/estado + classe transitória). Sem amarelo novo (usa tinta-clara do contexto).
- **Transições:** `transition-colors`/`transition-all` suaves em cartões, linhas e botões no hover/foco.
- **Tooltips:** adicionar `components/ui/tooltip.tsx` (shadcn/Radix — pacote Radix provavelmente já presente via shadcn; confirmar/instalar) e envolver os botões só-ícone (editar ✏️, excluir 🗑️, marcar pago, etc.).

### Claude's Discretion
- Qual glifo lucide por categoria; o hash exato id→cor.
- Layout fino do cabeçalho/rodapé do cartão da lista; como o "Hoje" é destacado.
- Duração/curva da animação do destaque; mecanismo de detecção do item novo.
- Se instala `@radix-ui/react-tooltip` (se ainda não vier com shadcn).
</decisions>

<canonical_refs>
## Canonical References

- `docs/research/2026-12-01-organizze-mapeamento/GUIA-VISUAL-UI.md` — **seção 4** (componentes + microinterações) autoritativa; §6 de-para (ícone de categoria → cores existentes); prints 21 (lista cartão único), 06 (modal/segmented).
- `.planning/phases/16-componentes-microinteracoes/16-UI-SPEC.md` — contrato de design.
- `src/app/globals.css` — tokens de forma (Fase 15) + paleta de categoria `--color-empresa-*` (reuso).
</canonical_refs>

<code_context>
- `src/app/(authed)/lancamentos/_components/TransactionList.tsx` + `TransactionRow.tsx` — lista em cartão único, agrupamento por data, ícone redondo, rodapé.
- `src/components/ui/tabs.tsx` — segmented control.
- `src/components/ui/{button,input,badge}.tsx` — raios novos.
- `src/app/(authed)/visao-geral/_components/StatusPill.tsx` + selo "A pagar/A receber" (`contas-fixas-bloco`/`TransactionRow`) — selos no novo padrão.
- `src/components/ui/tooltip.tsx` — NOVO (adicionar).
- Loaders/services: só LEITURA para derivar totais/ícone; nenhuma mudança de lógica/dado.
- Verificação: `npm run build` + `npx vitest run` verdes; testes de lógica não mudam.
</code_context>

<deferred>
Filtros/busca (USO-01), rodapé definitivo + "Hoje" semântico (USO-02) → Fase 17. Lançamento rápido, seleção em lote, drawer → Fases 18–19. Modo escuro → Fase 23. Conversão do seletor de Tipo em abas → fora de escopo.
</deferred>

---
*Phase: 16 — Componentes + microinterações*
