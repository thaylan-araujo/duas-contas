# Phase 32 — UI-SPEC — Contas fixas fiel

**Status:** Approved (08/12/2026). Mesmo padrão da Fase 28 (Lançamentos fiel), azul/branco + fontes atuais. ≥44px; pt-BR (R$ 1.234,56, dd/mm/aaaa). Casa-only. SÓ apresentação — nenhuma lógica/cálculo/dado/schema muda.

## 1. Nota/`local` truncada (o maior incômodo)
- Na lista de contas do mês (`ContasFixasBloco`) e onde `local` aparecer: **`line-clamp-1`/`truncate`** com `title={local}` (hover mostra completo). A nota longa (Chácara) **não despeja** mais. Dado intocado.

## 2. Contas fixas cadastradas (FixedAccountTable → lista limpa)
- **Sem cabeçalho de colunas.** Cartão/lista no padrão novo, sem sombra, com respiro.
- **Linha:** nome (negrito) + "vence dia X" (cinza, pt-BR) · **valor** à direita (R$ mono) · **selo discreto "Débito automático" só quando `autoDebit` = true** (nunca o checkbox+texto em toda linha).
- **Editar/Excluir discretos:** ícone no hover (desktop) ou menu — não uma coluna fixa. Reusa FixedAccountSheet/DeleteEntityDialog.
- "Nova conta fixa" permanece (botão no cabeçalho da seção).

## 3. Gastos do ano (AnnualExpenseTable → lista limpa)
- Mesmo padrão: nome + valor/ano + "guardar R$/mês"; "Novo gasto anual" no cabeçalho; estado vazio discreto.

## 4. Contas do mês (ContasFixasBloco)
- Status **discreto** (selo pequeno "Em aberto"/"Pago"), "Marcar pago" leve; "a definir" mantém o fluxo do dialog. "Gerar contas do mês" permanece. `local`/nota truncada (item 1).

## 5. Organização da aba (ContasFixasTabContent)
- Seções com título claro + respiro, na ordem: **Contas do mês** → **Contas fixas cadastradas** → **Gastos do ano**. Densidade/tipografia batendo com a aba Lançamentos.

## Regras
- Só azul/branco + tinta-clara; sem cor nova; fontes atuais. ≥44px; pt-BR.
- Reusa FixedAccountSheet/AnnualExpenseSheet/DeleteEntityDialog + marcarPagoAction. NÃO mudar CRUD/lógica/dado/schema. Os testes de _lib não mudam.

## Fora do contrato (builder)
- line-clamp vs "ver mais"; hover vs menu pra editar/excluir; selo/ícone do débito automático; densidade; mobile.

## Fora de escopo
Metas/Limites/Calendário/Relatório (Fase 31); modo escuro; Empresa; CRUD/dado.
