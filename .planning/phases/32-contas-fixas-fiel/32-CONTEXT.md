# Phase 32 — Contas fixas fiel — Context

**Gathered:** 2026-12-08
**Status:** Ready for planning

<domain>
## Phase Boundary
Deixar a aba **Contas fixas** (dentro do hub Lançamentos) limpa e no mesmo padrão da Fase 28 (Lançamentos fiel). Trazida da Fase 31 por estar incomodando. App Casa-only. Só apresentação/layout — nenhuma lógica/cálculo/dado/schema muda. Requisito: VISFID-05 (parcial — Contas fixas).

**Problemas atuais (pelos prints):**
1. **Nota gigante despejada:** o campo `local` da conta fixa é renderizado inteiro (`<p>{l.local}</p>` em `ContasFixasBloco.tsx:118`), e a Chácara tem um parágrafo enorme → polui a lista.
2. **Visual de planilha:** `FixedAccountTable`/`AnnualExpenseTable` têm cabeçalho de colunas (CONTA/VENCE DIA/VALOR/PAGAMENTO) e "Débito automático" repetido em TODA linha.
3. **Status pesado:** "Em aberto" + "Marcar pago" grande por linha na lista do mês.
4. **Aba desorganizada:** mistura "do mês", "cadastradas" e "gastos do ano" sem hierarquia/respiro.

**Inclui:**
- **Truncar o `local`/nota** na lista (ex.: `line-clamp-1`/`truncate` + título no hover, ou "ver mais") — a nota longa (Chácara) NÃO despeja mais. O texto completo fica acessível (hover/detalhe).
- **Trocar as tabelas por listas limpas** (sem cabeçalho de colunas): conta fixa = nome · "vence dia X" · valor · **selo discreto "débito automático" só quando ligado**; editar/excluir **discretos** (ícone no hover ou menu), não uma coluna. Mesmo para "Gastos do ano".
- **Status discreto** na lista do mês (alinhado à Fase 28): selo pequeno + marcar pago leve.
- **Organizar a aba** (`ContasFixasTabContent`): seções com respiro e hierarquia — "Contas do mês" (pagar) · "Contas fixas cadastradas" · "Gastos do ano".

**NÃO inclui:** mudar CRUD/lógica/dado/schema; Metas/Limites/Calendário/Relatório (ficam na Fase 31); modo escuro; Empresa.
</domain>

<decisions>
## Implementation Decisions
- **Fidelidade de layout, cor nossa:** azul/branco + tinta-clara; sem cor nova. Fontes atuais.
- **Nota/`local` truncada:** na lista, `line-clamp-1` (ou `truncate`) com `title={l.local}` (hover mostra completo). Não mexer no dado. (A nota segue editável no form da conta fixa.)
- **FixedAccountTable → lista limpa:** remover `<thead>`/colunas; cada conta = ícone/nome + "vence dia X" (pt-BR) + valor (R$ mono) + **selo "Débito automático" só quando `autoDebit` é true** (não o checkbox+texto em toda linha); editar/excluir discretos (hover desktop / menu). "Nova conta fixa" permanece.
- **AnnualExpenseTable → lista limpa:** mesmo padrão (nome + valor/ano + "guardar R$/mês"); "Novo gasto anual" permanece. Estado vazio no padrão.
- **ContasFixasBloco (contas do mês):** status discreto (selo pequeno), "Marcar pago" mais leve, `local`/nota truncada; manter "Gerar contas do mês" e a lógica (marcar pago, "a definir").
- **Organização (`ContasFixasTabContent`):** seções claras com título + respiro, na ordem contas-do-mês → cadastradas → gastos-do-ano.

### Claude's Discretion
- Truncar via line-clamp vs "ver mais"; onde cai editar/excluir (hover vs menu ⋮); ícone/selo do débito automático; densidade exata; layout mobile.
</decisions>

<canonical_refs>
- Prints Contas fixas / limites: `docs/research/2026-12-01-organizze-mapeamento/prints/{59,60,61,62}*.jpg` + o padrão de linha da Fase 28.
- `GUIA-VISUAL-UI.md` §3/§4.
- `32-UI-SPEC.md`.
</canonical_refs>

<code_context>
- `src/app/(authed)/contas-fixas/_components/FixedAccountTable.tsx` → lista limpa.
- `src/app/(authed)/contas-fixas/_components/AnnualExpenseTable.tsx` → lista limpa.
- `src/app/(authed)/visao-geral/_components/ContasFixasBloco.tsx` → truncar `local` + status discreto.
- `src/app/(authed)/lancamentos/_components/ContasFixasTabContent.tsx` → organização/seções.
- Reusa FixedAccountSheet/AnnualExpenseSheet/DeleteEntityDialog (editar/excluir) + marcarPagoAction (Fase 10). Sem mudar lógica/dado/schema.
- Verificação: build + vitest verdes; gates (sem thead nessas tabelas; "Débito automático" não aparece por linha incondicionalmente; local truncado).
</code_context>

<deferred>
Metas/Limites/Calendário/Relatório (Fase 31); modo escuro; Empresa; mudança de CRUD/dado.
</deferred>

---
*Phase: 32 — Contas fixas fiel*
