# Guia visual (UI) — inspirado no Organizze, adaptado ao Duas Contas

01/12/2026 · Proposta (ainda não aprovada; não substitui a seção "Visual" do `spec.md` até o Thaylan decidir)

Valores **medidos direto da página** do Organizze (estilos computados no navegador) e conferidos nos prints da pasta `prints/`. Os valores do modo escuro foram estimados pelo print 94.

> Inspiração, não cópia: adotar a **linguagem visual** (atmosfera, proporções, hierarquia, comportamento), nunca o logo, o nome, as ilustrações ou a marca do Organizze. O Duas Contas mantém a identidade própria: **azul = Casa, laranja = Empresa**.

> **DECISÃO (01/12/2026): as cores NÃO mudam.** Continua valendo toda a paleta do `spec.md` / `src/app/globals.css`. O que entra é só o visual: formas, cantos, sombras, espaçamento, layout, hierarquia de tipografia, componentes e microinterações. As cores do Organizze listadas abaixo ficam como referência; ao implementar, use o token equivalente do Duas Contas (tabela da seção 6).

---

## 1. Princípios (o que faz o visual "funcionar")

1. **Fundo quente, não cinza-azulado.** Página em verde-acinzentado bem claro (#F2F4EF) e cartões em off-white creme (#FEFDF9). Mais aconchegante que branco puro sobre cinza.
2. **Plano, sem sombra.** Os cartões não têm sombra nem borda: a separação vem só do contraste entre o fundo e o cartão. Bordas finas (#DBDED8) só em botões secundários e divisórias.
3. **Cantos grandes e generosos.** Cartões com 24 px, menu lateral com ~30 px, botões com 12 px, chips e pílulas totalmente arredondados.
4. **Muito respiro.** Padding interno dos cartões de 32–40 px, títulos com bastante ar acima.
5. **Uma cor de ação só.** O verde é a única cor "viva" da interface (ativo, CTA, sucesso). O resto é neutro. Cores fortes ficam para os ícones das categorias e para os valores.
6. **Estados ativos em "tinta clara".** Item ativo do menu, botão secundário e selo usam fundo verde-claríssimo (#DFFCE9) com texto escuro ou verde, em vez de um bloco sólido.
7. **Números são protagonistas.** Valores grandes e em semibold, rótulos pequenos e cinza acima deles.
8. **Ícone colorido redondo como identificador.** Cada categoria é um círculo de cor sólida com um pictograma branco, e isso se repete em listas, filtros e gráficos.

---

## 2. Tokens medidos

### Cores neutras

| Uso | Hex | Observação |
|---|---|---|
| Fundo da página | `#F2F4EF` | Verde-acinzentado muito claro |
| Cartão / menu lateral | `#FEFDF9` | Off-white creme |
| Texto principal | `#1A1C19` | Quase preto, levemente esverdeado |
| Texto secundário (rótulos) | `#454843` | |
| Texto terciário / dicas | `#858782` | |
| Desabilitado / placeholder | `#AFB1AC` | |
| Borda / divisória / trilho | `#DBDED8` | |
| Superfície escura (barra de lote, menus ⋮, tooltips) | `#2E312D` | |
| Overlay de modal | `rgba(26, 28, 25, 0.8)` | |

### Cor de ação (verde)

| Uso | Hex |
|---|---|
| Primária (botão +, ✓, links, valores de receita) | `#129E3F` |
| Primária clara (fundo de ativo, botão secundário verde, selos) | `#DFFCE9` |
| Verde vivo (toasts, toggles ligados) | `#16C64F` |
| Verde suave (ícones, detalhes) | `#8FE6AB` · `#A6D9B6` |
| Verde muito escuro (card promocional) | `#042810` |

### Semânticas

| Uso | Hex |
|---|---|
| Despesa / erro / excluir | `#D72638` |
| Atenção / laranja | `#F5821F` (variante `#F6A351`) |
| Saldo (valor em destaque azul) | `#3062D4` |
| Destaque de item recém-criado | amarelo claro (~`#FFF9A6`, visto nos prints 13 e 21) |

### Tipografia

- **Fonte:** Inter (uma família só para texto e números; os números não usam monoespaçada).
- **Base:** 13 px / peso 500.

| Papel | Tamanho / peso |
|---|---|
| Valores grandes (resumo, saldo) | 18–24 px / 600 |
| Título de cartão / item de menu / rótulos | 16 px / 500 |
| Texto de lista | 14–16 px / 400 |
| Rótulo pequeno / meta (data, conta) | 12–13 px / 400–500 |
| Tag/selo em caixa alta | 11 px / 700 |

### Raios (border-radius)

| Elemento | Valor |
|---|---|
| Cartões | 24 px |
| Menu lateral (container) | ~30 px |
| Item de menu / botão-ícone | ~15 px |
| Botões e campos | 12 px |
| Card promocional / blocos internos | 16–20 px |
| Selos pequenos | 8 px |
| Chips, pílulas, avatar, toggles | 999 px (totalmente redondo) |

### Sombras

- **Nenhuma** nos cartões e no menu. Sombra suave só em elementos flutuantes (dropdowns, popovers, drawer e modal).

### Espaçamento

- Padding do cartão: **32–40 px** (cartão de resumo: 32 px na vertical e 40 px na horizontal).
- Espaço entre cartões: ~12–16 px.
- Altura de botão: **40 px**. Item de menu: 40 px com padding de 8 × 12 px.

---

## 3. Layout

- **Menu lateral flutuante** (prints 01 e 92): um cartão creme separado da borda da tela por uma margem, com cantos de ~30 px e altura total. Dividido em três grupos: navegação principal; cadastros (Contas, Cartões, Categorias, Tags); sistema. No rodapé: cartão do usuário em pílula, status do plano e card promocional. **Recolhível** para só ícones (print 95).
- **Área de conteúdo** com largura máxima e centralizada; a barra superior também é um cartão (saudação · período · modo escuro · personalizar).
- **Dashboard em grid de 2 colunas** com cartões de alturas diferentes, no estilo masonry (print 92).
- **Listas dentro de um único cartão grande** (print 21), com cabeçalho, filtros, grupos por data e rodapé de totais no mesmo bloco.

---

## 4. Componentes

| Componente | Como é | Print |
|---|---|---|
| **Botão primário** | Fundo `#129E3F`, ícone/texto branco, raio 12, altura 40. O "+" é quadrado. | 01 |
| **Botão primário escuro** | Fundo `#1A1C19`, texto branco ("+ Lançamento") | 04 |
| **Botão secundário verde** | Fundo `#DFFCE9`, texto `#129E3F` 15/600, raio 12, altura 40, ícone ⊕ ("Adicionar conta") | 92 |
| **Botão contorno** | Fundo do cartão, borda 1 px `#DBDED8`, ícone colorido à esquerda ("Despesa", "Receita", "Transferência") | 92 |
| **Botão-ícone** | Quadrado de 32–40 px, borda `#DBDED8`, raio ~15 | 01 |
| **Item de menu ativo** | Fundo `#DFFCE9`, texto `#1A1C19` 16/500, raio ~15 | 01 |
| **Chip de filtro** | Texto + chevron, dentro de uma barra cinza arredondada; quando ativo, o texto fica verde e aparece "Limpar" | 04, 38 |
| **Linha de lista** | Ícone redondo da categoria (32 px) · descrição · conta com logo pequeno · valor alinhado à direita · ação de status (polegar) | 21 |
| **Valor** | Receita em verde com "+", despesa em preto com "−". Saldo em azul. | 21 |
| **Status pago** | Polegar verde (pago) / polegar cinza para baixo (pendente), clicável | 22 |
| **Cabeçalho de grupo** | Data pequena e cinza + linha fina; "Hoje" em destaque | 21 |
| **Rodapé de totais** | "saldo" e "previsto" alinhados à direita, rótulo cinza e valor em destaque | 21 |
| **Modal** | Cartão creme de cantos grandes, título 18/600, abas em segmented control (fundo cinza, aba ativa branca), X no canto | 06 |
| **Segmented control** | Trilho `#F2F4EF`, aba ativa em cartão branco com raio | 06, 30 |
| **Campo** | Altura ~40, raio 12, borda `#DBDED8`; com foco, borda verde `#129E3F` | 06 |
| **Toggle** | Pílula verde quando ligado | 06 |
| **Botões de seção opcionais** | Círculos com ícone (repetir, observação, anexo, tag); ativos ficam com fundo verde-claro | 07 |
| **Ação principal do modal** | Círculo verde grande com ✓, ladeado por ações secundárias circulares pequenas | 06 |
| **Drawer lateral** | Painel à direita, cartão grande, lista de propriedades em bloco cinza claro com "›" por linha, rodapé com CTA verde + ícones | 24 |
| **Barra de ações em lote** | Pílula escura `#2E312D` flutuante, contador em selo verde, soma, ícones brancos | 28 |
| **Menu de contexto** | Fundo escuro, itens brancos com ícone, descrição pequena em cinza quando desabilitado | 29 |
| **Tooltip** | Escura, texto branco pequeno | 17 |
| **Toast** | Faixa com quadrado verde e ✓ à esquerda e texto à direita, no canto direito | 18 |
| **Selo/pílula de status** | "Vence em 10/12" em fundo laranja-claro e texto laranja; "Sugerida pela IA" em fundo verde-claro | 12, 24 |
| **Estado vazio** | Ícone redondo escuro com glifo verde, título 16/600, texto cinza de 2 linhas, CTA secundário verde | 01, 74 |
| **Gráfico rosca** | Anel grosso com as cores das categorias, lista ao lado com valor e % em cinza | 92 |
| **Barra de progresso** | Trilho `#F2F4EF`/`#DBDED8`, preenchimento verde e marcador "Hoje" | 62 |
| **Calendário (Agenda)** | Grade em cartão, "Hoje" com círculo verde e fundo verde-claro na célula, eventos como pílulas coloridas pequenas | 44 |
| **Navegador de mês** | `‹ Dezembro 2026 ›` centralizado; o texto abre um menu de períodos | 04, 40 |

### Microinterações e feedback

- Item recém-criado **pisca em amarelo** e depois volta ao normal.
- Marcar como pago **atualiza o saldo na hora**, sem recarregar.
- Toast de sucesso no canto, que some sozinho.
- **Esqueleto borrado** como prévia de conteúdo bloqueado (print 58).
- Tooltips em todos os botões que só têm ícone.

---

## 5. Modo escuro (estimado pelo print 94)

| Uso | Aproximado |
|---|---|
| Fundo da página | ~`#121411` |
| Cartão / menu | ~`#1E201D` |
| Item ativo | verde escuro translúcido |
| Texto | ~`#F2F4EF` |
| Verde de ação | mantém `#129E3F` / `#16C64F` |

---

## 6. Como aplicar no Duas Contas — só o visual, cores do projeto

**Não muda:** a paleta inteira (`globals.css` / `spec.md`), as fontes Manrope + IBM Plex Mono (valores em R$ continuam em monoespaçada), o formato pt-BR e os alvos de toque de 44 px no celular.

**Muda:** forma, espaço, layout e comportamento.

| Aspecto | Hoje (spec) | Novo |
|---|---|---|
| Raio do cartão | 16 px | **24 px** |
| Menu lateral | (verificar no código) | **Cartão flutuante** com margem da borda da tela, raio ~28 px, altura total, 3 grupos (principal · cadastros · sistema), rodapé com cartão do usuário em pílula. Recolhível só para ícones. |
| Sombra dos cartões | (verificar) | **Nenhuma**: separação só pelo contraste do fundo `--color-bg` com o cartão `--color-card` |
| Bordas | — | Só em botões de contorno, campos e divisórias (`--color-border`) |
| Padding dos cartões | — | **32–40 px** (resumo: 32 × 40) |
| Espaço entre cartões | — | 12–16 px |
| Botões e campos | 44 px | **Mantém 44 px**, raio 12 px |
| Item de menu | — | Raio ~14 px, padding 8 × 12 |
| Chips, pílulas, toggles, avatar | — | Totalmente arredondados (999 px) |
| Hierarquia de texto | — | Base 13–14 px; rótulos 16/500 em cor secundária acima dos valores; valores 18–24/600; meta 12 px; selos 11/700 em caixa alta |
| Dashboard | — | Grid de 2 colunas com cartões de alturas livres; cartões colapsáveis |
| Listas | — | Um cartão único com cabeçalho, filtros, grupos por data e rodapé de totais (saldo · previsto) no mesmo bloco |
| Detalhe de item | — | Drawer lateral à direita em vez de trocar de página |
| Ações em lote | — | Barra flutuante em pílula escura com contador e soma |
| Feedback | — | Destaque temporário no item criado, toast no canto, saldo atualizando sem recarregar |

### De-para: papel visual → token do Duas Contas

| Papel (Organizze) | Usar no Duas Contas |
|---|---|
| Fundo da página | `--color-bg` (#F3F5F7) |
| Cartão / menu lateral | `--color-card` (#FFFFFF) |
| Texto principal | `--color-text-primary` |
| Rótulos / texto secundário | `--color-text-secondary` |
| Bordas, divisórias, trilhos | `--color-border` |
| Cor de ação (botão primário, foco, link) | `--color-primary` / cor do contexto: `--color-casa` na Casa, `--color-empresa` na Empresa |
| "Tinta clara" (item de menu ativo, botão secundário, selo, aba ativa) | `--color-casa-light` na Casa, `--color-empresa-light` na Empresa |
| Positivo / receita / sobra | `--color-positive` |
| Atenção / passou do plano | `--color-warning` |
| Despesa / excluir / erro | `--color-destructive` |
| Superfície escura (barra de lote, tooltip, menu ⋮) | `--color-text-primary` como fundo, texto branco |
| Destaque de item recém-criado | `--color-casa-light` ou `--color-empresa-light` (sem amarelo novo) |
| Ícone redondo de categoria | cores de categoria já existentes (ex.: variantes `--color-empresa-*`) |

Nenhum token novo de cor; só tokens de forma:

```css
:root {
  --radius-card: 24px;
  --radius-sidebar: 28px;
  --radius-control: 12px;
  --radius-item: 14px;
  --radius-pill: 999px;
  --space-card: 32px;      /* 40px em telas largas */
  --space-card-gap: 16px;
}
```

---

## 7. Prompt para o Claude Code

```text
Leia docs/research/2026-12-01-organizze-mapeamento/GUIA-VISUAL-UI.md (principalmente a seção 6)
e veja os prints citados nele (pasta prints/), além da seção "Visual" do spec.md e de src/app/globals.css.

Quero renovar SÓ o visual do Duas Contas com a linguagem do guia:
cantos maiores, cartões sem sombra, mais respiro, menu lateral em cartão flutuante,
hierarquia de texto, componentes (botões, chips, lista em cartão único, modal, drawer lateral,
barra de ações em lote) e microinterações.

Regras:
- NÃO mude nenhuma cor nem as fontes. Use apenas os tokens que já existem, conforme o de-para da seção 6.
- Mantenha botões e campos com 44 px de altura e o formato pt-BR.
- Não copie logo, nome nem ilustrações do Organizze.

Sem alterar código ainda:
1. Liste o que muda em tokens de forma (globals.css) e em quais componentes/telas (src/).
2. Proponha o texto a acrescentar na seção "Visual" do spec.md.
3. Divida em etapas: (a) tokens de forma, (b) layout (menu lateral e cartões),
   (c) componentes, (d) microinterações.

Espere minha aprovação. Depois faça uma etapa por vez, rodando build e testes,
e me diga como eu confiro no navegador.
```
