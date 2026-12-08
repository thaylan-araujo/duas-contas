# Deferred items — Fase 34

## Pré-existente (fora de escopo da 34-03)

- `npx tsc --noEmit -p tsconfig.json` reporta erros em
  `src/app/(authed)/lancamentos/_lib/lista-visual.test.ts` (linhas ~94-112): o
  helper `linha(over)` tipa `over` como `Partial<LinhaComDesc> & Pick<LinhaLista,'id'|'date'>`,
  mas os testes de `calcularTotais` chamam `linha({ id, type, status, amountCents })`
  sem `date`. Esses testes foram escritos na Fase 16 e **não** são tocados pela 34-03.
  - Impacto: NENHUM no build (`next build` não typechecka arquivos de teste) nem no
    `vitest run` (passa 100%). Só aparece em `tsc -p tsconfig.json` manual.
  - Correção futura: afrouxar o `date` no helper `linha` (ex.: tornar `date` opcional
    e default `new Date(0)`), ou marcar o Pick como `'id'` apenas. Fora do escopo desta fatia.
