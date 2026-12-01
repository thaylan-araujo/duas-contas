# Phase 14 — Categoria na conta fixa + "parcela X de N" — Context

**Gathered:** 2026-11-30
**Status:** Ready for planning

<domain>
## Phase Boundary
Duas melhorias, reaproveitando Fases 10/12/13:
1. **Categoria na conta fixa:** `FixedAccount.categoryId` (opcional, categoria da Casa). A geração mensal usa essa categoria (fallback para "Contas fixas" quando vazio). O **bloco Contas passa a listar toda despesa da Casa com categoria tipo=CONTA** (hoje filtra pelo nome "Contas fixas") — senão fixas etiquetadas (ex.: "Despesas mãe") sumiriam. Form da conta fixa ganha seletor de categoria. Depois: as despesas da mãe ficam com categoria "Despesas mãe".
2. **"Parcela X de N" no cadastro:** em vez de "mês da 1ª parcela", o form de parcelamento pede **"parcela atual (X de N)"** e calcula `parcelaInicioMonth = mês atual − (X−1)`. Evita o erro de número que aconteceu.

**Fora:** reajuste automático do parcelamento; empresa; lançamento rápido; qualquer mudança no cálculo "posso gastar".
</domain>

<decisions>
## Implementation Decisions
- `FixedAccount.categoryId` nullable (FK Category, Casa). Geração: `categoryId ?? categoria "Contas fixas"`.
- **Bloco Contas por tipo:** o leitor do bloco (`getContasFixasLancamentosMes`) passa a filtrar **category.tipo = CONTA** (Casa) em vez do nome "Contas fixas". Isso mantém o bloco mostrando tudo que é obrigação, incluindo categorias próprias. O total "posso gastar" (partição por tipo, Fase 12) NÃO muda.
- Form parcelamento: substitui "mês da 1ª parcela" por "parcela atual (X de N)"; deriva `parcelaInicioMonth` (mês atual − (X−1)). Na edição, mostra a parcela atual calculada.
- Após construir: setar `categoryId` das fixas da mãe (Aluguel da mãe, Funerária, Claro, Internet mãe, Chácara) para "Despesas mãe" (dado) e atualizar as linhas de dez.

### Claude's Discretion
- onDelete do categoryId (SetNull); quais categorias aparecem no seletor (todas da Casa × só tipo CONTA).
- Se mantém a categoria "Contas fixas" como default visível no seletor.
- Como a edição do parcelamento mostra "parcela atual".
</decisions>

<canonical_refs>
- Fases 10 (`...casa-pago-a-pagar-design.md`), 12 (`...casa-3-blocos-design.md`), 13 (`...parcelamentos-design.md`).
- `14-UI-SPEC.md`.
</canonical_refs>

<code_context>
- `prisma/schema.prisma` — `FixedAccount` (add categoryId + relation), `Category`, `Transaction`.
- `src/app/(authed)/visao-geral/_lib/service.ts` — `getContasFixasLancamentosMes` (hoje filtra categoria "Contas fixas" → mudar p/ tipo=CONTA); a geração mensal `gerarContasDoMesService` (usar fa.categoryId).
- `src/app/(authed)/contas-fixas/_lib/{schema,service,actions}.ts` + `FixedAccountSheet.tsx` — categoryId no form (seletor) + o campo de parcelamento ("parcela atual" no lugar de "mês da 1ª").
- partição/chips (Fase 12) por tipo — NÃO mexer (total intacto).
- Migração aditiva (categoryId): backup, DIRECT_URL/5432, migrate diff+deploy, sem shadow-db, default null preserva tudo.
</code_context>

<deferred>
Reajuste automático de parcelamento; empresa; lançamento rápido; calendário.
</deferred>

---
*Phase: 14 — Categoria na conta fixa + "parcela X de N"*
