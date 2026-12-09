---
phase: quick-261209-lui
plan: 01
type: execute
wave: 1
depends_on: []
files_modified:
  - src/app/(authed)/planejamento/_lib/actions.ts
  - src/app/(authed)/planejamento/_components/InlineCategoriaTetoEditor.tsx
autonomous: true
requirements: [QUICK-261209-lui]
must_haves:
  truths:
    - "Na tela /limites, uma categoria COM limite exibe uma afordance visível de remover (ícone X e/ou texto 'Remover') ao lado do 'Limite R$ X'"
    - "Clicar em 'Remover' zera o limite da categoria (chama clearCategoriaTetoAction) sem precisar editar o input"
    - "A afordance de remover NÃO aparece quando a categoria não tem limite (limitCents === null)"
    - "Salvar, editar ou remover um limite reflete na hora na tela /limites (sem refresh manual)"
    - "Os botões do editor ('Definir limite de X' sem limite / 'Limite R$ X' com limite) têm estilo de pill coeso com o app, usando só tokens de cor"
    - "A edição inline (clicar no 'Limite R$ X' → vira input) continua funcionando como hoje"
  artifacts:
    - path: "src/app/(authed)/planejamento/_lib/actions.ts"
      provides: "revalidatePath('/limites') em saveCategoriaTetoAction e clearCategoriaTetoAction"
      contains: "revalidatePath('/limites')"
    - path: "src/app/(authed)/planejamento/_components/InlineCategoriaTetoEditor.tsx"
      provides: "Botão Remover visível + estilos de pill via tokens"
      contains: "Remover limite de"
  key_links:
    - from: "InlineCategoriaTetoEditor.tsx (botão Remover)"
      to: "clearCategoriaTetoAction"
      via: "onClick dentro de startTransition chama clearCategoriaTetoAction(month, categoryId)"
      pattern: "clearCategoriaTetoAction\\(month, categoryId\\)"
    - from: "clearCategoriaTetoAction / saveCategoriaTetoAction"
      to: "tela /limites"
      via: "revalidatePath('/limites') invalida o cache da rota após a mutação"
      pattern: "revalidatePath\\('/limites'\\)"
---

<objective>
Na tela Limites (/limites), tornar a remoção de limite de categoria VISÍVEL e deixar os botões do editor mais bonitos, além de garantir que salvar/editar/remover reflita na hora.

Hoje a capacidade de zerar o limite já existe (clearCategoriaTetoAction), mas só é alcançável clicando no texto "Limite R$ X", apagando o valor e saindo do input — não há botão. Além disso, as Server Actions revalidam /planejamento e /visao-geral, mas NÃO /limites (que virou página própria), então a mudança pode não refletir imediatamente. E os botões são texto simples com underline no hover.

Purpose: Dar ao usuário um controle explícito de "Remover limite" e consistência visual, mantendo intacta toda a lógica de cálculo/alertas e o schema.
Output: InlineCategoriaTetoEditor com botão de remover visível + estilos de pill via tokens; actions com revalidatePath('/limites') aditivo.
</objective>

<execution_context>
@$HOME/.claude/gsd-core/workflows/execute-plan.md
@$HOME/.claude/gsd-core/templates/summary.md
</execution_context>

<context>
@.planning/STATE.md
@./.claude/CLAUDE.md

@src/app/(authed)/planejamento/_lib/actions.ts
@src/app/(authed)/planejamento/_components/InlineCategoriaTetoEditor.tsx
@src/app/(authed)/planejamento/_components/CategoriaTetoList.tsx
@src/app/(authed)/limites/page.tsx
@src/lib/format.ts
@src/components/ui/skeleton.tsx

# Convenções já no repo (seguir, não reinventar):
# - lucide-react exporta o ícone `X` (ex.: lancamentos/_components/BatchActionBar.tsx: `import { Check, Tag, Trash2, X } from 'lucide-react'`)
# - Pills no padrão do app: `rounded-full` + `border border-border` + `bg-card` + `text-text-secondary`/`text-casa` + `min-h-[44px]` (ex.: lancamentos/_components/FilterBar.tsx)
# - `cn` vem de `@/lib/utils`
# - Tokens de cor disponíveis (claro E escuro) em src/app/globals.css: --casa, --casa-light, --border, --card, --text-primary, --text-secondary, --destructive. Usar via classes Tailwind (bg-casa, border-border, text-text-secondary, text-destructive). NÃO introduzir hex novo.
# - Valores monetários em font-mono (formatBRL)
</context>

<tasks>

<task type="auto">
  <name>Task 1: Revalidar /limites nas duas actions (aditivo)</name>
  <files>src/app/(authed)/planejamento/_lib/actions.ts</files>
  <action>
    Em saveCategoriaTetoAction: logo após a linha `revalidatePath('/visao-geral')` (dentro do bloco try, antes do `return { success: true }`), adicionar `revalidatePath('/limites')`. Manter os dois revalidatePath existentes intactos — é aditivo.

    Em clearCategoriaTetoAction: fazer o mesmo — após `revalidatePath('/visao-geral')` e antes do `return { success: true }`, adicionar `revalidatePath('/limites')`.

    Não mudar schema, validação Zod, getUserId, nem a lógica dos services. Apenas as duas novas chamadas de revalidação.
  </action>
  <verify>
    <automated>grep -c "revalidatePath('/limites')" "src/app/(authed)/planejamento/_lib/actions.ts"</automated>
  </verify>
  <done>Ambas as actions (save e clear) chamam revalidatePath('/limites') em adição aos revalidatePath('/planejamento') e revalidatePath('/visao-geral') já existentes. O grep retorna 2.</done>
</task>

<task type="auto">
  <name>Task 2: Botão Remover visível + estilos de pill no InlineCategoriaTetoEditor</name>
  <files>src/app/(authed)/planejamento/_components/InlineCategoriaTetoEditor.tsx</files>
  <action>
    Reestilizar o estado não-editando (bloco `if (!editing)`) e adicionar uma afordance VISÍVEL de remover, sem alterar a lógica de parse/transition já existente (handleBlur e as chamadas a save/clear permanecem como estão).

    Imports: adicionar `import { X } from 'lucide-react'` e `import { cn } from '@/lib/utils'` (seguindo o padrão de outros componentes do repo).

    Estado SEM limite (limitCents === null): o botão "Definir limite de <categoria>" deve virar um pill discreto em vez de texto com underline. Usar classes coesas com o app: `min-h-[44px]`, `inline-flex items-center`, `rounded-full`, `border border-border`, `bg-card`, `px-4`, `text-sm font-medium`, `text-text-secondary`, hover suave via `hover:text-casa` e `hover:border-casa` (transição com `transition-colors`). Remover o `hover:underline`. Manter o `onClick` que entra em modo edição (setEditing(true) + setRawValue('')).

    Estado COM limite (limitCents !== null): renderizar DOIS controles lado a lado, equilibrados, num container `inline-flex items-center gap-1`:
      1. Botão "Limite R$ X" clicável para editar (mantém o onClick de edição inline). Estilizar como pill clicável: `min-h-[44px] inline-flex items-center rounded-full border border-border bg-card px-4 text-sm font-medium font-mono text-casa transition-colors hover:border-casa`. O valor monetário continua em font-mono via formatBRL. Sem underline.
      2. Botão "Remover" ao lado: pequeno botão com ícone `X` (lucide, size padrão do app — `className="h-4 w-4"`) e `aria-label={`Remover limite de ${categoryName}`}`. Alvo de toque: `min-h-[44px] min-w-[44px]`, `inline-flex items-center justify-center`, `rounded-full`, `text-text-secondary`, hover `hover:text-destructive hover:bg-destructive/10 transition-colors`. type="button". onClick: dentro de `startTransition(async () => { await clearCategoriaTetoAction(month, categoryId) })` — chamando a action diretamente (sem passar pelo input). Como só aparece quando limitCents !== null, não precisa da checagem extra de no-op.

    A afordance de remover SÓ existe no ramo "com limite" — garantir que ela não é renderizada quando limitCents === null.

    Manter intactos: o ramo `if (isPending) return <Skeleton ... />`, o ramo de input (editing === true) e todo o handleBlur. Não tocar em CategoriaTetoList.tsx — a interface de props do componente não muda.

    Usar SOMENTE tokens (bg-card, border-border, text-casa, text-text-secondary, text-destructive) — nenhum hex novo, dark-mode safe. Textos em pt-BR.
  </action>
  <verify>
    <automated>prisma generate && rm -rf .next && next build 2>&1 | tail -20</automated>
  </verify>
  <done>Build passa (sem --turbopack). No estado com limite, o editor mostra o pill "Limite R$ X" + um botão com ícone X e aria-label "Remover limite de <categoria>" que chama clearCategoriaTetoAction direto; no estado sem limite mostra o pill "Definir limite de <categoria>" sem botão de remover. Edição inline (clicar → input) segue funcionando. Sem hex novo; só tokens.</done>
</task>

</tasks>

<verification>
- `grep -c "revalidatePath('/limites')" "src/app/(authed)/planejamento/_lib/actions.ts"` retorna 2.
- `prisma generate && rm -rf .next && next build` conclui sem erros (NUNCA --turbopack).
- `npx vitest run` continua verde (nenhum teste existente quebrado; teste de UI é opcional aqui).
- Inspeção manual na tela /limites (mês com ao menos uma categoria com limite): botão "Remover" visível, zera o limite ao clicar e a lista atualiza na hora; categorias sem limite não mostram "Remover".
</verification>

<success_criteria>
- Afordance de remover limite visível e acessível (aria-label, ≥44px) apenas quando há limite.
- Clicar em Remover chama clearCategoriaTetoAction(month, categoryId) direto, com estado pendente via Skeleton como já acontece.
- saveCategoriaTetoAction e clearCategoriaTetoAction revalidam também /limites (aditivo).
- Botões do editor estilizados como pills coesos, só com tokens (claro e escuro), valores em font-mono, edição inline preservada.
- Nenhuma mudança de lógica de cálculo/alertas ou schema; sem migration.
</success_criteria>

<output>
Create `.planning/quick/261209-lui-limites-botao-remover-limite-revalidar-l/261209-lui-SUMMARY.md` when done.
</output>
