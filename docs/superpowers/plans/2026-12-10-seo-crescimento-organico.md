# SEO e crescimento orgânico Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers-subagent-driven-development (recommended) or superpowers-executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Remover supressões técnicas do site, melhorar a sinalização de confiança e preparar a coleta automatizada de dados de busca sem publicar automaticamente.

**Architecture:** Manter o Astro estático e centralizar as decisões de metadados em helpers testáveis. As páginas novas reutilizam o layout e os componentes existentes; o relatório do Search Console usa apenas Node e `fetch`, sem nova dependência.

**Tech Stack:** Astro 5.3, TypeScript, Vitest, Node 24, Google Search Console API v1.

**Spec:** `docs/superpowers/specs/2026-12-10-seo-crescimento-organico-design.md`

## Global Constraints

- Não alterar `docs/diario/automation-prompt.md`, `src/data/diario/curadoria/`, scripts de rodada ou schema do Diário.
- Títulos de edições do Diário: no máximo 60 caracteres; descrições: no máximo 155.
- Não criar FAQ visível novo; preservar o FAQ das calculadoras que já o exibem.
- Os 19 artigos do guia precisam de `lastmod`; os seis sem data usam `SITE_PUBLISHED_AT`.
- Credenciais e relatórios do Search Console nunca entram no Git; `.local/` fica ignorado.
- Commits usam caminhos explícitos. Nenhum push sem autorização de publicação.
- Antes de editar: `git pull --ff-only origin main`.
- Validação final: `npm test`, `npm run build`, `node scripts/audit-jsonld.mjs` e auditoria visual local.

## Review Focus

- Títulos longos precisam manter o sufixo da marca, cortar em palavra e nunca ultrapassar 60 caracteres — Task 2.
- Descrições cuja primeira frase excede 155 caracteres precisam preservar o início, cortar em palavra e terminar com reticências — Task 2.
- Um `FAQPage` só pode existir quando a mesma página renderiza as perguntas e respostas — Task 1.
- Os seis guias sem data não podem receber uma data inventada nem desaparecer do sitemap — Task 3.
- A paginação do Search Console precisa funcionar quando a primeira página tem exatamente 25.000 linhas, sem registrar credenciais — Task 6.

---

### Task 1: Remover FAQPage sem conteúdo visível

**Files:**
- Modify: `src/pages/quanto-rende/[produto]/[valor].astro`
- Modify: `src/pages/calculadoras/alugar-vs-financiar.astro`
- Modify: `src/pages/calculadoras/preco-teto-acoes-fiis.astro`
- Test: `tests/seo-structured-data.test.ts`

**Interfaces:**
- Consumes: nenhum helper novo.
- Produces: nenhuma FAQ invisível nas 48 simulações e nas duas calculadoras afetadas; `FaqJsonLd` preservado nas cinco calculadoras com FAQ visível.

- [ ] **Step 1: Write the failing test**

Criar `tests/seo-structured-data.test.ts` com asserções:
- A fonte de `quanto-rende/[produto]/[valor].astro` não contém `FAQPage` nem `faqSchema`.
- As fontes de `alugar-vs-financiar.astro` e `preco-teto-acoes-fiis.astro` não contêm `FaqJsonLd`.
- Para toda calculadora em `src/pages/calculadoras`, a presença de `<FaqJsonLd` é equivalente à presença de `calc.faqs.map`.

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run tests/seo-structured-data.test.ts`
Expected: FAIL nas três páginas que ainda emitem schema invisível.

- [ ] **Step 3: Remove the invisible schema**

Apagar `faqSchema` e seu `<script>` na página quanto-rende. Apagar a importação e o uso de `FaqJsonLd` nas duas calculadoras sem FAQ visível.

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run tests/seo-structured-data.test.ts`
Expected: PASS.

- [ ] **Step 5: Mutation check**

Injetar temporariamente `<FaqJsonLd calc={calc} />` em `alugar-vs-financiar.astro`, confirmar que o teste falha, reverter a injeção e confirmar PASS.

- [ ] **Step 6: Commit**

```bash
git add "src/pages/quanto-rende/[produto]/[valor].astro" src/pages/calculadoras/alugar-vs-financiar.astro src/pages/calculadoras/preco-teto-acoes-fiis.astro tests/seo-structured-data.test.ts
git commit -m "fix(seo): remove FAQPage without visible content"
```

### Task 2: Cortar metadados do Diário sem alterar o conteúdo visível

**Files:**
- Modify: `src/lib/diario/seo.ts`
- Modify: `src/pages/diario-do-investidor/[date].astro`
- Test: `tests/diario/seo-metadata.test.ts`

**Interfaces:**
- Produces: `diarioMetaTitle(title: string): string` e `diarioMetaDescription(summary: string): string` em `src/lib/diario/seo.ts`.
- Constantes: título ≤ 60, descrição ≤ 155, sufixo ` | Diário do Investidor`.

- [ ] **Step 1: Write the failing test**

Criar `tests/diario/seo-metadata.test.ts` com asserções:
- `diarioMetaTitle('Selic') === 'Selic | Diário do Investidor'`.
- Todo título com mais de 37 caracteres termina com o sufixo, tem no máximo 60 caracteres e o trecho cortado é prefixo do original terminado em fronteira de palavra.
- `diarioMetaDescription('Resumo curto. Outra frase.') === 'Resumo curto.'`.
- Uma primeira frase de 200 caracteres gera descrição ≤ 155, prefixo em fronteira de palavra e reticências.
- Todas as edições materiais de `readEditions()` satisfazem os dois limites.
- A página continua usando `edition.title` no H1 e `edition.summary` no resumo visível.

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run tests/diario/seo-metadata.test.ts`
Expected: FAIL porque os helpers ainda não existem.

- [ ] **Step 3: Implement the metadata helpers**

Adicionar um truncador interno em fronteira de palavra. `diarioMetaTitle` reserva o sufixo antes de cortar. `diarioMetaDescription` usa a primeira frase; se ela não couber, corta essa frase em palavra e acrescenta `…`.

- [ ] **Step 4: Wire the helpers into the page**

Usar os dois helpers apenas nas props `title` e `description` de `BaseLayout`. Não mudar `articleJsonLd`, H1 ou resumo.

- [ ] **Step 5: Run test to verify it passes**

Run: `npx vitest run tests/diario/seo-metadata.test.ts`
Expected: PASS.

- [ ] **Step 6: Mutation check**

Alterar temporariamente o limite de título para 61, confirmar a falha, reverter e confirmar PASS.

- [ ] **Step 7: Commit**

```bash
git add src/lib/diario/seo.ts "src/pages/diario-do-investidor/[date].astro" tests/diario/seo-metadata.test.ts
git commit -m "fix(seo): limit diary metadata length"
```

### Task 3: Publicar lastmod dos 19 guias no sitemap

**Files:**
- Create: `src/lib/sitemap.ts`
- Modify: `src/lib/seo.ts`
- Modify: `astro.config.mjs`
- Test: `tests/seo-sitemap.test.ts`

**Interfaces:**
- Produces: `guideLastmod(pathname: string): string | undefined` em `src/lib/seo.ts`.
- Produces: `applySitemapLastmod<T extends { url: string; lastmod?: string | Date }>(item: T, context: SitemapLastmodContext): T` em `src/lib/sitemap.ts`.
- `SitemapLastmodContext` carrega `dataLastmod?: string` e `diario: DiarioSitemapContext`.

- [ ] **Step 1: Write the failing test**

Criar `tests/seo-sitemap.test.ts`:
- Para cada um dos 19 slugs, `guideLastmod('/guia/<slug>/')` retorna `dateModified ?? datePublished ?? SITE_PUBLISHED_AT`.
- `guideLastmod('/guia/inexistente/')` retorna `undefined`.
- `applySitemapLastmod` preserva `lastmod` do Diário, aplica data BCB apenas em `/` e `/quanto-rende/*`, e aplica a data correta em todos os guias.

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run tests/seo-sitemap.test.ts`
Expected: FAIL porque os helpers ainda não existem.

- [ ] **Step 3: Implement the sitemap policy**

Criar o mapa de slugs em `src/lib/seo.ts`. Mover a política atual de `lastmod` para `applySitemapLastmod`, incluindo a ramificação dos guias.

- [ ] **Step 4: Wire the policy into Astro**

Fazer `astro.config.mjs` chamar `applySitemapLastmod(item, { dataLastmod, diario: diarioSitemapContext })` dentro de `serialize`.

- [ ] **Step 5: Run test to verify it passes**

Run: `npx vitest run tests/seo-sitemap.test.ts`
Expected: PASS.

- [ ] **Step 6: Mutation check**

Remover temporariamente a ramificação dos guias em `applySitemapLastmod`, confirmar a falha, reverter e confirmar PASS.

- [ ] **Step 7: Commit**

```bash
git add src/lib/sitemap.ts src/lib/seo.ts astro.config.mjs tests/seo-sitemap.test.ts
git commit -m "fix(seo): add guide lastmod to sitemap"
```

### Task 4: Criar metodologia canônica e limpar sinais de autoria

**Files:**
- Create: `src/pages/metodologia.astro`
- Modify: `src/pages/sobre.astro`
- Modify: `src/pages/diario-do-investidor/metodologia.astro`
- Modify: `src/pages/guia/[slug].astro`
- Modify: `src/layouts/BaseLayout.astro`
- Modify: `src/components/Footer.astro`
- Modify: `scripts/audit-jsonld.mjs`
- Test: `tests/seo-trust.test.ts`

**Interfaces:**
- Consumes: `getIndicators`, `poupancaReferenceText`, `absUrl`, `breadcrumbSchema`.
- Produces: `/metodologia/` com canonical, breadcrumb e JSON-LD `WebPage`.

- [ ] **Step 1: Write the failing test**

Criar `tests/seo-trust.test.ts` com asserções:
- `src/pages/metodologia.astro` contém SGS 432, 4389, 13522 e 1, data-base, regra da poupança, tabela regressiva de IR e limitações.
- `src/pages/sobre.astro` contém link para `/metodologia` e não contém a tabela longa de fontes.
- `BaseLayout.astro` não contém `sameAs: []`.
- `src/pages/guia/[slug].astro` não contém `jobTitle: 'Educador Financeiro'`.
- `Footer.astro` contém link `/metodologia`.
- `scripts/audit-jsonld.mjs` inclui `/metodologia` entre as páginas que exigem breadcrumb.

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run tests/seo-trust.test.ts`
Expected: FAIL nos pontos ainda não implementados.

- [ ] **Step 3: Create the methodology page**

Criar `/metodologia` com seções: fontes e data-base; juros compostos; renda fixa e IR; quanto-rende; poupança; reserva; dividendos; alugar versus financiar; valuation; limitações. Exibir `indicators.updatedAt`, `observedOn` e `origins` para tornar a proveniência visível.

- [ ] **Step 4: Remove duplication and unsupported credentials**

Em `/sobre`, trocar a seção longa por resumo e link; descrever Yury apenas como desenvolvedor e responsável pelo projeto. Remover `sameAs` vazio e `jobTitle` não verificado. Adicionar links internos no rodapé e na metodologia do Diário.

- [ ] **Step 5: Run test to verify it passes**

Run: `npx vitest run tests/seo-trust.test.ts`
Expected: PASS.

- [ ] **Step 6: Mutation check**

Remover temporariamente o link do rodapé, confirmar a falha, reverter e confirmar PASS.

- [ ] **Step 7: Commit**

```bash
git add src/pages/metodologia.astro src/pages/sobre.astro src/pages/diario-do-investidor/metodologia.astro "src/pages/guia/[slug].astro" src/layouts/BaseLayout.astro src/components/Footer.astro scripts/audit-jsonld.mjs tests/seo-trust.test.ts
git commit -m "feat(seo): add canonical methodology and trustworthy authorship"
```

### Task 5: Ligar calculadoras a artigos do guia

**Files:**
- Create: `src/lib/calculator-guides.ts`
- Create: `src/components/CalculatorGuideLinks.astro`
- Modify: as sete páginas em `src/pages/calculadoras/*.astro`
- Test: `tests/seo-internal-links.test.ts`

**Interfaces:**
- Produces: `getCalculatorGuides(slug: string, limit = 3): GuideArticle[]` em `src/lib/calculator-guides.ts`.
- `CalculatorGuideLinks.astro` recebe `calculatorSlug: string`, renderiza até três guias e linka `/guia` quando não houver artigo relacionado.

- [ ] **Step 1: Write the failing test**

Criar `tests/seo-internal-links.test.ts`:
- Toda calculadora de `CALCULATORS` contém `<CalculatorGuideLinks calculatorSlug="<slug>" />`.
- `getCalculatorGuides('renda-fixa')` retorna somente guias cujo `relatedCalculatorSlug` é `renda-fixa`, em ordem original, limitado a três.
- `getCalculatorGuides('alugar-vs-financiar')` retorna `[]`.
- O componente contém link de fallback `/guia`.

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run tests/seo-internal-links.test.ts`
Expected: FAIL porque helper, componente e links ainda não existem.

- [ ] **Step 3: Implement the helper and component**

Filtrar `GUIDES` pelo slug da calculadora. O componente usa classes existentes e não cria FAQ nem conteúdo novo.

- [ ] **Step 4: Insert the component in all calculators**

Inserir após o bloco de anúncio inferior, antes do FAQ quando existir. Usar o slug exato de cada página.

- [ ] **Step 5: Run test to verify it passes**

Run: `npx vitest run tests/seo-internal-links.test.ts`
Expected: PASS.

- [ ] **Step 6: Mutation check**

Remover temporariamente o componente de uma calculadora, confirmar a falha, reverter e confirmar PASS.

- [ ] **Step 7: Commit**

```bash
git add src/lib/calculator-guides.ts src/components/CalculatorGuideLinks.astro src/pages/calculadoras/juros-compostos.astro src/pages/calculadoras/renda-fixa.astro src/pages/calculadoras/dividendos.astro src/pages/calculadoras/reserva-emergencia.astro src/pages/calculadoras/alugar-vs-financiar.astro src/pages/calculadoras/preco-teto-acoes-fiis.astro src/pages/calculadoras/divida-cartao.astro tests/seo-internal-links.test.ts
git commit -m "feat(seo): link calculators to related guides"
```

### Task 6: Implementar relatório leve do Search Console

**Files:**
- Create: `scripts/lib/search-console.ts`
- Create: `scripts/search-console-report.ts`
- Modify: `package.json`
- Modify: `.gitignore`
- Modify: `GOOGLE-SEARCH-CONSOLE.md`
- Test: `tests/search-console-report.test.ts`

**Interfaces:**
- `parseServiceAccount(raw: string): ServiceAccountCredentials`
- `getDateRange(now: Date, days?: number): { startDate: string; endDate: string }`
- `getAccessToken(credentials: ServiceAccountCredentials, fetchImpl?: typeof fetch): Promise<string>`
- `fetchSearchAnalytics(options: FetchSearchAnalyticsOptions, fetchImpl?: typeof fetch): Promise<SearchAnalyticsRow[]>`
- `writeReport(report: SearchConsoleReport, outputDir: string): Promise<string>`
- Escopo: `https://www.googleapis.com/auth/webmasters.readonly`; endpoint `https://www.googleapis.com/webmasters/v3/sites/{siteUrl}/searchAnalytics/query`.

- [ ] **Step 1: Write the failing test**

Criar `tests/search-console-report.test.ts`:
- `getDateRange(new Date('2026-12-10T15:00:00-03:00'))` retorna 90 dias inclusivos.
- `parseServiceAccount` rejeita JSON sem `client_email` ou `private_key` sem expor o valor.
- `getAccessToken` usa JWT RS256 com `iss`, `scope`, `aud`, `iat` e `exp` corretos e não registra a chave.
- `fetchSearchAnalytics` pagina quando a primeira resposta tem 25.000 linhas e preserva `query`, `page`, `clicks`, `impressions`, `ctr` e `position`.
- `writeReport` grava `.local/search-console/2026-12-10.json` em diretório temporário e não inclui credenciais.

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run tests/search-console-report.test.ts`
Expected: FAIL porque o módulo ainda não existe.

- [ ] **Step 3: Implement the API client**

Usar `node:crypto` para assinar o JWT, `fetch` para OAuth e Search Analytics, e paginação com `rowLimit: 25000` até uma página menor que o limite.

- [ ] **Step 4: Implement the CLI and safe defaults**

Criar `scripts/search-console-report.ts`. Credencial padrão em `~/.config/abcinvestimentos/search-console/service-account.json`, saída padrão em `.local/search-console/`. Adicionar script npm, ignorar `.local/` e atualizar o guia existente.

- [ ] **Step 5: Run test to verify it passes**

Run: `npx vitest run tests/search-console-report.test.ts`
Expected: PASS.

- [ ] **Step 6: Mutation check**

Alterar temporariamente `startRow` para não avançar, confirmar a falha do teste de paginação, reverter e confirmar PASS.

- [ ] **Step 7: Commit**

```bash
git add scripts/lib/search-console.ts scripts/search-console-report.ts package.json .gitignore GOOGLE-SEARCH-CONSOLE.md tests/search-console-report.test.ts
git commit -m "feat(seo): add Search Console report script"
```

### Task 7: Verificação integrada e revisão

**Files:**
- Modify: apenas se a revisão encontrar defeito.

**Interfaces:**
- Consumes: Tasks 1–6.
- Produces: evidência de teste, build, auditoria e revisão.

- [ ] **Step 1: Run the full test suite**

Run: `npm test`
Expected: todos os testes passam.

- [ ] **Step 2: Build and audit structured data**

Run: `npm run build && node scripts/audit-jsonld.mjs`
Expected: build e auditoria passam.

- [ ] **Step 3: Verify generated metadata and sitemap**

Confirmar por comando que nenhuma página quanto-rende ou as duas calculadoras afetadas contêm `FAQPage`; títulos do Diário ≤ 60; descrições ≤ 155; os 19 guias têm `lastmod` em `dist/sitemap-0.xml`.

- [ ] **Step 4: Run local visual audit**

Subir `npm run dev`, inspecionar `/metodologia`, `/sobre` e as sete calculadoras em desktop e mobile, e registrar o resultado antes de qualquer push.

- [ ] **Step 5: Run code review**

Usar `code-review` sobre o diff completo e corrigir achados válidos.

- [ ] **Step 6: Commit any review fixes**

Criar novo commit apenas se houver alterações.

### Task 8: Search Console no navegador e primeira coleta real

**Files:**
- Nenhum arquivo de credencial entra no repositório.

**Interfaces:**
- Consumes: Task 6.
- Produces: propriedade verificada, permissão da service account e primeiro relatório real.

- [ ] **Step 1: Pause for the owner's browser**

Usar `matt-wizard` para o dono abrir o Search Console, confirmar a propriedade `https://www.abcinvestimentos.com.br/`, revisar cobertura/indexação e verificar a inclusão em recursos generativos.

- [ ] **Step 2: Create and authorize the service account**

Criar a service account no Google Cloud, habilitar a Search Console API, adicionar o e-mail da service account como usuária com leitura na propriedade e salvar a chave no caminho fora do repositório.

- [ ] **Step 3: Export the 90-day query report**

No painel, exportar consultas, páginas, impressões, cliques, CTR e posição dos últimos 90 dias para comparar com a API.

- [ ] **Step 4: Run the script live**

Run: `npm run search-console:report`
Expected: um JSON em `.local/search-console/` sem credenciais.

- [ ] **Step 5: Decide GA4 only if wanted**

GA4 é opcional; não bloquear SEO nem automação por ele.
