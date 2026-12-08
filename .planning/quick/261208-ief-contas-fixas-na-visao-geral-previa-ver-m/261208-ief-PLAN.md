---
quick_id: 261208-ief
type: quick
autonomous: true
files_modified:
  - src/app/(authed)/visao-geral/_components/ContasFixasBloco.tsx
---

<objective>
No card "Despesas a pagar" / Contas fixas da Visão Geral, a lista inteira de contas do mês é despejada (pode ficar enorme). Mudar para: mostrar só uma **prévia** (primeiras N contas) e, quando houver mais, um botão **"Ver todas (N)"** que abre um **modal (Dialog)** com a lista completa. Puro visual, readOnly, sem mexer em dado/cálculo/schema. O componente hoje só é usado na Visão Geral (readOnly) — as outras referências são comentários.
</objective>

<tasks>

<task type="auto">
  <name>Task 1: Prévia + "Ver todas" em modal no ContasFixasBloco</name>
  <files>src/app/(authed)/visao-geral/_components/ContasFixasBloco.tsx</files>
  <read_first>
    - src/app/(authed)/visao-geral/_components/ContasFixasBloco.tsx (lista atual nas linhas ~98-163)
    - src/components/ui/dialog.tsx (Dialog disponível — API)
  </read_first>
  <action>
1. Extrair o markup do `<li>` de cada linha (linhas ~101-160) para um helper interno reutilizável (ex.: uma função `renderLinha(l)` dentro do componente, ou um pequeno subcomponente), para usar o MESMO render na prévia e no modal — sem duplicar código e sem alterar o conteúdo/estilo da linha.
2. Definir `const PREVIEW = 4`. Em vez de mapear `linhas` inteiro no `<ul>` inline, mapear só `linhas.slice(0, PREVIEW)`.
3. Quando `linhas.length > PREVIEW`, renderizar abaixo da `<ul>` um botão discreto **"Ver todas (N)"** (N = `linhas.length`), `min-h-[44px]`, que abre um `Dialog`.
4. O `Dialog` (reusar `src/components/ui/dialog.tsx`) tem título "Despesas a pagar" (ou "Contas fixas do mês") e, no corpo, a lista COMPLETA (`linhas.map(renderLinha)`) dentro de um container rolável (ex.: `max-h-[70vh] overflow-y-auto`). Estado de abertura via `useState` (já importado).
5. Manter tudo que já existe: cabeçalho, total/em aberto, estados vazios, botão "gerar contas do mês" (só !readOnly), "marcar pago"/MarcarPagoDialog (só !readOnly). O modo readOnly da Visão Geral continua sem controles de mutação — no modal também é só leitura quando readOnly.
6. pt-BR. Sem novo pacote. Sem mudar dado/cálculo.
  </action>
  <acceptance_criteria>
    - Na Visão Geral, o card mostra no máximo 4 contas inline; com mais de 4, aparece "Ver todas (N)" que abre o Dialog com a lista completa rolável.
    - A linha (nome/vencimento/valor/status) é renderizada pelo mesmo helper na prévia e no modal — sem duplicação.
    - readOnly preservado (sem "marcar pago"/"gerar" quando readOnly); estados vazios e "Tudo pago ✓" intactos.
    - `npm run build` e `npx vitest run` verdes.
  </acceptance_criteria>
  <verify>grep -q "Ver todas" src/app/\(authed\)/visao-geral/_components/ContasFixasBloco.tsx && grep -q "Dialog" src/app/\(authed\)/visao-geral/_components/ContasFixasBloco.tsx && echo OK</verify>
  <done>Prévia + modal "ver todas" no card de contas fixas da Visão Geral.</done>
</task>

</tasks>

<verification>
- `npm run build` e `npx vitest run` verdes.
- Visão Geral → card "Despesas a pagar": prévia curta + "Ver todas (N)" abrindo modal com a lista completa. Nada de dado/cálculo mudou.
</verification>

<output>
Create `.planning/quick/261208-ief-contas-fixas-na-visao-geral-previa-ver-m/261208-ief-SUMMARY.md` when done
</output>
