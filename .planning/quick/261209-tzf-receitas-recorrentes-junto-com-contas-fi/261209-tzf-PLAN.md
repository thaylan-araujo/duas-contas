---
phase: quick-261209-tzf
plan: 01
type: execute
wave: 1
depends_on: []
files_modified:
  - prisma/schema.prisma
  - prisma/migrations/
  - src/app/(authed)/visao-geral/_lib/geracao-mensal.ts
  - src/app/(authed)/visao-geral/_lib/geracao-mensal.test.ts
  - src/app/(authed)/contas-fixas/_lib/schema.ts
  - src/app/(authed)/contas-fixas/_components/FixedAccountSheet.tsx
  - src/app/(authed)/contas-fixas/_components/FixedAccountTable.tsx
  - src/app/(authed)/contas-fixas/_components/NewEntityButtons.tsx
  - src/app/(authed)/lancamentos/_components/ContasFixasTabContent.tsx
  - spec.md
autonomous: true
requirements: [FIXA-01]
user_setup: []

must_haves:
  truths:
    - "Toda conta fixa já existente continua sendo DESPESA após a migração (zero quebra)"
    - "Usuário cadastra uma 'Receita recorrente' na tela Contas fixas escolhendo o tipo Receita"
    - "Ao gerar as contas do mês, cada receita recorrente vira uma Transaction ENTRADA com status PAGO no dia escolhido"
    - "A receita recorrente gerada entra no 'dinheiro do mês' (soma de ENTRADA) e aparece na lista de Lançamentos"
    - "A receita recorrente NÃO aparece em 'A pagar', no bloco 'Contas fixas' do dashboard nem no calendário (todos filtram SAIDA)"
    - "Re-gerar o mês não duplica a receita (uma linha por fixa por mês via @@unique fixedAccountId+dueDate)"
    - "A tela Contas fixas mostra duas seções: Contas fixas (despesas) e Receitas recorrentes"
  artifacts:
    - path: "prisma/schema.prisma"
      provides: "Enum de direção + campo direcao em FixedAccount com default DESPESA"
      contains: "direcao"
    - path: "src/app/(authed)/visao-geral/_lib/geracao-mensal.ts"
      provides: "Geração mensal gera ENTRADA PAGO para fixas de direção RECEITA"
      contains: "RECEITA"
    - path: "src/app/(authed)/visao-geral/_lib/geracao-mensal.test.ts"
      provides: "Testes puros da montagem da linha de receita recorrente"
      contains: "RECEITA"
    - path: "src/app/(authed)/contas-fixas/_lib/schema.ts"
      provides: "Campo direcao no zod da conta fixa com default DESPESA"
      contains: "direcao"
    - path: "src/app/(authed)/contas-fixas/_components/FixedAccountSheet.tsx"
      provides: "Controle Despesa/Receita no form; esconde parcelamento e a-definir quando receita"
      contains: "RECEITA"
    - path: "src/app/(authed)/contas-fixas/_components/FixedAccountTable.tsx"
      provides: "Lista reaproveitada que serve tanto despesa quanto receita (rótulos adequados)"
    - path: "src/app/(authed)/lancamentos/_components/ContasFixasTabContent.tsx"
      provides: "Duas seções: Contas fixas (despesas) e Receitas recorrentes"
      contains: "Receitas recorrentes"
  key_links:
    - from: "src/app/(authed)/contas-fixas/_components/FixedAccountSheet.tsx"
      to: "src/app/(authed)/contas-fixas/_lib/schema.ts"
      via: "o form submete `direcao` validado pelo fixedAccountSchema"
      pattern: "direcao"
    - from: "src/app/(authed)/visao-geral/_lib/geracao-mensal.ts"
      to: "prisma/schema.prisma"
      via: "a geração lê FixedAccount.direcao e cria Transaction ENTRADA/PAGO"
      pattern: "direcao"
    - from: "src/app/(authed)/lancamentos/_components/ContasFixasTabContent.tsx"
      to: "src/app/(authed)/contas-fixas/_components/FixedAccountTable.tsx"
      via: "a aba separa fixedAccounts por direcao e renderiza duas tabelas"
      pattern: "direcao"
---

<objective>
Permitir cadastrar RECEITAS recorrentes (Casa) junto com as Contas fixas, reaproveitando toda a infra existente de fixas (CRUD, geração mensal, cards). Toda receita recorrente entra automaticamente, todo mês, como uma Transaction ENTRADA já recebida (status PAGO), no dia escolhido, usando a categoria da fixa.

Purpose: hoje o usuário só consegue cadastrar DESPESAS fixas. Ele quer que rendas que se repetem todo mês (ex.: salário, aluguel que recebe) apareçam sozinhas no "dinheiro do mês" sem precisar lançar na mão. Decisão do usuário: cadastrar JUNTO com Contas fixas (reaproveitar a infra) e gerar JÁ RECEBIDA.

Output: migração aditiva (campo de direção na FixedAccount), geração mensal que entende direção, form com toggle Despesa/Receita, tela em duas seções, e spec.md atualizado de forma aditiva.

Restrições inegociáveis:
- Migração ADITIVA (ADD COLUMN com DEFAULT) — nunca apaga/zera dados; rodar no DIRECT_URL (porta 5432).
- Casa-only; userId sempre da sessão. pt-BR; valores R$ 1.234,56; cores via tokens; alvos de toque >=44px.
- Não quebrar despesas fixas nem parcelamento existentes. Receitas NÃO usam isVariableAmount/estimativa/parcelamento (valor fixo simples).
- Build: `npx prisma generate && rm -rf .next && npx next build` (NUNCA --turbopack). Testes: `npx vitest run`. Tudo verde.
</objective>

<execution_context>
@$HOME/.claude/gsd-core/workflows/execute-plan.md
@$HOME/.claude/gsd-core/templates/summary.md
</execution_context>

<context>
@.planning/STATE.md
@./CLAUDE.md
@./.claude/CLAUDE.md
@prisma/schema.prisma
@src/app/(authed)/visao-geral/_lib/geracao-mensal.ts
@src/app/(authed)/visao-geral/_lib/geracao-mensal.test.ts
@src/app/(authed)/contas-fixas/_lib/schema.ts
@src/app/(authed)/contas-fixas/_components/FixedAccountSheet.tsx
@src/app/(authed)/contas-fixas/_components/FixedAccountTable.tsx
@src/app/(authed)/contas-fixas/_components/NewEntityButtons.tsx
@src/app/(authed)/lancamentos/_components/ContasFixasTabContent.tsx
</context>

<tasks>

<task type="auto" tdd="true">
  <name>Task 1: Migração aditiva — campo de direção na FixedAccount (MUDA O BANCO)</name>
  <files>prisma/schema.prisma, prisma/migrations/</files>
  <behavior>
    Comportamento esperado da coluna nova:
    - Toda linha FixedAccount já existente passa a ter direcao = DESPESA (default), sem perder nenhum dado.
    - É possível gravar direcao = RECEITA em novas fixas.
    - O default no nível do banco (ADD COLUMN ... DEFAULT 'DESPESA' NOT NULL) garante retrocompatibilidade de inserts antigos.
  </behavior>
  <action>
    ATENÇÃO: esta task ALTERA O BANCO. É ADITIVA (ADD COLUMN com DEFAULT) — não apaga nem zera dados.

    Em `prisma/schema.prisma`:
    1. Criar um enum próprio de direção da conta fixa (NÃO reusar TransactionType — manter o domínio da fixa separado do domínio da Transaction e evitar confusão SAIDA/ENTRADA no cadastro). Nome do enum: `DirecaoFixa` com dois membros `DESPESA` e `RECEITA`. Colocar junto dos outros enums (perto de TipoRecorrencia). Adicionar comentário curto pt-BR explicando: DESPESA = conta fixa a pagar (comportamento atual); RECEITA = receita recorrente que entra já recebida.
    2. No model `FixedAccount`, adicionar o campo `direcao  DirecaoFixa @default(DESPESA)`. O `@default(DESPESA)` é o que preserva as fixas existentes como despesa (zero quebra). Colocar logo após `amountCents` (antes de `autoDebit`) para leitura natural.

    Rodar a migration usando o DIRECT_URL (porta 5432 — nunca o pooler 6543, que trava em migration):
    `npx prisma migrate dev --name add_fixedaccount_direcao`
    seguido de `npx prisma generate`.

    Conferir no arquivo SQL gerado que a operação é `ADD COLUMN "direcao" "DirecaoFixa" NOT NULL DEFAULT 'DESPESA'` (aditiva) e que NÃO há DROP/ALTER destrutivo. Anotar o nome exato do diretório da migration gerada para registrar no SUMMARY.

    Se o `migrate dev` reclamar de drift ou pedir reset, NÃO aceitar reset (perderia dados) — parar e reportar o motivo no SUMMARY.
  </action>
  <verify>
    <automated>cd /Users/thaylanaraujo/Projects/duas-contas && npx prisma validate && grep -rl "ADD COLUMN \"direcao\"" prisma/migrations/*/migration.sql && grep -c "DEFAULT 'DESPESA'" $(grep -rl "ADD COLUMN \"direcao\"" prisma/migrations/*/migration.sql)</automated>
  </verify>
  <done>
    Enum DirecaoFixa existe; FixedAccount tem `direcao DirecaoFixa @default(DESPESA)`; migration gerada é aditiva (ADD COLUMN com DEFAULT 'DESPESA' NOT NULL), sem DROP; `npx prisma generate` rodou; nome do diretório da migration anotado no SUMMARY.
  </done>
</task>

<task type="auto" tdd="true">
  <name>Task 2: Geração mensal entende direção + validação zod (receita → ENTRADA PAGO)</name>
  <files>src/app/(authed)/visao-geral/_lib/geracao-mensal.ts, src/app/(authed)/visao-geral/_lib/geracao-mensal.test.ts, src/app/(authed)/contas-fixas/_lib/schema.ts</files>
  <behavior>
    Função pura nova em geracao-mensal.ts (ex.: `montarLinhaPorDirecao`) que, dada a direção da fixa, devolve o par (type, status) da Transaction:
    - direcao DESPESA → { type: 'SAIDA', status: 'EM_ABERTO' } (comportamento atual, byte-idêntico).
    - direcao RECEITA → { type: 'ENTRADA', status: 'PAGO' } (já recebida).
    Testes (RED primeiro):
    - DESPESA devolve SAIDA/EM_ABERTO.
    - RECEITA devolve ENTRADA/PAGO.
    - valorLinhaGerada para receita: valor fixo (amountCents = valor da fixa, estimatedCents = null) — receita NUNCA usa isVariableAmount.
  </behavior>
  <action>
    Objetivo: a geração mensal passa a criar a linha certa conforme a direção da fixa, SEM quebrar as despesas.

    Em `src/app/(authed)/contas-fixas/_lib/schema.ts` (fazer PRIMEIRO, para o tipo fluir):
    - Em `fixedAccountBase`, adicionar `direcao: z.enum(['DESPESA', 'RECEITA']).default('DESPESA')`. O `.default('DESPESA')` mantém a retrocompat: input sem direcao parseia como DESPESA (mesmo idioma de `recorrencia`). O campo flui sozinho pelo service (spread `data`) e pelo action (`...parsed.data`).

    Em `src/app/(authed)/visao-geral/_lib/geracao-mensal.ts`:
    - Criar a função PURA `montarLinhaPorDirecao(direcao: string): { type: 'SAIDA' | 'ENTRADA'; status: 'EM_ABERTO' | 'PAGO' }`. RECEITA → ENTRADA/PAGO; qualquer outra coisa (inclusive DESPESA) → SAIDA/EM_ABERTO (default seguro — fixa antiga sem direcao cai no comportamento atual). Documentar com comentário pt-BR.
    - Em `gerarContasDoMesService`, dentro do loop `for (const conta of faltantes)`:
      - Para RECEITA: forçar o caminho simples — NÃO calcular estimativa, NÃO tratar isVariableAmount (receita é sempre valor fixo). Montar amountCents = conta.amountCents e estimatedCents = null diretamente. A decisão de parcelamento (`decidirLinhaDoMes`) vale só para DESPESA; receita gera todo mês com description = conta.name (não há "N/total" em receita). Manter o STOP CONDITION do parcelamento intacto SÓ no ramo despesa.
      - Derivar `{ type, status }` de `montarLinhaPorDirecao(conta.direcao)`.
      - No `prisma.transaction.create`, trocar os literais fixos `type: 'SAIDA'` e `status: 'EM_ABERTO'` pelos valores derivados. Manter `date = vencimento` e `dueDate = vencimento` TAMBÉM para a receita (mesmo sendo PAGO) — é isso que faz o `@@unique([fixedAccountId, dueDate])` garantir uma linha por mês por fixa e a idempotência (não duplica em re-geração). `categoryId = conta.categoryId ?? categoria.id` continua valendo (receita escolhe categoria como qualquer lançamento; fallback "Contas fixas" se null, igual à despesa). `empresaId: null` (Casa).
    - O guard de idempotência `fixasFaltandoGerar` e o try/catch de P2002 já cobrem receita (olham por fixedAccountId no mês, independentemente de type) — confirmar que NÃO precisa mudar e não mudar.
    - Nota sobre getEstimativaMesAnterior: ele filtra `type: 'SAIDA'` e só é chamado no ramo despesa (isVariableAmount) — receita nunca o aciona, então fica intocado.

    Em `src/app/(authed)/visao-geral/_lib/geracao-mensal.test.ts`:
    - Adicionar describe para `montarLinhaPorDirecao` cobrindo os três casos do bloco behavior (DESPESA→SAIDA/EM_ABERTO, RECEITA→ENTRADA/PAGO, valor desconhecido→SAIDA/EM_ABERTO como default seguro).
    - Seguir o estilo existente do arquivo (describe/it/expect, vitest).
  </action>
  <verify>
    <automated>cd /Users/thaylanaraujo/Projects/duas-contas && npx vitest run src/app/\(authed\)/visao-geral/_lib/geracao-mensal.test.ts</automated>
  </verify>
  <done>
    `montarLinhaPorDirecao` existe e é testada (RECEITA→ENTRADA/PAGO, DESPESA→SAIDA/EM_ABERTO); `gerarContasDoMesService` cria ENTRADA/PAGO para fixas RECEITA com date=dueDate=dia escolhido, valor fixo e categoria da fixa; despesas e parcelamento inalterados; `direcao` no schema com default DESPESA; vitest verde.
  </done>
</task>

<task type="auto">
  <name>Task 3: Form Despesa/Receita, duas seções na tela e spec.md</name>
  <files>src/app/(authed)/contas-fixas/_components/FixedAccountSheet.tsx, src/app/(authed)/contas-fixas/_components/FixedAccountTable.tsx, src/app/(authed)/contas-fixas/_components/NewEntityButtons.tsx, src/app/(authed)/lancamentos/_components/ContasFixasTabContent.tsx, spec.md</files>
  <action>
    Objetivo: deixar o usuário escolher Despesa/Receita no form e separar a tela em duas seções, reaproveitando os componentes existentes.

    `src/app/(authed)/contas-fixas/_components/FixedAccountSheet.tsx`:
    - Em `ExistingFixedAccount`, adicionar `direcao: 'DESPESA' | 'RECEITA'`.
    - No `useForm` defaultValues e nos dois `reset(...)` (ramo account e ramo criação), incluir `direcao`. Na criação, aceitar uma prop opcional para pré-selecionar a direção (ver NewEntityButtons) — default 'DESPESA'.
    - Adicionar um controle de tipo "Despesa fixa | Receita fixa" no topo do form (antes de Nome), ligado ao campo `direcao` via Controller. Pode ser dois botões segmentados ou um Switch com rótulo claro; alvo de toque >=44px; cores via tokens; textos pt-BR.
    - Quando `direcao === 'RECEITA'`: ESCONDER os campos que não se aplicam — o toggle "É parcelado?" (e os campos de parcela) e o toggle "Valor variável (a definir)". Também forçar recorrencia='FIXA' e isVariableAmount=false no submit do ramo receita, para nunca gravar parcelamento/a-definir numa receita. Ajustar rótulos pt-BR: para receita, "Dia de vencimento" vira "Dia que recebe" e "Valor" permanece "Valor" (sem o texto de luz/água). Nome, valor, dia e categoria continuam aparecendo.
    - O título do Sheet deve refletir o tipo: "Nova receita recorrente" / "Editar receita recorrente" quando RECEITA; "Nova conta fixa" / "Editar conta fixa" quando DESPESA.

    `src/app/(authed)/contas-fixas/_components/NewEntityButtons.tsx`:
    - `NewFixedAccountButton` deve permitir escolher a direção. Opção recomendada: passar uma prop `direcao` (default 'DESPESA') e renderizar o rótulo do botão de acordo ("Nova conta fixa" vs "Nova receita recorrente"), repassando `direcao` ao FixedAccountSheet como a direção inicial da criação. Assim a seção Despesas usa `<NewFixedAccountButton categories={...} />` e a seção Receitas usa `<NewFixedAccountButton categories={...} direcao="RECEITA" />`.

    `src/app/(authed)/contas-fixas/_components/FixedAccountTable.tsx`:
    - A lista deve servir tanto despesa quanto receita. Adicionar uma prop opcional `direcao` (default 'DESPESA') para ajustar rótulos: em RECEITA, o texto "Vence dia X" vira "Recebe dia X". O selo "Débito automático" só faz sentido em despesa — em receita, não exibir. O empty state de receita deve ter texto próprio (ex.: "Nenhuma receita recorrente cadastrada" + convite). Editar/Excluir continuam reusando FixedAccountSheet/DeleteEntityDialog. Garantir que `acc.direcao` seja repassado ao FixedAccountSheet no editing (o objeto `acc` já é ExistingFixedAccount, que agora tem direcao).

    `src/app/(authed)/lancamentos/_components/ContasFixasTabContent.tsx` (corpo real da página /contas-fixas):
    - Separar `fixedAccounts` por direção: `despesas = fixedAccounts.filter(f => f.direcao !== 'RECEITA')` e `receitas = fixedAccounts.filter(f => f.direcao === 'RECEITA')`.
    - Renderizar DUAS seções (cada uma no mesmo cartão `rounded-card border border-border bg-card p-6`):
      1. "Contas fixas cadastradas" (despesas) — como hoje: FixedAccountTable com `accounts={despesas}`, o botão Gerar contas do mês (quando temFixasCadastradas) e `<NewFixedAccountButton categories={categories} />`.
      2. "Receitas recorrentes" (NOVA seção, antes de "Gastos do ano"): subtítulo pt-BR explicando que entram sozinhas já recebidas todo mês; `<FixedAccountTable accounts={receitas} categories={categories} direcao="RECEITA" />` e `<NewFixedAccountButton categories={categories} direcao="RECEITA" />`.
    - O botão "Gerar contas do mês" já chama a mesma gerarContasDoMesAction — como a geração (Task 2) agora cobre receitas, o mesmo botão passa a gerar também as receitas; não precisa de botão novo.

    `spec.md` (atualização ADITIVA — sem remover nada):
    - Na seção "### 4. Contas fixas, gastos do ano e metas (Casa)" (perto da linha 106), adicionar um item descrevendo Receitas recorrentes: cadastradas junto com as contas fixas, com nome, dia que recebe, valor e categoria; todo mês entram sozinhas como ENTRADA já recebida (status pago) no dia escolhido, somando ao "dinheiro do mês"; não aparecem em "A pagar" nem no calendário de vencimentos (que são só de saídas). Manter o tom e o formato dos itens vizinhos.
  </action>
  <verify>
    <automated>cd /Users/thaylanaraujo/Projects/duas-contas && npx prisma generate && rm -rf .next && npx next build 2>&1 | tail -20 && grep -c "Receitas recorrentes" "src/app/(authed)/lancamentos/_components/ContasFixasTabContent.tsx"</automated>
  </verify>
  <done>
    Form tem controle Despesa/Receita; em RECEITA esconde parcelamento e "a definir" e usa rótulos "Dia que recebe"; tela /contas-fixas mostra seção "Receitas recorrentes" separada das despesas; NewFixedAccountButton abre o tipo certo; FixedAccountTable serve despesa e receita com rótulos adequados; spec.md descreve receitas recorrentes de forma aditiva; `next build` (sem --turbopack) passa limpo.
  </done>
</task>

</tasks>

<threat_model>
## Trust Boundaries

| Boundary | Description |
|----------|-------------|
| client form → Server Action | input da nova fixa (incluindo `direcao`) cruza aqui; validado por zod |
| Server Action → Prisma/DB | criação/atualização da fixa e geração mensal de Transactions |
| migration CLI → Postgres | ALTER TABLE aditivo na FixedAccount |

## STRIDE Threat Register

| Threat ID | Category | Component | Disposition | Mitigation Plan |
|-----------|----------|-----------|-------------|-----------------|
| T-tzf-01 | Tampering | `direcao` vindo do form | mitigate | `z.enum(['DESPESA','RECEITA']).default('DESPESA')` no fixedAccountSchema — valor fora do enum é rejeitado; default seguro |
| T-tzf-02 | Elevation of Privilege | IDOR na fixa (ler/editar de outro usuário) | mitigate | ownership guard existente `findFirst({ id, userId })` em update/delete; userId sempre da sessão (getUserId), nunca do input — inalterado |
| T-tzf-03 | Tampering | migration destrutiva apagando dados | mitigate | operação é ADD COLUMN DEFAULT (aditiva); rodar no DIRECT_URL (5432); verificar SQL por DROP; nunca aceitar reset (Task 1) |
| T-tzf-04 | Information Disclosure | receita (ENTRADA) vazando para blocos SAIDA-only | accept | "A pagar", bloco Contas fixas e calendário já filtram `type: 'SAIDA'`; ENTRADA naturalmente não aparece — verificado por leitura, sem novo filtro necessário |
| T-tzf-05 | Tampering | duplicação de linha em re-geração | mitigate | `@@unique([fixedAccountId, dueDate])` preservado; receita grava dueDate = dia do mês mesmo sendo PAGO → double-tap cai no catch P2002 |
| T-tzf-SC | Tampering | npm/pip/cargo installs | mitigate | nenhum pacote novo é instalado neste plano — não há superfície de supply-chain |
</threat_model>

<verification>
- `npx prisma validate` passa; migration aditiva verificada (ADD COLUMN DEFAULT 'DESPESA', sem DROP).
- `npx vitest run` todo verde (inclui os novos testes de `montarLinhaPorDirecao`).
- `npx prisma generate && rm -rf .next && npx next build` (NUNCA --turbopack) compila sem erro de tipo.
- Manual (o usuário confere): cadastrar uma receita recorrente na tela Contas fixas → gerar contas do mês → a receita aparece como ENTRADA paga em Lançamentos e soma no "dinheiro do mês"; NÃO aparece em "A pagar" nem no calendário; re-gerar o mês não duplica.
</verification>

<success_criteria>
- Migração aditiva aplicada sem perda de dados; toda fixa existente é DESPESA.
- Receita recorrente cadastrável junto das contas fixas, com nome/dia/valor/categoria.
- Geração mensal cria ENTRADA PAGO no dia escolhido para fixas RECEITA; idempotente.
- Despesas fixas e parcelamento continuam funcionando exatamente como antes.
- Tela em duas seções (Contas fixas / Receitas recorrentes); spec.md atualizado aditivo.
- Build sem --turbopack e vitest verdes.
</success_criteria>

<output>
Create `.planning/quick/261209-tzf-receitas-recorrentes-junto-com-contas-fi/261209-tzf-SUMMARY.md` when done.
Anotar no SUMMARY o nome exato do diretório da migration gerada (Task 1).
</output>