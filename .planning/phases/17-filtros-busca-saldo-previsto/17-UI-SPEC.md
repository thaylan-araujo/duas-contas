# Phase 17 — UI-SPEC (design contract)

**Status:** Approved (07/12/2026). Casa-only (Empresa descontinuada). Mobile-first; ≥44px; pt-BR (R$ 1.234,56, dd/mm/aaaa). Reusa o padrão de forma das Fases 15/16.

## Barra de filtros + busca (acima da lista, dentro/encostada no cartão)
- **Busca:** campo de texto "Buscar lançamento…" (lupa), filtra por `description` (case-insensitive) conforme digita.
- **Tipo:** Todos / Entrada / Saída.
- **Categoria:** Todas + categorias da Casa.
- **Status:** Todos / Pago / Em aberto.
- Controles no padrão de forma (`rounded-control`/chips `rounded-full`), ≥44px, pt-BR. Em chips ou shadcn Select — discrição do builder; no mobile deve caber bem (pode rolar/empilhar).

## Estado filtrado
- Com qualquer filtro/busca ativo: aparece **"Limpar"** (zera tudo) e o **rodapé passa a mostrar o total do conjunto filtrado** (Saldo/Previsto do filtrado, ou "Total filtrado: R$ X"). Sem filtro: idêntico à Fase 16.
- A lista agrupada por data e o "Hoje" continuam, agora sobre o conjunto filtrado. Se o filtro não casar nada: estado vazio curto ("Nenhum lançamento com esses filtros").

## Regras
- Filtragem **no cliente** sobre os lançamentos do mês já carregados (instantâneo; sem query nova, sem mudança de loader/schema/dado).
- Nenhuma mudança no cálculo "posso gastar"/chips do hero. Nenhum filtro de empresa/contexto.
- Função pura `filtrarLancamentos` testável.

## Fora do contrato (builder)
- Chips vs Select; sincronizar filtros na URL ou estado local; texto do rodapé filtrado; incluir `notes` na busca.

## Fora de escopo
Lançamento rápido, seleção em lote, drawer (Fases 18–19). Tags. Empresa.
