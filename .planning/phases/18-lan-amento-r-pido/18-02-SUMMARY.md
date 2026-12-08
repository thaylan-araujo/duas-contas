---
phase: 18-lan-amento-r-pido
plan: 02
status: complete
---
# 18-02 — QuickAddSheet (lançamento rápido) — SUMMARY

Executor caiu por erro de conexão APÓS commitar o código; recuperado e verificado pelo orquestrador (build + 362 testes verdes).

- `QuickAddSheet.tsx` enxuto: foco no valor, defaults (hoje/SAÍDA/Casa/PAGO), sugestão de categoria (categoriaProvavel), "Salvar" + "Salvar e criar outra".
- Lógica pura de reset do rápido (limpa valor+descrição+categoria, mantém data) + teste da invariante "categoria nunca herdada".
- Reusa createTransactionAction, transactionSchema, parseBRLInput (_lib/valor.ts).

Commits: baf96dc (test), 18e716f (feat reset), 294e78c (feat QuickAddSheet).
