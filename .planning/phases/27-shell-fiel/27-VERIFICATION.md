---
phase: 27-shell-fiel
verified: 2026-12-08T13:00:00Z
status: passed
score: 4/4 must-haves verified
behavior_unverified: 0
overrides_applied: 0
human_checkpoint:
  approved: true
  approved_by: usuário (Thaylan)
  context: "Aprovado em produção — shell fiel (menu lateral + barra superior) validado visualmente na Vercel"
notes:
  - "TS2345 pré-existente em src/app/(authed)/lancamentos/_lib/lista-visual.test.ts (Fase 17, commit 5b6af8f) — fora do escopo da Fase 27, não é gap. Não afeta build nem vitest."
---

# Phase 27: Shell fiel (menu lateral + barra superior) Verification Report

**Phase Goal:** Menu lateral flutuante no padrão Organizze (grupos rotulados, cartão do usuário no rodapé, ícones alinhados, recolhível só-ícones) + barra superior em cartão (saudação/período/ações), em azul/branco. Prints 01/92/95. Casa-only. Sem mudar rota/cálculo/dado/schema. (VISFID-01)
**Verified:** 2026-12-08T13:00:00Z
**Status:** passed
**Re-verification:** No — initial verification

## Goal Achievement

### Observable Truths

| #   | Truth                                                                                                                                                                                 | Status     | Evidence |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------- | -------- |
| 1   | Barra superior (TopBar): saudação por hora + "Período atual: <Mês Ano>" (mês por extenso pt-BR); helpers puros (saudacaoPorHora/obterPrimeiroNome/obterIniciais/rotuloMesAno) + testes | ✓ VERIFIED | `shell.ts` exporta os 4 helpers puros (hora/mês por parâmetro, parse de 'YYYY-MM' por componentes sem drift); `TopBar.tsx` monta `${saudacaoPorHora(new Date().getHours())}, ${obterPrimeiroNome(email)}` + `Período atual: ${rotuloMesAno(mes)}`; `shell.test.ts` = 18 testes (bordas de hora 4/5/11/12/17/18/23/0, separadores `.`/`_`, fallbacks, `Dezembro 2026`) — todos verdes |
| 2   | Menu lateral (Sidebar): topo "Duas Contas" + recolher; grupos Principal/CASA/GERAL; item ativo = pílula bg-casa-light/text-casa; cartão do usuário (iniciais+nome+email); recolher só-ícones | ✓ VERIFIED | `Sidebar.tsx`: topo `<span>Duas Contas</span>` + botão `PanelLeftClose/PanelLeft` (aria-label Recolher/Expandir, min 44px); `groupOrder = ['Principal','CASA','GERAL']` com rótulo `uppercase tracking-wide`; item ativo `isActive ? 'bg-casa-light text-casa'`; rodapé `mt-auto` com avatar `obterIniciais(email)` + `obterPrimeiroNome` + email; recolher `useState` `w-60 ↔ w-[72px]` esconde rótulos e centraliza |
| 3   | Restrições: só azul/branco; fontes atuais; nome "Duas Contas" (não Organizze); nenhum item inexistente; nenhuma rota/cálculo/dado/schema mudou; ≥44px; pt-BR                            | ✓ VERIFIED | Cores usadas só de tokens existentes (casa/casa-light/bg/card/border/text-primary/text-secondary); zero hex/rgb novo; "Duas Contas" presente, zero "Organizze"; nav só Visão geral/Lançamentos/Metas/Calendário/Relatório (sem Contas/Cartões/Tags/IA/Conexão/Investimentos); diff toca só 5 arquivos de shell (0 schema/route/loader/service); `min-h-[44px]`/`min-w-[44px]` nos itens e toggle; textos pt-BR |
| 4   | build + vitest verdes (417)                                                                                                                                                             | ✓ VERIFIED | `npx vitest run` → 35 files, **417 passed (417)**, inclui os 18 de shell.test.ts; `npm run build` → **✓ Compiled successfully in 9.8s**, 18 páginas, 5 rotas do nav resolvem a `page.tsx` reais |

**Score:** 4/4 truths verified (0 present, behavior-unverified)

### Required Artifacts

| Artifact | Expected | Status | Details |
| -------- | -------- | ------ | ------- |
| `src/app/(authed)/_lib/shell.ts` | 4 helpers puros | ✓ VERIFIED | Exporta saudacaoPorHora/obterPrimeiroNome/obterIniciais/rotuloMesAno; importado por TopBar e Sidebar |
| `src/app/(authed)/_lib/shell.test.ts` | testes dos helpers | ✓ VERIFIED | 18 testes vitest, todos verdes |
| `src/app/(authed)/_components/TopBar.tsx` | barra superior fiel | ✓ VERIFIED | Client Component; lê mesSelecionado do store (fallback mês corrente); renderiza saudação+período; lado direito reservado aria-hidden |
| `src/app/(authed)/_components/Sidebar.tsx` | menu lateral fiel | ✓ VERIFIED | Topo+recolher, grupos, pílula ativa, cartão do usuário, só-ícones |
| `src/app/(authed)/layout.tsx` | wiring | ✓ VERIFIED | `<TopBar email={user?.email ?? null} />` no header; `<Sidebar email={user?.email ?? null} />`; FAB/BottomNav/loaders intactos |

### Key Link Verification

| From | To | Via | Status | Details |
| ---- | -- | --- | ------ | ------- |
| layout.tsx | TopBar.tsx | `<TopBar email=... />` no header | ✓ WIRED | Substitui o antigo `<span>Duas Contas</span>` da barra |
| layout.tsx | Sidebar.tsx | `<Sidebar email=... />` | ✓ WIRED | email derivado de `user?.email` do Supabase |
| TopBar.tsx | shell.ts | import saudacaoPorHora/obterPrimeiroNome/rotuloMesAno | ✓ WIRED | Chamados no corpo do componente |
| TopBar.tsx | store/conta | `useContaStore((s) => s.mesSelecionado)` | ✓ WIRED | Período deriva do mês do store |
| Sidebar.tsx | shell.ts | import obterIniciais/obterPrimeiroNome | ✓ WIRED | Avatar + nome do cartão do usuário |

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
| -------- | ------- | ------ | ------ |
| Helpers puros corretos (bordas de hora, mês pt-BR, iniciais, fallbacks) | `npx vitest run` (shell.test.ts) | 18/18 passed | ✓ PASS |
| Suite completa verde | `npx vitest run` | 417 passed (417) | ✓ PASS |
| Build de produção | `npm run build` | ✓ Compiled successfully | ✓ PASS |
| Rotas do nav existem como páginas | `ls page.tsx` para 5 rotas | 5/5 OK | ✓ PASS |

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
| ----------- | ----------- | ----------- | ------ | -------- |
| VISFID-01 | 27-01 / 27-02 | Shell fiel ao Organizze (menu lateral + barra superior) em azul/branco, "Duas Contas", Casa-only | ✓ SATISFIED | TopBar (saudação+período) + Sidebar (grupos+pílula ativa+cartão do usuário+recolher) implementados e wired; restrições de cor/nome/itens/rota respeitadas |

### Anti-Patterns Found

Nenhum. Zero TODO/FIXME/placeholder nos arquivos modificados; zero cor hardcoded; nenhum item de menu inexistente.

### Human Verification Required

Nenhum item pendente — **checkpoint humano JÁ aprovado pelo usuário em produção** (shell fiel validado visualmente na Vercel). Registrado no frontmatter (`human_checkpoint.approved: true`).

### Gaps Summary

Nenhum gap. As 4 verdades observáveis estão verificadas no código: os helpers puros existem e são testados (18 testes), a TopBar e a Sidebar renderizam o conteúdo fiel e estão ligadas no layout, as restrições (azul/branco, fontes atuais, nome próprio, sem itens inexistentes, sem mudança de rota/cálculo/dado/schema, ≥44px, pt-BR) são respeitadas pelo diff de 5 arquivos de shell, e build + vitest (417) estão verdes.

**Nota fora de escopo:** o erro TS2345 em `lancamentos/_lib/lista-visual.test.ts` é pré-existente da Fase 17 (commit 5b6af8f) e não afeta `npm run build` (não typecheca `.test.ts`) nem o vitest — não é gap da Fase 27.

---

_Verified: 2026-12-08T13:00:00Z_
_Verifier: Claude (gsd-verifier)_

> **Aprovação humana (08/12/2026):** Thaylan aprovou o shell fiel em produção — menu com grupos + cartão do usuário + recolher, barra com saudação/período. Checkpoint fechado.
