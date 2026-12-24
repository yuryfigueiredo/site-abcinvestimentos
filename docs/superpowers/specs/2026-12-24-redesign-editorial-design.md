# Design — Reformulação visual editorial do ABC Investimentos

Data: 2026-12-24 · Status: aguardando aprovação do Yury

## Intenção e porquê

O site (Astro 5, 47 páginas, produção em `www.abcinvestimentos.com.br`) está visualmente desgastado e inconsistente no mobile, porque não há sistema de design: 959 linhas de CSS global + estilos espalhados dentro de cada `.astro`. Yury quer rentabilizar o quanto antes e usar o **Diário do Investidor como gancho de retorno diário** — a pessoa precisa entrar todo dia para ver a edição nova. A reformulação existe para servir a isso.

## O que foi decidido por ele

- Direção visual: **Jornal Financeiro Editorial** (opção 1 de 3 apresentadas).
- Escopo (decisão de 2026-12-24, "pode ir até o final"): **rodada única em lotes** — as 47 páginas nesta rodada. Mockups no Figma só das 6 telas-chave (sistema ✓, home, hub do Diário, edição, uma calculadora, página da planilha); as demais herdam o sistema sem mockup individual. Implementação em lotes com portão verde por lote (testes + build + gate SEO + conferência visual). O chrome novo (header/footer/ticker) entra no site inteiro desde o lote 1.
- Fluxo de trabalho: desenhar no app Figma (MCP `figma-craft`, arquivo `designs/abc-redesign.figcraft`) → aprovação tela a tela → implementação no Astro → verificação em navegador com janela visível (`headless: false`), não headless.
- Monetização: **manter o padrão** — AdSlot, LeadCaptureBox e divulgação da planilha permanecem nas posições atuais, apenas com a nova roupagem visual. Reposicionar CTAs fica fora, a menos que ele peça depois.

## Identidade visual (direção aprovada)

- Fundo papel-creme (~`#FBF7EF`), tinta grafite quase preta; contraste WCAG AA (≥4.5:1) em texto.
- Serifada de caráter nos títulos (candidatas: Spectral, Source Serif 4); corpo IBM Plex Sans; números **tabulares** grandes estilo cotação.
- Um acento de marca (derivação do verde/azul atual) saturado só em CTAs; dourado discreto reservado a produto pago.
- Home como **capa de jornal**: data, manchete da edição do dia, fileira de indicadores (Selic, CDI, IPCA, dólar) em destaque tipográfico.
- Anti-padrões proibidos: lúdico demais, gradiente roxo/rosa "de IA", emoji como ícone (usar SVG de um único family, stroke consistente).
- Mobile-first real: testar 375px sem scroll horizontal, touch targets ≥44px, hierarquia que sobrevive ao estreitamento; respeitar `prefers-reduced-motion`; animações 150–300ms só em transform/opacity.

## Goals

1. Sistema de design canônico em tokens CSS (cores, tipografia, escala espacial 4/8px, elevação, raios) que os componentes passam a consumir.
2. Home, hub e edição do Diário com visual aprovado por ele no Figma antes do código.
3. Mobile consistente em todas as telas da fase 1.
4. Percepção de "tem coisa nova hoje" no primeiro segundo da home.

## Non-goals

- Mudar rotas, URLs, slugs, schema JSON-LD existente, automação do Diário ou lógica de dados.
- Reposicionar/reduzir blocos de monetização.
- Refazer as 44 páginas fora das fases 1 (elas herdam o sistema depois).
- Dark mode (decidir em fase futura, tokens já comportam).

## Anti-goals

- O redesign quebrar o que os portões já protegem: comprimentos de title/description (gate SEO), canonical/sitemap com `www`, formato `/api/indicadores.json` (campos `origins`/`poupancaRule`), contrato `schemaVersion: 2` do Diário, testes `pc-independence` e `icon-pipeline`.
- Estética que exija imagens geradas a cada edição (o modelo tem que funcionar com tipografia + dados, custo zero por dia).

## Restrições técnicas

- Stack fixa: Astro 5 puro, sem Tailwind/shadcn novos — o sistema será CSS tokens + componentes existentes; nenhuma dependência nova sem pedido.
- Conteúdo do Diário é publicado por automação (GitHub Actions + preflight `diario-2026-12-14-preflight-v6`); o redesign pode mudar `EditionBody`/`IndicatorGrid`/`ArchiveList`, mas não o contrato de dados nem o cofre `src/data/diario/curadoria/`.
- Publicar = `git push origin main` (Vercel rebuilda); mudança visual exige frame aprovado antes do push (AGENTS.md). Commit com caminhos explícitos; identidade git inline no PC Windows.
- Figma/photocraft é a prancheta: artefatos de design não entram no fluxo de build; a fonte de verdade do código continua `origin/main`.

## Aberto ao construtor (decisões de implementação)

- Nome/valores exatos dos tokens, mapeamento progressivo do CSS legado (substituir por página ou camada compartilhada primeiro).
- Como estruturar o `global.css` (ex.: `tokens.css` + seções) e se extrair componentes novos (Card de edição, Ticker de indicadores).
- Estratégia de verificação por fase: screenshot por breakpoint vs. teste visual ao vivo na janela visível.
- Peso e fallback das fontes (self-host vs. Google Fonts) respeitando `font-display: swap`.

## Ordem de execução prevista (rodada única, em lotes)

1. Mockups Figma das 5 telas restantes (home, hub, edição, calculadora, planilha) — sistema já aprovado (paleta creme/tinta/azul-editorial `#0A6690`/dourado `#A9852F`, Merriweather≈Spectral + Inter≈IBM Plex, botões: cor cheia com raio 4px, sem caps forçado — meio-termo aprovado pelo Yury).
2. Lote A — tokens + chrome (header/footer/ticker) em `BaseLayout`, portão verde.
3. Lote B — home, hub e edição do Diário, portão verde.
4. Lote C — calculadoras + quanto-rende + planilha, portão verde.
5. Lote D — guia A–Z, institucional, restante do site herdando, portão verde.
6. Frame final local aprovado pelo Yury → só então push (publicação continua exigindo instrução explícita dele).
