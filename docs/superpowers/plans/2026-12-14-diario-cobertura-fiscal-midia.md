# Cobertura diária do Diário — assunto fiscal, vocabulário e mídia verificada

Data: 2026-12-14. Ordem explícita do dono nesta data, após a edição de 2026-12-14 ter saído sem notícia
selecionada.

## Diagnóstico que originou a ordem

- A janela de trinta horas de segunda-feira começa no sábado às 20:00 BRT; Banco Central e Câmara não
  publicaram nada em 2026-12-12 e 2026-12-13.
- Dos 82 candidatos coletados na rodada, 30 ficaram fora da janela, 27 fora de assunto e 25 foram
  descartados por CC BY-ND (The Conversation Brasil).
- Só havia dois feeds úteis habilitados; as demais fontes da allowlist estavam desabilitadas e sem URL.
- O classificador descartava itens relevantes por falta de vocabulário: relatório de poupança, swap cambial
  e qualquer assunto fiscal.

## Mudanças aprovadas

1. Assunto `fiscal` (orçamento público, dívida, resultado primário, reforma tributária) em toda a cadeia:
   tipos, schema, classificador, thresholds fixados, cofre e contexto educacional do briefing.
2. Vocabulário: `poupanca` em renda fixa e `cambial` em câmbio.
3. Três veículos de mídia habilitados com feed e termos verificados em 2026-12-14, sem requisitar corpo de
   artigo: InfoMoney, Money Times e Seu Dinheiro.
4. Filtro determinístico `recommendation-excluded`: candidato com linguagem de recomendação de compra, venda
   ou aplicação é descartado antes da classificação de assunto.

## Fora do escopo desta ordem

- Ampliar a janela de notícias: as edições de fim de semana já consomem os itens de sexta-feira e a
  duplicação histórica os rejeitaria de novo.
- Incluir o feed de normativos do Banco Central no assunto fiscal: as resoluções recentes são majoritariamente
  de governança interna da própria autarquia.
- Habilitar IBGE, CVM, Tesouro Nacional, governo federal e Valor Investe: sem feed utilizável verificado.

## Portões

`npm run diario:preflight`, `npm run diario:validate`, `npm test`, `npm run build`,
`npm run diario:verify-build -- --online` e `git diff --check`.
