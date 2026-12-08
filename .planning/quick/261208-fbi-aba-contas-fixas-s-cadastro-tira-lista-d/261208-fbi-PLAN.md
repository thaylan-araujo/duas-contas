---
quick_id: 261208-fbi
type: quick
autonomous: true
files_modified:
  - src/app/(authed)/lancamentos/_components/ContasFixasTabContent.tsx
  - src/app/(authed)/contas-fixas/_components/GerarContasMesButton.tsx
---

<objective>
A aba Contas fixas mostra a lista de "contas do mês" (ContasFixasBloco) que DUPLICA o que já aparece na Visão Geral e em Lançamentos. Reorganizar: a aba vira **só o cadastro** (Contas fixas cadastradas + Gastos do ano), com um botão **"Gerar contas do mês"**. As contas do mês (a pagar) ficam só na Visão Geral (leitura) e em Lançamentos (com marcar pago). Visão Geral NÃO muda (segue readOnly).
</objective>

<tasks>

<task type="auto">
  <name>Task 1: Extrair botão "Gerar contas do mês" (client)</name>
  <files>src/app/(authed)/contas-fixas/_components/GerarContasMesButton.tsx</files>
  <read_first>
    - src/app/(authed)/visao-geral/_components/ContasFixasBloco.tsx (handleGerar/gerarContasDoMesAction — ~linha 50)
  </read_first>
  <action>
Crie `GerarContasMesButton.tsx` (client component) que reproduz o handleGerar do ContasFixasBloco: props `{ month: string }`; usa `useTransition`, chama `gerarContasDoMesAction(month)` (import de `@/app/(authed)/visao-geral/_lib/actions`), mostra "Gerando…" enquanto pende e uma mensagem de erro se `!result.success`. Botão `variant="outline"`, `min-h-[44px]`, rótulo "Gerar contas do mês". pt-BR.
  </action>
  <acceptance_criteria>
    - Componente novo chama `gerarContasDoMesAction`; botão ≥44px, "Gerar contas do mês".
    - `npm run build` passa.
  </acceptance_criteria>
  <verify>test -f "src/app/(authed)/contas-fixas/_components/GerarContasMesButton.tsx" && grep -q "gerarContasDoMesAction" "src/app/(authed)/contas-fixas/_components/GerarContasMesButton.tsx" && echo OK</verify>
  <done>Botão standalone de gerar contas do mês criado.</done>
</task>

<task type="auto">
  <name>Task 2: Aba Contas fixas = só cadastro (remover a lista do mês)</name>
  <files>src/app/(authed)/lancamentos/_components/ContasFixasTabContent.tsx</files>
  <read_first>
    - src/app/(authed)/lancamentos/_components/ContasFixasTabContent.tsx
  </read_first>
  <action>
Reorganize a aba:
1. REMOVER o `import { ContasFixasBloco }` e a seção "Contas do mês" (o `<ContasFixasBloco .../>`).
2. A aba fica com DUAS seções, com título + respiro (gap-8, mesmo padrão): 
   - **"Contas fixas cadastradas"** — FixedAccountTable + "Nova conta fixa" (NewFixedAccountButton) + o `<GerarContasMesButton month={currentMonth} />` (só quando houver fixas cadastradas, usando o `temFixasCadastradas` que a página já calcula). Logo abaixo, uma linha discreta: "As contas fixas do mês aparecem na Visão Geral e em Lançamentos."
   - **"Gastos do ano"** — AnnualExpenseTable + "Novo gasto anual".
3. Manter o carregamento de dados (loadContasFixasData etc.) e tudo mais; só remover o bloco do mês e acrescentar o botão de gerar + a nota.
Não tocar na Visão Geral (ContasFixasBloco lá segue readOnly).
  </action>
  <acceptance_criteria>
    - `ContasFixasTabContent` NÃO importa nem renderiza mais `ContasFixasBloco`.
    - Tem GerarContasMesButton + a nota "aparecem na Visão Geral e em Lançamentos".
    - FixedAccountTable e AnnualExpenseTable permanecem; `npm run build` e `npx vitest run` verdes.
  </acceptance_criteria>
  <verify>! grep -q "ContasFixasBloco" "src/app/(authed)/lancamentos/_components/ContasFixasTabContent.tsx" && grep -q "GerarContasMesButton" "src/app/(authed)/lancamentos/_components/ContasFixasTabContent.tsx" && echo OK</verify>
  <done>Aba = só cadastro + gerar; sem duplicar a lista do mês.</done>
</task>

</tasks>

<verification>
- `npm run build` e `npx vitest run` verdes.
- Aba Contas fixas: só "Contas fixas cadastradas" (+ Nova conta fixa + Gerar contas do mês + nota) e "Gastos do ano". Sem a lista do mês. Visão Geral inalterada (leitura).
</verification>

<output>
Create `.planning/quick/261208-fbi-aba-contas-fixas-s-cadastro-tira-lista-d/261208-fbi-SUMMARY.md` when done
</output>
