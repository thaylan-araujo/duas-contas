# Briefing: usar o mapeamento do Organizze no Duas Contas

01/12/2026 · Thaylan

## O que tem nesta pasta

- `MAPEAMENTO-ORGANIZZE.md`: engenharia reversa funcional do Organizze (app web de finanças pessoais), com todas as telas, fluxos, regras, modelo de dados inferido, padrões de UX e pontos fracos.
- `prints/`: 97 capturas numeradas na ordem da navegação, referenciadas no documento.

O Organizze é uma **referência**, não algo a copiar. O Duas Contas tem identidade, nome e visual próprios, e um foco diferente: **CASA + EMPRESA** separadas, com o pró-labore como única ponte entre as duas.

> A seção "Anexo — dados de teste" do mapeamento descreve dados criados na conta do Organizze durante a coleta. Ignore-a.

## Como usar

1. Abra o Claude Code na pasta do projeto (`~/projects/duas-contas`), no **modo de planejamento**.
2. Cole o prompt abaixo.
3. Leia a análise, escolha o que entra e só então aprove mudanças no `spec.md` e no código, uma etapa por vez (regras do `CLAUDE.md`).

## Prompt

```text
Leia, nesta ordem:
1. spec.md e CLAUDE.md (fonte de verdade e regras do projeto);
2. docs/research/2026-11-28-benchmark-detalhado/00-SINTESE-E-RECOMENDACOES.md;
3. docs/research/2026-12-01-organizze-mapeamento/MAPEAMENTO-ORGANIZZE.md (consulte os prints da pasta prints/ quando precisar ver uma tela);
4. o código atual (prisma/schema.prisma e src/) para saber o que já está implementado.

O mapeamento é do Organizze, um app de finanças pessoais que estou usando como referência.
NÃO quero copiar o Organizze: o Duas Contas tem foco em CASA + EMPRESA e visual próprio.

Quero uma análise de lacunas, sem alterar nenhum código nem o spec.md ainda:

1. Uma tabela com cada funcionalidade e padrão de UX do mapeamento (seções 1 a 12) classificado como:
   - JÁ TEMOS (diga onde está no código),
   - TEMOS PARCIAL (diga o que falta),
   - NÃO TEMOS,
   - NÃO FAZ SENTIDO para o Duas Contas (diga por quê).
2. Para os itens NÃO TEMOS e PARCIAL que fazem sentido, diga se servem à CASA, à EMPRESA ou às duas, e estime impacto x esforço.
3. Cruze com o benchmark de 28/11: o que reforça, o que contradiz e o que é novo.
4. Sugira os 5 itens de maior valor para entrar agora, cada um com:
   - o que muda para mim no uso diário,
   - o que muda no modelo de dados (prisma),
   - quais telas são afetadas,
   - o texto proposto para atualizar o spec.md.
5. Olhe também a seção 13 (pontos fracos do Organizze) e diga como evitar esses problemas aqui.

Depois espere eu escolher os itens. Só então atualize o spec.md e implemente um item por vez,
seguindo o CLAUDE.md (resumo ao fim de cada etapa e como eu testo).
Tudo em português do Brasil, valores em R$ 1.234,56 e datas dd/mm/aaaa.
```

## Destaques do mapeamento que parecem conversar com o Duas Contas

Pontos de partida para a conversa, sem decisão tomada:

- **Lançamento rápido:** atalhos de teclado (D/R/T), "Salvar e criar outra" e categoria sugerida por IA a partir da descrição (o projeto já tem `@anthropic-ai/sdk`).
- **Parcelamento:** escolha entre "dividir o valor" (o valor digitado é o total) e "repetir o valor" (o valor é o de cada parcela), além do navegador "Parcela 2 de 3" no detalhe.
- **Saldo × Previsto** sempre visíveis no rodapé da lista.
- **Ações em lote** com barra flutuante mostrando a soma do que foi selecionado.
- **Painel lateral de detalhes** e edição inline, em vez de trocar de página.
- **Agenda em linguagem natural** ("DAS dia 20", "reunião amanhã às 15h"), com prévia ao vivo do que vai ser criado.
- **Registro de atividades com diff** antes/depois, útil para auditar o que mudou entre CASA e EMPRESA.
- **Dashboard modular** (ligar/desligar e reordenar cards) e botão de **ocultar valores**.
- **Oportunidade:** o Organizze praticamente não tem visão PJ (só um plano "Plus"). Esse é o espaço do Duas Contas.
