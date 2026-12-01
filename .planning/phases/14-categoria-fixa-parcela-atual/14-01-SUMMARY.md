# 14-01 — SUMMARY (Categoria na conta fixa: migração + motor + leitor)

**Status:** ✅ concluído — 295 testes verdes, `npm run build` OK.

## O que foi feito
1. **Migração aditiva** (`prisma/schema.prisma` + `prisma/migrations/`): `FixedAccount.categoryId String?` + relação `category Category? @relation(onDelete: SetNull)` e inversa `Category.fixedAccounts FixedAccount[]`. SQL 100% aditivo (ADD COLUMN nullable + ADD CONSTRAINT FK SET NULL). Aplicada via DIRECT_URL/5432, sem shadow-db. Backup feito antes (confirmado pelo usuário: "pode aplicar"). `prisma generate` rodado.
2. **Geração com fallback** (`geracao-mensal.ts:295`): `categoryId: conta.categoryId ?? categoria.id`. A Transaction gerada nunca nasce sem categoria.
3. **Leitor por tipo** (`service.ts:390`): `getContasFixasLancamentosMes` passou de `category.name='Contas fixas'` para `category.tipo='CONTA'` (escopo `empresaId: null`). JSDoc atualizado. Fixas etiquetadas (ex.: "Despesas mãe", tipo CONTA) agora aparecem na lista do bloco Contas.

## Integridade do total "posso gastar"
Inalterado (provado por teste). O leitor alimenta SÓ a lista (`montarLinhasContasFixas`); a matemática do hero vem de `getContaCategorySpending` (tipo=CONTA) + `getEmAbertoCasa` via `partition3Blocos` — fontes diferentes. JSDoc do leitor estava desatualizado (dizia que alimentava os chips; verdade na Fase 10, mas a Fase 12 moveu a conta dos chips) → corrigido.

## Testes adicionados (`service.test.ts`)
- filtro por `tipo=CONTA` (não `name`); não contém "Contas fixas".
- lê SAIDA Casa sem filtrar status (bloco mostra PAGO + EM_ABERTO).
- partição do hero independente do leitor (whereTotal tem status=PAGO; whereLista não).

## Pendente (próximas fatias)
- **14-02**: form da conta fixa — seletor de categoria + "parcela atual (X de N)" (deriva `parcelaInicioMonth`).
- **C5 (dado, pós-build)**: setar `categoryId` = "Despesas mãe" nas fixas da mãe (Aluguel, Funerária, Claro, Internet, Chácara).
