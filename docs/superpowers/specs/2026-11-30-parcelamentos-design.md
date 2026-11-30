# Design — Parcelamentos (conta fixa com fim)

**Data:** 30/11/2026
**Status:** Em revisão (aguardando aprovação do Thaylan)
**Fase:** 13 (roadmap)

---

## 1. Intenção e o porquê

O Thaylan tem compras parceladas (ex.: "Caldas novas", 6x no cartão do sogro) e hoje lança
"Parcela ... 1/6" na mão todo mês, sem saber direito **em qual parcela está, quanto falta e quando
termina**. Quer **controlar** isso de forma prática, **junto das contas do mês** (conta no "posso
gastar", marca pago mês a mês). É a distinção clássica **conta fixa (repete pra sempre) × parcelada
(nº definido de vezes)** que a pesquisa de benchmark recomendou.

## 2. Objetivos

- Cadastrar um **parcelamento** uma vez: descrição, **valor da parcela**, **nº de parcelas**, **mês da
  1ª parcela**, dia de vencimento e, opcional, **onde** é cobrado ("cartão do sogro").
- Cada mês dentro do período gera a parcela como **conta "a pagar"** no bloco 📄 Contas, **rotulada
  "Descrição N/total"** (ex.: "Caldas novas 3/6"), com vencimento — entra no "posso gastar" como
  qualquer conta.
- **Marcar pago** a cada mês (igual às contas fixas). Depois da **última parcela, para sozinho** (não
  gera mais).
- Mostrar o **progresso**: "faltam X de N · termina em <mês/ano>".
- Reaproveitar 100% a máquina de contas fixas da Fase 10/12 (geração mensal, em aberto, marcar pago,
  bloco Contas, tipo CONTA).

## 3. Não-objetivos

- Juros/IOF/encargos do cartão, fatura do cartão como entidade — fora (é só o controle da parcela).
- Antecipar/renegociar parcelas, mudar valor no meio — fora (v1 assume parcela de valor fixo).
- Lado Empresa — fora (parcelamento é conceito da Casa nesta fase).
- Recibo/notificação — fora (Calendário é a Fase 5).

## 4. Anti-objetivos

- Gerar parcela **depois** da última (tem que parar em N).
- Contar a parcela **duas vezes** no "posso gastar" (reusa a geração idempotente existente).
- Quebrar as contas fixas "pra sempre" já existentes (parcelamento é um **tipo** novo, aditivo).

## 5. Restrições

- Reaproveita `FixedAccount` + a geração mensal (Fase 10) + o bloco Contas + `tipo CONTA` (Fase 12).
- pt-BR; R$ 1.234,56; dd/mm/aaaa; centavos Int; `src/lib/format.ts`; mobile-first ≥44px.
- Migração **aditiva** (campos novos em FixedAccount); backup; DIRECT_URL/5432; sem shadow-db.

## 6. Desenho decidido

### Dados (migração aditiva — em FixedAccount)
- **`recorrencia` enum `TipoRecorrencia { FIXA, PARCELADA }` @default(FIXA)`** — FIXA = o comportamento
  atual (repete sem fim); PARCELADA = tem início e fim.
- **`totalParcelas Int?`** — nº de parcelas (null para FIXA).
- **`parcelaInicioMonth String?`** — 'YYYY-MM' da 1ª parcela (null para FIXA). O vencimento usa o
  `dueDay` já existente.
- **`local String?`** — opcional, "onde" é cobrado (ex.: "cartão do sogro"). Também útil pra fixas.
- `amountCents` continua sendo o **valor da parcela**. Total exibido = `amountCents × totalParcelas`.

### Geração mensal (estende a da Fase 10)
- **FIXA:** inalterada (gera 1 por mês, pra sempre).
- **PARCELADA:** para o mês-alvo M, gera a parcela **apenas se** M está em
  `[parcelaInicioMonth, parcelaInicioMonth + totalParcelas − 1]`. O **número da parcela** = (meses de
  parcelaInicioMonth até M) + 1. A `description` do lançamento gerado inclui **"N/total"**
  (ex.: "Caldas novas 3/6"). `dueDate` = `dueDay` no mês M. Idempotente (chave `fixedAccountId`+`dueDate`).
  Depois de N, **não gera mais** (nenhuma linha nova).

### UI
- **Cadastro (Lançamentos › Contas fixas):** toggle **"É parcelado?"** → quando ligado, pede
  **nº de parcelas** e **mês da 1ª parcela**; o campo de valor é "valor da parcela" e mostra o total.
  Campo opcional **"Onde"**. Quando desligado, é a conta fixa normal de hoje.
- **Bloco 📄 Contas (Visão Geral + aba Contas):** a parcela aparece como conta a pagar rotulada
  **"Caldas novas 3/6"** + vencimento + status. Uma linha de apoio mostra **"faltam X de N · termina
  em mmm/aaaa"**. (A conta fixa normal segue sem isso.)
- **Marcar pago:** idêntico (reusa o fluxo da Fase 10).

## 7. O que fica a critério do builder / a confirmar

- Nomes finais dos campos/enum; onde exibir o progresso (no item ou num cabeçalho do parcelamento).
- Se o "valor da parcela" aceita também "valor total ÷ nº" como atalho (default: informar a parcela).
- Como calcular "meses entre" (date-fns) e a borda de meses.
- Se `local` entra também no item da lista ou só no cadastro.

## 8. Decisões travadas com o Thaylan
- Parcelamento **junto das contas do mês** (conta no "posso gastar", marca pago mensal) — não um quadro à parte.
- Cadastro: **valor da parcela + nº de parcelas + mês da 1ª**; rótulo "N/total"; **para na última**.
- Reaproveita a conta fixa, mas **com fim** (tipo PARCELADA).

---

*Nada é construído até a aprovação. Depois: UI-SPEC → plano → execução. Migração aditiva em FixedAccount.*
