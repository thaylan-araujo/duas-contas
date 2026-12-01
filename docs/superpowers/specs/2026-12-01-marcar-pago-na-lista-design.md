# Marcar pago na lista de Lançamentos — Design (curto)

**Data:** 2026-12-01 · **Autor:** Thaylan + Claude · **Tamanho:** mudança pequena

## Intenção e porquê
Hoje dá pra criar um lançamento "em aberto (a pagar)", mas a **lista de Lançamentos não mostra quais estão em aberto** (um a pagar fica idêntico a um já pago) e **não há atalho pra quitar** — só editando o lançamento inteiro e desligando o botão "Deixar em aberto". O Thaylan às vezes lança a conta antes de pagar e precisa (a) ver de relance o que falta pagar e (b) marcar pago com um toque.

## Objetivos
- Na lista de Lançamentos, **marcar visualmente** os lançamentos EM_ABERTO (selo + vencimento).
- **Botão "marcar pago"** de um toque na própria linha, sem abrir o formulário.
- Reaproveitar o que já existe da Fase 10 (nada novo inventado).

## Não-objetivos (fora)
- Mudar o cálculo "posso gastar" / chips (intacto — Fase 10/12).
- Mexer no bloco Contas fixas da Visão Geral (já tem marcar pago próprio).
- "Desfazer pago" como botão dedicado — continua pela edição (desligar o toggle). 
- Novo conceito de status; filtros/abas de "a pagar".

## Restrições
- pt-BR; R$ 1.234,56; datas dd/mm/aaaa; alvos de toque ≥44px (PWA mobile).
- Separação Casa/Empresa inviolável (nada muda aqui).

## Abordagem escolhida
Reaproveitar os três artefatos que já existem no bloco Contas fixas e plugá-los na linha da lista:
1. **`StatusPill`** (`visao-geral/_components/StatusPill.tsx`) — selo "A pagar" / "Pago". Mostrar o selo (+ vencimento quando houver) nas linhas EM_ABERTO. Linhas PAGO podem ficar sem selo (ou um selo discreto) — à discrição do builder, mantendo a lista limpa.
2. **`marcarPagoAction(id, valorCents?)`** (`visao-geral/_lib/actions.ts`) — já existe e já trata o caso "a definir" (pede valor real). Botão "marcar pago" na linha chama essa action. Precisa só **acrescentar `revalidatePath('/lancamentos')`** nela pra lista atualizar (hoje revalida /visao-geral e /planejamento).
3. **`MarcarPagoDialog`** (`visao-geral/_components/MarcarPagoDialog.tsx`) — reusar pro caso "a definir" (lançamento gerado de conta de valor variável, que também aparece nesta lista). Lançamento comum em aberto já tem valor → quita direto; "a definir" abre o dialog pedindo o valor, como no bloco.

**Por que não outra via:** criar uma action/selo novos duplicaria a lógica da Fase 10 (inclusive a regra do "a definir") e abriria espaço pra divergência entre a lista e o bloco. Reusar mantém um comportamento só.

## Decisões do builder (minhas chamadas, me corrija)
- A `TransactionRow` passa a receber `status`, `dueDate` e o `estimatedCents`/`isVariableAmount` da fixa vinculada (já vêm do banco; só não eram passados). Sem nova query.
- Marcador genérico por tipo: **"A pagar"** em SAÍDA em aberto, **"A receber"** em ENTRADA em aberto.
- Botão "marcar pago" aparece **só** nas linhas EM_ABERTO; nas pagas, só os ícones de editar/excluir de hoje.
- Vale nos dois contextos (Casa e Empresa) — o status é do lançamento, não exclusivo da Casa.

## O que fica pro plano
- Onde encaixar o selo/botão no layout mobile e desktop da `TransactionRow` sem quebrar os alvos ≥44px.
- Se a linha PAGO ganha um selo discreto ou nenhum.
- Testes: a action revalidando /lancamentos; o render do selo por status/tipo.
