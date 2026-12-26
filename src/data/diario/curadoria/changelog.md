# Changelog do Cofre da Curadoria

## 1.0.0 — 2026-11-23

- Criação do Diário do Investidor com escopo macro tradicional, política de fontes e critério material ou morno.
- Cadência e automação fixadas no fuso de São Paulo, com lição semanal somente em dia quiet.
- Allowlist inicial com candidatos ainda desabilitados até a verificação de feeds e termos.
- Calendário deixado vazio por falta de datas macro verificadas em fonte oficial durante esta tarefa.
- Doze lições educacionais derivadas de guias existentes, sem afirmação factual nova.

## 1.0.1 — 2026-11-23

- Lição de resgate corrigida: aniversário da poupança e IOF regressivo do CDB antes de trinta dias ficaram em regras distintas.
- Parser estrutural passou a rejeitar IDs duplicados de notícias e fontes e referências de notícias a fontes inexistentes.
- Lista de hosts passou a aceitar o limite DNS de cento e cinquenta e três caracteres, sem afrouxar os demais identificadores.
- Allowlist passou a declarar versão semântica própria em `{ version, sources }`; `Vault.allowlistVersion` guarda esse valor e `Vault.allowlist` continua sendo o array de fontes.

## 1.0.2 — 2026-11-23

- Por ordem explícita do dono, a ativação governada habilitou somente os três feeds verificados do Banco Central e o feed Atom do The Conversation Brasil; IBGE, CVM, Tesouro Nacional, governo federal, Valor Investe e InfoMoney continuam desabilitados e sem feeds.
- A verificação dos feeds ocorreu em 2026-11-23, sem requisitar artigos. Termos do Banco Central: https://www.bcb.gov.br/acessoinformacao/politicaprivacidade. Termos do The Conversation Brasil: https://theconversation.com/br/republishing-guidelines.
- O The Conversation Brasil declara CC BY-ND (https://creativecommons.org/licenses/by-nd/4.0/); o excerpt é citação literal e não pode alimentar paráfrase, resumo ou tradução pela IA.
- A evidência passou a preservar autor e licença opcionais, e o coletor passou a identificar-se com User-Agent transparente e a usar `content` Atom apenas como fallback normalizado do excerpt.

## 1.0.3 — 2026-11-24

- Por ordem explícita do dono, a ativação governada ampliou o Banco Central com o feed de notas técnicas e habilitou o feed RSS econômico da Câmara dos Deputados; a ativação passa a cobrir quatro feeds do Banco Central, um da Câmara e o Atom da The Conversation Brasil.
- A verificação foi feita em 2026-11-24 sem requisitar corpos de artigos. O feed de notas técnicas do Banco Central e o feed econômico da Câmara responderam com XML válido, itens recentes e links HTTPS. Termos da Câmara: https://www2.camara.leg.br/termo-de-uso-e-politica-de-privacidade.
- Senado, atos e comunicados do Banco Central, CVM, IBGE, Tesouro Nacional, governo federal, Valor Investe, InfoMoney e Agência Pública continuam desabilitados e sem feeds. O Senado geral produziu falso positivo de relevância; a CVM exige política de links HTTP e tratamento de licença; a Agência Pública não autoriza resumo automatizado sem reprodução integral ou contato prévio.
- A allowlist passou para 1.2.0; a carta e o changelog passaram para 1.0.3, com novo hash e approval vinculados ao plano `docs/superpowers/plans/2026-11-24-diario-expansao-fontes.md`.

## 1.0.4 — 2026-11-27

- Por ordem explícita do dono, a cobertura passa a incluir pagamentos e crédito, trabalho e renda e consumo, mantendo fora do escopo cripto e qualquer recomendação de aplicação.
- A janela de notícias passa a trinta horas em dias úteis e setenta e duas horas no fim de semana. A coleta continua diária às 19:00 no fuso de São Paulo para preservar a continuidade histórica.
- A allowlist passa para 1.3.0 com o feed anual de normativos do Banco Central em https://www.bcb.gov.br/api/feed/app/normativos/normativos?ano=2026, limitado a pagamentos e crédito e regulação. A URL sem ano respondeu com erro e não foi aprovada.
- Senado, CVM, IBGE, Tesouro Nacional, governo federal, Valor Investe, InfoMoney, CNN, Agência Brasil, FGV e G1 continuam fora da coleta por licença, corpo integral, ausência de feed adequado ou política de uso incompatível. A Câmara e o The Conversation permanecem nos termos já aprovados.
- Os thresholds passam para 1.1.0; a carta e o changelog passam para 1.0.4, com novo hash e approval vinculados ao plano `docs/superpowers/plans/2026-11-27-diario-cobertura-simulacao.md`.

## 1.0.5 — 2026-12-14

- Por ordem explícita do dono em 2026-12-14, a cobertura passa a incluir orçamento público e política fiscal, e o vocabulário de assuntos passa a reconhecer poupança e swap cambial.
- A allowlist passa para 1.4.0 e habilita três veículos de mídia verificados em 2026-12-14, sem requisitar corpos de artigos: InfoMoney (https://www.infomoney.com.br/feed/), Money Times (https://www.moneytimes.com.br/feed/) e Seu Dinheiro (https://www.seudinheiro.com/feed/). Termos: https://www.infomoney.com.br/politica-de-privacidade/, https://www.moneytimes.com.br/termos-de-uso/ e https://www.seudinheiro.com/termos-de-uso/.
- A curadoria passa a descartar, antes da classificação de assunto, qualquer candidato com linguagem de recomendação de compra, venda ou aplicação, registrado em `diagnostics.json` como `recommendation-excluded`.
- IBGE, CVM, Tesouro Nacional, governo federal e Valor Investe continuam desabilitados e sem feeds: o RSS do IBGE respondeu 403 atrás de Cloudflare, os feeds de CVM e Tesouro responderam 404, o RSS de notícias do governo federal está parado desde 2024 e o Valor Investe não expõe feed.
- Os thresholds passam para 1.2.0; a carta e o changelog passam para 1.0.5, com novo hash e approval vinculados ao plano `docs/superpowers/plans/2026-12-14-diario-cobertura-fiscal-midia.md`.

## 1.0.6 — 2026-12-14

- Por ordem explícita do dono, a rotina diária passa a ser declarada às 02:00 no fuso `America/Sao_Paulo`, para que a edição esteja no ar no início da manhã. A tarefa agendada já rodava nesse horário e não foi alterada.
- `thresholds.json` passa para 1.3.0 com `runLocal: "02:00"`; o pino de `src/lib/diario/governance.ts` e a validação de `src/lib/diario/schema.ts` acompanham.
- A carta e a página pública de metodologia deixam de afirmar dezenove horas e passam a declarar o mesmo horário do cofre, com teste que impede nova divergência entre os três artefatos.
- A aprovação passa a referenciar o plano `docs/superpowers/plans/2026-12-14-diario-horario-02h.md`. Janelas de trinta e setenta e duas horas, fontes e limites permanecem inalterados.

## 1.0.7 — 2026-12-26

- Por ordem explícita do dono em 2026-12-26, a allowlist passa para 1.5.0 e habilita o feed econômico RSS oficial da Agência Brasil (EBC) em https://agenciabrasil.ebc.com.br/rss/economia/feed.xml. Termos: https://agenciabrasil.ebc.com.br/politica-de-privacidade.
- O feed respondeu HTTP 200 com XML RSS válido e notícias econômicas oficiais atualizadas. Receita Federal RSS permaneceu desatualizado/ruidoso e STF RSS respondeu HTTP 403.
- A carta e o changelog passam para 1.0.7, com novo hash em `approval.json`.
