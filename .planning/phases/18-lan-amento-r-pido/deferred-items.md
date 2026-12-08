# Deferred items — Fase 18

Itens descobertos durante a execução que estão FORA do escopo das tarefas atuais
(regra de escopo do executor: só auto-corrigir o que a própria tarefa causou).

## Pré-existentes (não causados por esta fase)

- **`npx tsc --noEmit` acusa TS2345 em `src/app/(authed)/lancamentos/_lib/lista-visual.test.ts`**
  (linhas ~94-112). O helper `linha()` recebe objetos sem `date` em alguns casos,
  e o tipo exige `Pick<LinhaLista, 'id' | 'date'>`. Erro introduzido na Fase 17
  (commit `5b6af8f`), em arquivo que a Fatia 18-01 NÃO toca. O `vitest run` passa
  (TS não bloqueia execução dos testes) e o `npm run build` do Next exclui `*.test.ts`
  do bundle, então não afeta o build de produção. Deixado para uma limpeza futura de tipos
  nos testes da Fase 17.
