# Redesign Editorial do ABC Investimentos — Plano de Implementação

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers-executing-plans (execução nativa, como autorizado pelo Yury em 2026-12-24: "pode ir até o final"). Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Reformular o visual das 47 páginas para a direção "Jornal Financeiro Editorial" em uma rodada única de lotes, com mockups FigCraft das telas-chave antes de cada lote e portão verde por lote.

**Architecture:** Sistema de tokens CSS novos (`src/styles/tokens.css`) mapeados sobre as variáveis legadas de `global.css`, aproveitando que o hex dark hardcoded vive só em 5 arquivos (`Header`, `Footer`, `Ticker`, `HeroIA`, o próprio `global.css`) e 36 arquivos já consomem `var(--…)` — a virada do default para papel re-veste o site inteiro sem tocar página por página. O tema escuro institucional continua existindo como `[data-theme="dark"]` para quem já o escolheu; o default do site vira papel.

**Tech Stack:** Astro 5 (sem Tailwind, sem dependência nova), CSS tokens, FigCraft MCP (`figma-craft`), vitest, Playwright com janela visível para conferência.

**Spec:** `docs/superpowers/specs/2026-12-24-redesign-editorial-design.md`

## Global Constraints

- Nenhuma dependência nova; Astro 5 puro (`agents.md` + spec).
- Rotas, slugs, URLs, canonical `www`, schema JSON-LD, formato de `/api/indicadores.json` (campos `origins`/`poupancaRule`) e contrato `schemaVersion: 2` do Diário **intocados**.
- Cofre `src/data/diario/curadoria/` intocado.
- Monetização (AdSlot, LeadCaptureBox, CTAs da planilha) permanece nas posições atuais, só com roupagem nova; dourado `#A9852F` exclusivo para produto pago.
- Gate por lote: `npm test` + `npm run build` + `npm run audit:seo-lengths` (script `scripts/audit-seo-lengths.mjs`) + conferência visual em navegador **com janela visível** (`headless: false`) em 375 e 1280 px. O baseline do gate SEO já tem violações históricas conhecidas: comparar contagem, não exigir zero absoluto.
- Commit com caminhos explícitos, nunca `git add -A`. Identidade inline no PC Windows: `git -c user.name="yuryfigueiredo" -c user.email="yuryfigueiredo@hotmail.com" commit …`. Antes de commitar, conferir que nenhum arquivo editado virou CRLF (`git ls-files --eol <arquivo>` → `w/lf`).
- **Push/publicação NÃO fazem parte deste plano.** O último passo termina no frame local; publicar exige instrução explícita do Yury.
- Mockups FigCraft: todo `create_node` com `select: false`; `lineHeight` como string percentual (`"150%"`), nunca numérica; `set_properties` usa `ids` (array); após cada save, `cp` do arquivo para `designs/abc-redesign.figcraft` no repo e commit.

## Paleta e tipografia canônicas (usar literalmente em todos os lotes)

| Token | Valor | Uso |
|---|---|---|
| `--paper` | `#FBF7EF` | fundo do site |
| `--paper-trama` | `#F3EBDD` | cards, faixas, zebra |
| `--ink` | `#1C1917` | tinta: texto, faixas invertidas |
| `--ink-60` | `#57534E` | texto secundário/muted (≥4.5:1 sobre paper) |
| `--regua` | `#E3DAC8` | bordas, filetes, divisores |
| `--azul` | `#0A6690` | CTA, links |
| `--azul-noite` | `#084E6F` | hover de CTA/link |
| `--alta` | `#1C6E45` | variação positiva (era `#1F7A4C`; escurecido para segurar 4.5:1 como tinta sobre `--paper-trama`) |
| `--baixa` | `#B3261E` | variação negativa (com ícone/texto, nunca só cor) |
| `--dourado` | `#A9852F` | só produto pago (planilha PRO) |
| `--font-display` | `'Spectral','Source Serif 4',Georgia,serif` | h1–h3, manchete |
| `--font-sans` | `'IBM Plex Sans','Inter',system-ui,sans-serif` | corpo |
| `--font-mono` | `'JetBrains Mono',ui-monospace,monospace` | números de cotação, código |

Botões (meio-termo aprovado): fundo cheio (`--azul` primário, `--dourado` produto pago), raio 4px, sentence case, sem caixa alta forçada, sem sombra; links no corpo com sublinhado.

## Review Focus

As cinco falhas que os testes dos lotes não cobrem por natureza e o revisor deve caçar em cada diff:

1. **Texto claro sobre papel**: qualquer regra que supunha `--text-primary` branco sobre superfície escura (glass/overlay com alpha) fica ilegível após a virada — esperar texto legível em 4.5:1 em toda superfície nova; procurar por `rgba(255,255,255` e `color:#fff` remanescentes em `src/`.
2. **Flash de tema (FOUC)**: o padrão vira papel em três lugares que precisam virar juntos — atributo `data-theme` no `<html>`, `meta name="color-scheme"` e o default do script anti-FOUC (BaseLayout.astro:90–103). Se um divergir, quem tem `localStorage='dark'` vê flash e quem não tem vê o scheme errado.
3. **Scroll horizontal em 375px**: a fileira de indicadores da capa e o ticker são os candidatos; o gate visual do lote B mede `document.scrollingElement.scrollWidth <= 375` na janela visível.
4. **Muted legível**: `--text-muted` antigo (cinza-azulado de tema escuro) mapeia para `--ink-60`, nunca para um cinza arbitrário — contraste sobre `#FBF7EF` ≥4.5:1.
5. **Portões congelados**: nenhum edit pode alterar title/description (gate SEO), canonical/sitemap com `www`, o JSON-LD existente nem o formato de `/api/indicadores.json`; contagem de violações do `audit:seo-lengths` não pode crescer.

---

### Task 1: Mockup FigCraft — capa (home)

**Files:**
- Modify: `C:\Users\Yury\Documents\ArtCraft\Agents\FigCraft\abc-redesign.figcraft` (via MCP `figma-craft`)
- Create: `designs/abc-redesign.figcraft` (sync por `cp`), `designs/mockups/home-capa.png` (export)

**Interfaces:**
- Consumes: board "Sistema Visual" já aprovado (nodes 5–99, paleta e botões meio-termo).
- Produces: referência visual que a Task 10 (home) implementa; nome do frame: `mock-home-capa`.

- [ ] **Step 1:** Criar página "Telas" (ou frame filho na atual) e desenhar `mock-home-capa` 1440×2400: masthead com data por extenso pt-BR, manchete (título da última edição), standfirst, fileira de 5 indicadores em tabular numbers grande, grid editorial de 3 colunas para as seções (calculadoras, guia, planilha), faixas `--regua` separando. Usar só os hex da tabela canônica; `select:false`; lineHeight percentual.
- [ ] **Step 2:** `screenshot` do frame, conferir contra o board do sistema (paleta, botões meio-termo, sem emoji-ícone), corrigir discrepâncias com `set_properties`.
- [ ] **Step 3:** `save_file` + `cp` para o repo + `export` do frame para `designs/mockups/home-capa.png`; commit `docs(design): mockup capa editorial da home` (caminhos explícitos).

### Task 2: Mockup FigCraft — hub do Diário

**Files:** Modify figcraft do ArtCraft; Create `designs/mockups/diario-hub.png` (+ sync figcraft).

**Interfaces:** Produces: referência da Task 11; frame `mock-diario-hub`.

- [ ] **Step 1:** Desenhar `mock-diario-hub` 1440×1800: cabeçalho de sessão (kicker "Diário do Investidor" + título serifado), faixa da edição de hoje em destaque (usa o card do sistema, node 82 como molde), lista de arquivo por data com ruletes `--regua`, estado "dia de mercado quieto" representado como card morno.
- [ ] **Step 2:** screenshot + correção contra o board.
- [ ] **Step 3:** save + `cp` + export PNG + commit `docs(design): mockup hub do Diário`.

### Task 3: Mockup FigCraft — página de edição

**Files:** Modify figcraft; Create `designs/mockups/diario-edicao.png` (+ sync).

**Interfaces:** Produces: referência da Task 12; frame `mock-diario-edicao`.

- [ ] **Step 1:** Desenhar `mock-diario-edicao` 1440×2200: coluna de leitura ~68ch, kicker+data+byline estilo jornal, corpo com entrelinha 165%, grade de indicadores no topo da edição, bloco LeadCaptureBox em `--paper-trama` na posição atual, próximo-passo card.
- [ ] **Step 2:** screenshot + correção.
- [ ] **Step 3:** save + `cp` + export + commit `docs(design): mockup de edição do Diário`.

### Task 4: Mockup FigCraft — calculadora

**Files:** Modify figcraft; Create `designs/mockups/calculadora.png` (+ sync).

**Interfaces:** Produces: referência da Task 13; frame `mock-calc-juros-compostos`.

- [ ] **Step 1:** Desenhar `mock-calc-juros-compostos` 1440×1600 (a pattern para as 7): título serifado, form/inputs com labels visíveis e raio 4px, resultado em número tabular gigante sobre `--paper-trama`, AdSlot marcado com selo discreto "publicidade" na posição atual, FAQ abaixo.
- [ ] **Step 2:** screenshot + correção. [ ] **Step 3:** save + `cp` + export + commit `docs(design): mockup de calculadora`.

### Task 5: Mockup FigCraft — planilha-abc

**Files:** Modify figcraft; Create `designs/mockups/planilha.png` (+ sync).

**Interfaces:** Produces: referência da Task 14; frame `mock-planilha-abc`.

- [ ] **Step 1:** Desenhar `mock-planilha-abc` 1440×1800: oferta com o `--dourado` como único acento pago, preview da planilha, botões (grátis = `--azul`, PRO = `--dourado`), prova social em card padrão.
- [ ] **Step 2:** screenshot + correção (dourado só aqui e em produto pago).
- [ ] **Step 3:** save + `cp` + export + commit `docs(design): mockup da página da planilha`.

### Task 6: Lote A1 — tokens CSS + virada de tema + fontes

**Files:**
- Create: `src/styles/tokens.css`, `tests/redesign-tokens.test.ts`
- Modify: `src/styles/global.css:1-160` (blocos `:root`, `[data-theme="dark"]`, `[data-theme="light"]`), `src/layouts/BaseLayout.astro:90-103,220-223`

**Interfaces:**
- Produces: variáveis `--paper … --font-mono` da tabela canônica + aliases legados: `--bg-canvas:var(--paper)`, `--bg-surface:var(--paper-trama)`, `--text-primary:var(--ink)`, `--text-muted:var(--ink-60)`, `--brand-primary:var(--azul)`, `--brand-blue:var(--azul)`, `--border/--divider:var(--regua)`, `--danger` → texto fica `--baixa` com ícone. Todos os lotes seguintes consomem só esses nomes.

- [ ] **Step 1:** Escrever `tests/redesign-tokens.test.ts` (padrão dos testes existentes, que leem texto-fonte): asserts — `tokens.css` contém cada hex canônico literal; `global.css` contém `--bg-canvas: var(--paper)`; `BaseLayout.astro` contém `data-theme="light"` no `<html>` e `content="light"` no meta color-scheme; o script anti-FOUC resolve para `'light'` quando não há valor salvo. Rodar `npx vitest run tests/redesign-tokens.test.ts` → FAIL.
- [ ] **Step 2:** Criar `tokens.css` com a tabela canônica + escala espacial (4/8/12/16/24/32/48/64), raios (4px padrão, 8px cards), e importá-lo no topo de `global.css` antes do `:root`.
- [ ] **Step 3:** Reescrever os valores das variáveis nos blocos de tema de `global.css`: default/`:root` e `[data-theme="light"]` = papel (aliases mapeados); `[data-theme="dark"]` mantém os hex institucionais antigos intactos. Adicionar `h1,h2,h3 { font-family: var(--font-display); }` e `font-variant-numeric: tabular-nums` na família mono/cotação. `color-scheme: light` no `:root`.
- [ ] **Step 4:** Em `BaseLayout.astro`: `<html … data-theme="light">`, meta `color-scheme` → `"light"`, script anti-FOUC com default `'light'` (quem salvou dark continua dark), e o link Google Fonts passa a carregar `Spectral:wght@600;700;800`, `IBM Plex Sans:wght@400;500;600;700`, `Inter:wght@400;600;700` (fallback) e `JetBrains Mono:wght@500;700` com `display=swap`.
- [ ] **Step 5:** `npx vitest run tests/redesign-tokens.test.ts` → PASS. Rodar `npm run build` (gate de conteúdo) + `node scripts/audit-seo-lengths.mjs` (contagem não aumenta). Conferir `git ls-files --eol` dos editados = `w/lf`. Commit `feat(redesign): tokens editoriais e virada do tema padrão para papel`.

### Task 7: Lote A2 — Header em papel

**Files:** Modify: `src/components/Header.astro` (912 linhas; hex dark hardcoded), `src/styles/global.css` (classes do header)
**Interfaces:** Consumes tokens da Task 6; produz o chrome usado por todos os lotes (navegação, busca, toggle de tema, CTA "ver diário").

- [ ] **Step 1:** Substituir fills/rgba dark hardcoded por `var(--paper)`/`var(--regua)`/`var(--ink)`; logo/marca sobre papel; CTA = botão `--azul` raio 4px sentence case; manter toda markup, rotas, aria e scripts de comportamento intactos (diff só de estilo).
- [ ] **Step 2:** `npm test` + `npm run build` → PASS. Visual: dev server, janela visível 375px (menu aberto e fechado) + 1280px, sem texto claro-sobre-papel.
- [ ] **Step 3:** Commit `feat(redesign): header editorial em papel`.

### Task 8: Lote A2 — Ticker de indicadores

**Files:** Modify: `src/components/Ticker.astro` (877 linhas)
**Interfaces:** Consumes tokens; a fileira da home (Task 10) reutiliza os mesmos hex/formatadores — não mudar a lógica de fetch nem o contrato de `/api/indicadores.json`.

- [ ] **Step 1:** Faixa em fundo `--ink` com texto `--paper` (a "tarja de jornal"), números em tabular, `--alta`/`--baixa` com seta SVG + sinal (cor não sozinha), animation respeitando `prefers-reduced-motion` (pausar, não sumir).
- [ ] **Step 2:** `npx vitest run tests/indicator-provenance.test.ts tests/api-cron-indicadores.test.ts && npm run build` → PASS. Visual 375px: sem overflow horizontal da faixa.
- [ ] **Step 3:** Commit `feat(redesign): ticker editorial com tarja de tinta`.

### Task 9: Lote A2 — Footer em papel

**Files:** Modify: `src/components/Footer.astro` (220 linhas)
- [ ] **Step 1:** Fundo `--paper-trama`, colunas de link com `--ink-60`, hover `--azul`, divider `--regua`; links/rotas/aviso legal intocados.
- [ ] **Step 2:** **Gate do Lote A**: `npm test && npm run build && npm run diario:verify-build` + `node scripts/audit-seo-lengths.mjs` + varredura `grep -rn "rgba(255, 255, 255\|color: *#fff" src/` → vazia fora do bloco dark. Visual home+hubb em 375/1280 com chrome novo.
- [ ] **Step 3:** Commit `feat(redesign): footer editorial em papel`.

### Task 10: Lote B — home como capa de jornal

**Files:** Modify: `src/pages/index.astro` (870 linhas), `src/components/HeroIA.astro` (hex dark), `src/styles/global.css` (seção home)
**Interfaces:** Consumes tokens + chrome (Tasks 6–9) e o mockup Task 1; usa `latestEdition`/`getIndicators` já expostos por `src/lib/diario/store` (mesmo acesso do hub).

- [ ] **Step 1:** Reestruturar o topo: dateline (data pt-BR por extenso), manchete = título da edição do dia com link `/diario-do-investidor/<data>`, sem edição material → card "dia de mercado quieto" + fileira de indicadores; seções abaixo re-vestidas com cards `--paper-trama` e filetes `--regua`. Manter todos os CTAs/AdSlot/LeadCaptureBox nas posições atuais.
- [ ] **Step 2:** HeroIA sobre papel (remover os 5 hex dark; texto escuro).
- [ ] **Step 3:** `npm test && npm run build` → PASS. Visual janela visível 375px: `scrollWidth <= 375`, manchete legível, touch targets ≥44px nos links principais; 1280px contra o mockup `home-capa.png`.
- [ ] **Step 4:** Commit `feat(redesign): home como capa de jornal`.

### Task 11: Lote B — hub do Diário

**Files:** Modify: `src/pages/diario-do-investidor/index.astro`, `src/components/diario/ArchiveList.astro`, `src/styles/global.css` (seção diário)
**Interfaces:** Consumes tokens + card estilo Task 10; contrato `schemaVersion: 2` e CollectionPage JSON-LD intocados.

- [ ] **Step 1:** Faixa da edição de hoje no topo (molde do mockup `diario-hub.png`), arquivo como lista tipográfica com datas em tabular e ruletes `--regua`, badges material/morno com fundo `--paper-trama` + texto (não só cor).
- [ ] **Step 2:** `npx vitest run tests/diario && npm run build` → PASS; visual 375/1280.
- [ ] **Step 3:** Commit `feat(redesign): hub do Diário em layout de caderno`.

### Task 12: Lote B — página de edição + componentes do Diário

**Files:** Modify: `src/pages/diario-do-investidor/[date].astro`, `src/components/diario/EditionBody.astro`, `IndicatorGrid.astro`, `src/components/diario/DiarioByline.astro`
**Interfaces:** Consumes tokens; mockup `diario-edicao.png`.

- [ ] **Step 1:** Coluna de leitura (max-width ~68ch), kicker/data/byline editoriais, IndicatorGrid em cards `--paper-trama` com números tabulares e seta+sinal em alta/baixa; corpo com `--font-sans` 17px/1.65 e títulos `--font-display`.
- [ ] **Step 2:** **Gate do Lote B**: `npm test && npm run build && npm run diario:verify-build` + `node scripts/audit-seo-lengths.mjs` (baseline não piora) + visual das 3 telas (home, hub, edição) em 375 e 1280 na janela visível, sem texto claro-sobre-papel.
- [ ] **Step 3:** Commit `feat(redesign): página de edição do Diário estilo jornal`.

### Task 13: Lote C — calculadoras

**Files:** Modify: `src/pages/calculadoras/index.astro` + as 7 rotas em `src/pages/calculadoras/`, estilos de formulário em `src/styles/global.css`
**Interfaces:** Consumes tokens + mockup `calculadora.png`; zero mudança de lógica de cálculo, IDs de form, analytics (`calculator_used`) ou JSON-LD de FAQ.

- [ ] **Step 1:** Re-vestir via tokens compartilhados primeiro (inputs: border `--regua`, focus ring `--azul` 2px, labels visíveis, raio 4px, resultado em tabular gigante sobre `--paper-trama`); index vira grade de cards editoriais. Ajustar por página só o que usar estilo inline com hex/assunção dark.
- [ ] **Step 2:** `npm test && npm run build` → PASS; visual de uma calculadora em 375 (sem scroll horizontal, teclado numérico nos inputs corretos) e 1280.
- [ ] **Step 3:** Commit `feat(redesign): calculadoras com formulários editoriais`.

### Task 14: Lote C — quanto-rende + planilha-abc

**Files:** Modify: `src/pages/quanto-rende/*`, `src/pages/planilha-abc.astro` (+ estilos), `src/components/LeadCaptureBox.astro`, `src/components/AdSlot.astro` (se tiver hex próprio)
**Interfaces:** Consumes tokens + mockup `planilha.png`; `--dourado` só aqui.

- [ ] **Step 1:** quanto-rende segue o padrão de calculadora (Task 13); planilha-abc com oferta em card `--paper-trama`, CTA grátis `--azul` e PRO `--dourado` (sentence case, raio 4px), AdSlot/CTA nas posições atuais.
- [ ] **Step 2:** `npx vitest run tests/planilha tests/planilha-pro-2 && npm run build` → PASS; visual 375/1280.
- [ ] **Step 3:** **Gate do Lote C**: suite completa + `npm run diario:verify-build` + audit SEO baseline. Commit `feat(redesign): quanto-rende e planilha em roupagem editorial`.

### Task 15: Lote D — guia A–Z + institucional

**Files:** Modify: `src/pages/guia/*` (index, nivel-a/b/c, [slug]), `src/pages/diario-do-investidor/metodologia.astro`, `src/pages/sobre.astro`, `termos.astro`, `privacidade.astro`, `aviso-legal.astro`, `src/components/NextStepCard.astro`, `Byline.astro`, `CalcDisclaimer.astro`
**Interfaces:** Consumes tokens; herdam sem mockup (decisão da spec).

- [ ] **Step 1:** Re-vestir via tokens compartilhados; por página, só corrigir hex/assunções dark inline que restarem. NextStepCard/Byline/CalcDisclaimer alinhados ao padrão da edição (Task 12).
- [ ] **Step 2:** `npm test && npm run build` → PASS; amostra visual: guia A–Z, sobre e metodologia em 375/1280.
- [ ] **Step 3:** Commit `feat(redesign): guia e páginas institucionais em papel`.

### Task 16: Varredura final + frame local para aprovação

**Files:**
- Create: `designs/qa/` (screenshots finais), nenhuma mudança funcional esperada

- [ ] **Step 1:** Varredura: `grep -rn "#0a0f1d\|#101729\|rgba(255, 255, 255\|color: *#fff" src/ --include="*.astro" --include="*.css" | grep -v data-theme=\"dark\"` → tratar cada hit restante (exceto bloco dark intencional).
- [ ] **Step 2:** Portão total: `npm run verify` (test+build+diario) + `node scripts/audit-seo-lengths.mjs` + teste por mutação rápido do `tests/redesign-tokens.test.ts` (trocar um hex canônico, ver o teste falhar, reverter).
- [ ] **Step 3:** Rodada visual completa: dev server com janela visível, todas as 6 telas-chave + 3 amostras herdadas em 375/768/1024/1440, `scrollWidth<=viewport`, `prefers-reduced-motion` ligado numa passada; screenshots para `designs/qa/`.
- [ ] **Step 4:** Commit `chore(redesign): screenshots de conferência do frame final`. **PARAR aqui** — apresentar o frame ao Yury e esperar instrução explícita de push. Não publicar.
