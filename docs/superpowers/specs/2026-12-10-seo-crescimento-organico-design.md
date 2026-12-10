# SEO e crescimento orgânico — remover supressões e ligar os dados de busca

**Data:** 2026-12-10
**Status:** design para execução local; não autoriza publicação
**Escopo:** site inteiro, exceto a automação noturna do Diário do Investidor

## Intenção

O site publica 96 URLs indexáveis e tem um ativo que nenhum concorrente de texto commodity tem: sete calculadoras e 48 páginas de simulação que calculam com taxas medidas do Banco Central. Ao mesmo tempo, não existe nenhum dado de busca chegando ao repositório, e 48 páginas carregam marcação de dado estruturado que não corresponde ao conteúdo visível.

O objetivo desta rodada é remover o que suprime o que já está publicado e ligar o que permite medir, antes de produzir conteúdo novo. Produzir conteúdo novo sem dado de busca seria escolher pauta no escuro.

## Fatos medidos em 2026-12-10

Todos medidos por mim, no repositório e no site no ar.

- `FAQPage` com 3 `Question` no JSON-LD de `/quanto-rende/[produto]/[valor]`; a primeira pergunta aparece como H2, mas as três respostas não são apresentadas como FAQ visível (medido ao vivo em `/quanto-rende/poupanca/1000-reais/`).
- Vocabulário único de `/quanto-rende/poupanca/500-reais` e `/quanto-rende/poupanca/5000-reais`: 692 palavras únicas em cada uma, **todas em comum**. Entre produtos diferentes, 673 de 685 em comum.
- `cdb-100-cdi` e `tesouro-selic` têm o mesmo modelo de taxa (`rateType: cdi`, `ratePercent: 100`): as tabelas numéricas das 16 páginas são idênticas.
- Guia: 19 artigos, 381 palavras em média (242 a 803); 6 sem `datePublished`, `dateModified` nem `editor`.
- `<title>` da edição de 2026-12-01: 116 caracteres. `description`: 337. O corte prático de exibição é ~60 e ~155.
- Nenhum `lastmod` no sitemap para os 19 artigos do guia: `astro.config.mjs` só marca `/` e `/quanto-rende/`.
- GA4: `PUBLIC_GA_MEASUREMENT_ID` existe no `.env` com comprimento 0; nenhum `gtag` no HTML do ar. Só Vercel Analytics.
- Nenhuma credencial de Search Console em lugar nenhum do repositório. A propriedade está verificada por arquivo (`/google44441bcb30ea6f28.html` responde 200).
- `sameAs: []` vazio em `src/layouts/BaseLayout.astro:74`.
- Sitemap no ar: 96 URLs (49 quanto-rende, 23 guia, 10 diário, 8 calculadoras, 6 avulsas), 59 com `lastmod`.

## Decisões do dono

- O outro chat foi parado; este chat assume o site inteiro.
- A autonomia inclui a execução local de A1–A5 e C3. Publicação continua sendo `git push origin main` com caminhos explícitos, e a mudança visual de A5 está aprovada; publicar continua exigindo autorização própria.
- A automação noturna do Diário do Investidor continua intocada: contrato, cofre, portões e cron permanecem como estão.

## Chamadas do implementador

- Não renderizar FAQ novo em página nenhuma. O FAQ visível das calculadoras (`FaqJsonLd.astro` usado junto da marcação visível) está correto e fica. As duas calculadoras que só emitem o JSON-LD, sem FAQ visível, entram na remoção de A1.
- Não criar página por variação de query. A política do Google nomeia isso como scaled content abuse.
- Não usar Indexing API: ela só aceita `JobPosting` e `BroadcastEvent`, e o abuso revoga o acesso.
- Não medir posição no Google por raspagem: a política de machine-generated traffic classifica rank-checking automatizado como violação. Posição só vem do Search Console.
- Não colocar link do abcinvestimentos em rodapé ou template dos outros sites do dono: isso é link spam explícito.
- Não fabricar credencial de autor. Só entra o que for verificável.

## Abordagens consideradas

### 1. Escalar conteúdo novo primeiro

Escrever mais artigos e mais combinações de quanto-rende antes de qualquer correção. Rejeitada: o site já tem 48 páginas com 100% do vocabulário em comum, e a política do Google pune exatamente a multiplicação de páginas substancialmente semelhantes. Escalar agora amplifica o problema.

### 2. Só técnico, sem dado

Corrigir marcação, títulos e sitemap e considerar pronto. Rejeitada: sem Search Console não há como saber se alguma correção mudou alguma coisa. Seria trocar uma opinião por outra.

### 3. Remover supressões, ligar dados, depois decidir conteúdo com dado — escolhida

Corrigir o que suprime o que já está publicado, ligar o Search Console, e só então decidir o que escrever a partir das consultas reais. É a única ordem em que a segunda metade do trabalho é informada pela primeira.

## Escopo

### A1. Remover o `FAQPage` invisível das páginas de simulação e das duas calculadoras afetadas

Apagar `faqSchema` e o `<script type="application/ld+json">` em `src/pages/quanto-rende/[produto]/[valor].astro`. O conteúdo das três respostas já existe na página em outra forma (resposta direta, tabela, bloco "Sobre o produto" com Segurança, Liquidez e Tributação), então nada se perde para o leitor.

Também remover a importação e o uso de `FaqJsonLd` em `src/pages/calculadoras/alugar-vs-financiar.astro` e `src/pages/calculadoras/preco-teto-acoes-fiis.astro`: ambas emitem o schema sem renderizar `calc.faqs`. O componente continua nas calculadoras que exibem o FAQ visível.

Ganho zero, risco de domínio inteiro: FAQ rich result é restrito a sites governamentais e de saúde desde 2023, e marcação sem conteúdo visível é o caso que o Google trata como spam de dado estruturado.

### A2. Título e descrição das edições do diário dentro do corte

Hoje o `<title>` é `${edition.title} | Diário do Investidor` e a descrição é `edition.summary` inteira. Mudar apenas a camada de renderização, sem tocar no schema da edição nem no contrato da automação: o título final terá no máximo 60 caracteres, preservando o sufixo ` | Diário do Investidor`; o espaço restante é cortado do título em fronteira de palavra, com reticências apenas quando necessário. A descrição usa a primeira frase quando ela cabe em 155 caracteres; se nem a primeira frase couber, o início dela é cortado em fronteira de palavra até 155, também com reticências. O H1 visível e o resumo visível continuam completos.

### A3. `lastmod` no sitemap para os artigos do guia

Ampliar o `serialize` de `astro.config.mjs` para marcar os 19 artigos com `dateModified ?? datePublished ?? SITE_PUBLISHED_AT`. Os 13 artigos com data usam a data real já registrada; os seis sem data usam o mesmo fallback de publicação que a página já exibe, sem inventar uma data de edição. Hoje nenhum deles vai para o sitemap com `lastmod`.

### A4. Metodologia e autoria

Criar `/metodologia` como página canônica da metodologia de cálculo do site: séries do BCB usadas, data-base, regra da poupança, tabela de IR e o que a simulação não considera. É o sinal de "How" que o Google pede para conteúdo financeiro, e é escrito a partir do código que já existe.

Em `/sobre`, substituir a seção longa `#metodologia` por um resumo curto com link para `/metodologia`, evitando duplicação. A página `/diario-do-investidor/metodologia/` continua sendo a metodologia editorial do Diário e ganha um link para a metodologia de cálculos.

Em `/sobre`, manter só o que é verificável. `sameAs` vazio sai do JSON-LD em vez de ser publicado como lista vazia. Os 6 artigos sem `editor` só recebem revisor se o dono confirmar que os revisou.

### A5. Links internos calculadora → guia

Hoje nenhuma calculadora individual linka para um artigo do guia, e nenhum artigo do guia linka para quanto-rende. As calculadoras são as páginas de maior intenção e não passam autoridade para nada. Este item mexe na aparência da página e por isso depende de aprovação visual antes do push.

### C1. Search Console — painel do dono

Verificar se a propriedade está incluída nas features generativas (sem isso o site não aparece em AI Overviews nem AI Mode), conferir cobertura e indexação, e exportar as consultas dos últimos 90 dias. É o único lugar onde existe dado de busca.

### C2. GA4 — painel do dono

Hoje a variável está vazia e não existe GA4 no ar. Só entra se o dono quiser: o Vercel Analytics já mede tráfego. O que falta para SEO é o Search Console, não o GA4.

### C3. Relatório automático de busca no servidor

Script leve em `scripts/search-console-report.ts` que lê a Search Console API (Search Analytics) e grava consultas, páginas, impressões, cliques, CTR e posição. Roda no servidor, custa quase nada de CPU, e é a base para decidir o item A2 de conteúdo. Depende de uma service account criada no painel e adicionada como usuária da propriedade.

O script é versionado; credenciais e relatórios não. A credencial fica fora do repositório, por padrão em `~/.config/abcinvestimentos/search-console/service-account.json`, configurável por `GOOGLE_SEARCH_CONSOLE_CREDENTIALS`. A saída fica em `.local/search-console/`, ignorada pelo Git, por padrão `.local/search-console/YYYY-MM-DD.json`, configurável por `SEARCH_CONSOLE_OUTPUT_DIR`.

## Fora de escopo

- Indexing API, ping de sitemap (depreciado em 2023), rank tracking por raspagem.
- `llms.txt`, "chunking", reescrita para sistemas de IA: o Google desmente os três.
- Links cruzados em rodapé entre os sites do dono.
- Redesenho visual, identidade, CSS.
- Qualquer mudança na automação do Diário: contrato, cofre, limiares, cron, schema.
- Decidir o destino das 48 páginas quanto-rende antes de ter dado de impressão.

## Critérios de aceite

- Nenhuma das 48 páginas quanto-rende nem as duas calculadoras sem FAQ visível emite `FAQPage`; o FAQ visível das demais calculadoras continua emitindo.
- `npm test` e `npm run build` verdes; `scripts/audit-jsonld.mjs` continua passando sobre o `dist`.
- Nenhum `<title>` de edição do diário passa de 60 caracteres; nenhuma `description` passa de 155.
- Os 19 artigos do guia aparecem com `lastmod` no sitemap gerado.
- `/metodologia` existe, é alcançável por link interno e descreve fonte e data-base de cada número.
- Um teste novo falha se o `FAQPage` voltar, se um título do diário passar do corte, ou se um artigo do guia perder o `lastmod`.- Nenhuma alteração na automação do Diário: `git diff` não toca contrato, cofre, scripts de rodada nem schema.

## Riscos e mitigação

**As 48 páginas quanto-rende podem ser lidas como doorway.** A defesa é a hierarquia navegável (o hub lista as 48, cada página liga às vizinhas) e o fato de que cada URL responde a uma pergunta distinta com número calculado. A decisão de manter, diferenciar ou podar fica para depois de C1 e C3, com dado de impressão por URL. Se a maioria das 48 tiver impressão zero, podar é melhor que enriquecer.

**Remover o FAQPage não aumenta cliques.** Correto: ele não dava rich result para site comercial. O ganho é não carregar risco de supressão em 48 URLs.

**C1 e C2 dependem de navegador logado.** São passos de painel, guiados pelo `matt-wizard`, e não bloqueiam A1, A2, A3 nem A4.

**A máquina está saturada.** Load average medido entre 8,8 e 15,6 em 4 threads, com três automações do Qoder e cinco timers systemd já rodando. O relatório de C3 tem de ser leve e não pode disputarr CPU com a rodada das 02:00.
