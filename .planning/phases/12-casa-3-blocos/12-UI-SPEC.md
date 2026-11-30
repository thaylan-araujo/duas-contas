# Phase 12 — UI-SPEC: Casa em 3 blocos

**Status:** Approved (mockup `casa-3blocos.html` confirmado pelo Thaylan 30/11/2026)
**Plataforma:** PWA mobile-first; ≥44px; pt-BR; R$/datas via `src/lib/format.ts`. Reusar shadcn + tokens existentes.

## Visão Geral (Casa, só-leitura — Fase 11)
Ordem dos blocos, de cima pra baixo:

### 1. Hero "Posso gastar ainda"
- Valor grande + **barra linear** de % comprometido (NÃO gauge). Linha de apoio: "X% comprometido · renda do mês R$ … (pró-labore)".
- 3 chips: **📄 Contas** (total) · **🛒 Variável** (gasto) · **🎯 Metas** (guardado). `posso gastar = renda − contas − variável` (metas fora da conta).

### 2. 📄 Contas (sem limite)
- Cabeçalho: "📄 Contas" + subtotal "pago X · em aberto Y".
- Linhas (itens): ícone · nome · vencimento (dd/mm) · valor **ou** "a definir" (+ estimativa discreta) · **pílula de status** (pago=verde / em aberto=âmbar). **Sem barra de limite.**
- Nota/legenda discreta: "sem limite — é o valor da conta". Link "Gerir contas →" (→ /lancamentos?aba=contas-fixas).

### 3. 🛒 Variável (único com limite)
- Cabeçalho: "🛒 Variável" + tag "tem limite" + link "Definir limites →" (→ /lancamentos?aba=limites).
- Linhas por categoria VARIAVEL: ícone · nome · **barra gasto/limite** (verde / amarelo próximo / **vermelho estourou**) · "gasto / limite". Categoria **sem limite** → mostra só o gasto ("sem limite — só mostra o gasto").
- Inclui o acompanhamento semanal (teto R$ 500) reaproveitado.

### 4. 🎯 Metas (só acompanhamento)
- Linhas: nome · barra de progresso (verde) · "guardado / alvo". Link "Ver metas →" (→ /metas).

### 5. (opcional) 1 gráfico
- No máximo **um** gráfico (barras por categoria OU fluxo). **Remover o bloco "Gastos por semana" duplicado** (hoje há gráfico + quebra semana-a-semana; manter só um).

## Lançamentos › aba "Limites" (antiga "Tetos & categorias")
- Renomear a aba para **"Limites"**.
- Lista **só categorias VARIAVEL** para definir limite; microcopy **"Definir limite de <categoria>"** (não "Definir teto").
- Gerenciar categorias aqui, incluindo **marcar o tipo** (Conta / Variável) de cada categoria da Casa.

## Vocabulário (consistente em toda a UI)
- **Limite** = categoria variável. **Meta** = poupança. **Conta** = obrigação. **Em aberto / Pago** = status.
- Status nunca só por cor: cor + ícone + texto.

## Fora do contrato (builder decide)
- Qual gráfico fica; ícones/emojis exatos; onde o seletor de tipo aparece; ordenação das linhas.
