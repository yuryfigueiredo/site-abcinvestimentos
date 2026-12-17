# Master Workflow — Plano de Execução Completo (Qwen 3.8 Flash / Qoder)

> **Papel deste documento:** Você (executor no Qoder) faz parte do mesmo workflow do planejador.
> Toda a arquitetura, decisões de marketing, nomes de classes, faixas de linha e testes já foram definidos aqui para você executar **com o menor consumo de tokens possível**, sem explorar o repositório às cegas.

---

## Regras Inegociáveis de Execução e Economia

1. **Contexto mínimo:** Antes de qualquer copy ou oferta, leia **apenas** `.agents/product-marketing.md` e a Fase atual deste arquivo.
2. **CodeGraph obrigatório para buscas:** Use o MCP `codegraph_explore` (ou `codegraph explore "<simbolo>"` no terminal) para localizar funções/chamadores — **nunca** rode grep amplo ou leia arquivos inteiros fora das linhas indicadas. Ao finalizar cada Fase, rode `codegraph index`.
3. **Shell Windows PowerShell 5.1:**
   - Use `npm.cmd` e `npx.cmd` (não `npm` ou `npx`).
   - Use `;` em vez de `&&`.
   - Para `astro build` local sem erro `EPERM` de telemetria, use:
     ```powershell
     $env:ASTRO_TELEMETRY_DISABLED='1'; npm.cmd run build
     ```
4. **Arquivos proibidos de editar:** `src/data/diario/curadoria/*`, `api/cron/indicadores.ts`, `api/lead.ts` (salvo instrução explícita) e `scripts/build-planilha-abc.mjs` (já corrigido).
5. **Privacidade / Compliance:**
   - **Nunca** envie PII (nome, e-mail, WhatsApp ou texto da pergunta livre) para `gtag()` / `va()`.
   - **Nunca** invente depoimentos, números de compradores, selos falsos, urgência falsa ou recomendações de compra/venda (CVM).
6. **Git e Publicação (`AGENTS.md`):**
   - **Nunca** use `git add -A` — sempre liste os caminhos explícitos.
   - Mudança visual exige preview local + aprovação explícita do Yury antes de qualquer `git push origin main`.
   - Execute **uma Fase por vez** e pare no **Gate de Aprovação** ao final de cada Fase.

---

## FASE 1 — Fechamento do P0 (Corrigir Bug Visual + Validar + Publicar sob Aprovação)

**Contexto:** As Tarefas 1–4 do P0 já foram aplicadas, **exceto** um bug de CSS encontrado na revisão sênior.

### Tarefa 1.1 — Corrigir classes CSS inexistentes em `src/pages/quanto-rende/[produto]/[valor].astro`
- **Leia apenas** as linhas `290–330` de `src/pages/quanto-rende/[produto]/[valor].astro`.
- **Por quê:** O projeto não usa Tailwind completo; usa um conjunto manual limitado em `src/styles/global.css` (linhas `846–959`). Classes como `abc-inline-block`, `abc-uppercase`, `abc-tracking-wide`, `abc-border-abc-blue`, `abc-rounded-full`, `abc-px-3`, `abc-py-1`, `abc-mb-3`, `abc-px-5`, `abc-py-2.5` e `hover:abc-opacity-90` **não existem**, deixando o card e o botão da Planilha ABC sem padding e sem estilo nas 48 páginas `/quanto-rende/*`.
- **Substitua** o bloco `<!-- Monetização contextual: Planilha ABC + alerta de Selic -->` por exatamente este código (usando as classes reais `.badge-pill`, `.btn .btn-primary`, `.abc-bg-white`, `.abc-border`, `.abc-rounded-lg`, `.abc-p-6`):

```astro
        <!-- Monetização contextual: Planilha ABC + alerta de Selic -->
        <section class="abc-grid md:abc-grid-cols-2 abc-gap-4 abc-mb-8">
          <div class="abc-bg-white abc-border abc-rounded-lg abc-p-6" style="display: flex; flex-direction: column; justify-content: space-between; gap: 0.75rem;">
            <div>
              <span class="badge-pill" style="margin-bottom: 0.75rem;">Organize seus aportes</span>
              <h2 class="abc-text-xl abc-font-bold abc-text-gray-900 abc-mb-2" style="margin-top: 0;">
                Quer acompanhar {amount.displayText} até o 1º Milhão?
              </h2>
              <p class="abc-text-sm abc-text-gray-700" style="margin: 0;">
                Planilha ABC 50/30/20 + Reserva de Emergência + Projeção de 30 anos em Excel e Google Sheets (zero macros).
              </p>
            </div>
            <div>
              <a href="/planilha-abc" class="btn btn-primary" style="font-size: 0.9rem; padding: 0.65rem 1.25rem;">
                Conhecer Planilha por R$ {SITE_CONFIG.product.priceLaunch.toFixed(2).replace('.', ',')} →
              </a>
            </div>
          </div>
          <LeadCaptureBox
            source={`quanto_rende_${product.slug}`}
            badge="Alerta Gratuito + Checklist"
            title="Receba aviso quando a Selic mudar"
            description="Envie seu e-mail ou WhatsApp para receber o resumo de impacto na Renda Fixa e o checklist de segurança (FGC)."
            buttonLabel="Quero receber grátis →"
            contextNote={`Quanto rende ${amount.displayText} em ${product.name}`}
          />
        </section>
```

### Tarefa 1.2 — Validação Completa da Fase 1
1. Execute os testes e o build:
   ```powershell
   npx.cmd vitest run tests/analytics.test.ts tests/api-lead.test.ts tests/planilha.test.ts tests/seo-schema.test.ts tests/pc-independence.test.ts
   $env:ASTRO_TELEMETRY_DISABLED='1'; npm.cmd run build
   npm.cmd run diario:verify-build
   ```
2. Suba o preview local (`npm.cmd run preview`) para conferência visual (ou confirme que as 3 rotas abaixo renderizam limpas em dark e light mode):
   - `/planilha-abc` (card Lista VIP com `LeadCaptureBox`)
   - `/quanto-rende/cdb-100-cdi/10000-reais` (card Planilha ABC estilizado + `LeadCaptureBox`)
   - `/diario-do-investidor/` (sidebar com `LeadCaptureBox` + card Planilha ABC)
3. **GATE DE APROVAÇÃO (PARE AQUI):** Apresente ao Yury o resultado exato dos testes/build e peça autorização para commitar e publicar.
4. **Somente após o Yury aprovar**, rode:
   ```powershell
   git add .agents/product-marketing.md docs/superpowers/plans/2026-12-17-p0-monetizacao-analytics-handoff.md docs/superpowers/plans/2026-12-17-master-workflow-qwen-flash.md scripts/build-planilha-abc.mjs produtos/Planilha-ABC-Oficial.xlsx produtos/planilha-abc/Planilha-ABC-Controle-Financeiro-e-1-Milhao.xlsx produtos/planilha-abc/Planilha-ABC-Exemplo-Preenchido.xlsx tests/planilha.test.ts src/lib/analytics.ts tests/analytics.test.ts src/layouts/BaseLayout.astro src/components/HeroIA.astro src/components/LeadCaptureBox.astro src/pages/planilha-abc.astro src/pages/quanto-rende/[produto]/[valor].astro src/pages/diario-do-investidor/index.astro
   git commit -m "feat: limpar planilha oficial, instrumentar analytics P0 e adicionar captura/CTA contextual"
   git push origin main
   codegraph index
   ```
5. Lembre o Yury da ação manual fora do código: enviar o novo `produtos/planilha-abc/Planilha-ABC-Controle-Financeiro-e-1-Milhao.xlsx` no **Módulo 1 da Kiwify** e conferir `GOOGLE_LEADS_WEBAPP_URL` na **Vercel**.

---

## FASE 2 — P1: CRO, Tracking das Calculadoras e Oferta da Planilha

> **Pré-requisito:** Só execute depois que a Fase 1 estiver aprovada/publicada.

### Tarefa 2.1 — Rastrear uso real das 7 Calculadoras (`calculator_used`)
- **Arquivos:** `src/lib/analytics.ts`, `src/layouts/BaseLayout.astro` (linhas `365–395`), `tests/analytics.test.ts`.
- **Implementação (zero duplicação nas 7 páginas):**
  1. Em `src/lib/analytics.ts`, exporte:
     ```ts
     export function extractCalculatorSlug(pathname: string): string | null {
       if (!pathname.startsWith('/calculadoras/')) return null;
       const slug = pathname.replace(/^\/calculadoras\/|\/$/g, '');
       return slug && !slug.includes('/') ? slug : null;
     }
     ```
  2. Em `src/layouts/BaseLayout.astro`, importe `extractCalculatorSlug` junto de `trackEvent` e adicione ao `<script>` bundled:
     ```ts
     const calcSlug = extractCalculatorSlug(window.location.pathname);
     const mainEl = document.getElementById('main-content');
     if (calcSlug && mainEl) {
       const markCalculatorUsed = () => {
         trackEvent('calculator_used', { calculator_slug: calcSlug });
       };
       mainEl.addEventListener('input', markCalculatorUsed, { once: true });
       mainEl.addEventListener('change', markCalculatorUsed, { once: true });
     }
     ```
     *(Nota: para não disparar 2 vezes se ocorrer `input` e depois `change`, use uma flag `let calcTracked = false;` compartilhada pelos dois listeners).*
  3. Em `tests/analytics.test.ts`, adicione testes para `extractCalculatorSlug('/calculadoras/renda-fixa')` → `'renda-fixa'`, `'/calculadoras/'` → `null`, `'/planilha-abc'` → `null`.

### Tarefa 2.2 — Refinar Oferta & CRO em `src/pages/planilha-abc.astro`
- **Leia apenas** `src/pages/planilha-abc.astro` linhas `1–35`, `120–185` e `255–332`, mais `.agents/product-marketing.md`.
- **Aplicação da Equação de Valor + CRO (sem AI tells nem urgência falsa):**
  1. **Clareza de entrega (Hero / Card de oferta):** deixe explícito no item de bônus e no texto de entrega que o comprador baixa **2 arquivos separados**:
     - **Arquivo 1:** Template Oficial **100% limpo e pronto para usar** (sem ter que apagar dados fictícios linha por linha).
     - **Arquivo 2 (Bônus):** Exemplo preenchido de uma família brasileira para consultar como referência.
  2. **Redução de risco junto ao CTA principal (linha ~128) e CTA final (linha ~327):**
     - `Pagamento único R$ 29,90 (PIX ou Cartão via Kiwify) • Zero mensalidade • Garantia incondicional de 7 dias • Roda no Excel, Google Sheets (grátis) e LibreOffice.`
  3. **Bloco "Para quem é / Para quem NÃO é" (antes do FAQ, 2 colunas com `.calc-panel`):**
     - **Para quem é:** quem quer organizar gastos pelo método 50/30/20 em 5 minutos por semana, montar a Reserva de Emergência e acompanhar a projeção real até o 1º Milhão.
     - **Para quem NÃO é:** quem busca integração automática com Open Finance de bancos ou ferramenta para operações de day trade.

### Tarefa 2.3 — Micro-confiança no `NextStepCard.astro` + Livros Contextuais em `src/pages/guia/[slug].astro`
- **Leia apenas:** `src/components/NextStepCard.astro` (linhas `15–40`) e `src/pages/guia/[slug].astro` (linhas `1–20` e `150–170`).
- Em `src/components/NextStepCard.astro`: sob o botão do card `next-card-sheet`, inclua uma linha discreta (`font-size: 0.78rem; color: var(--text-muted); margin-top: 0.4rem;`):
  `Pagamento único • Template limpo + exemplo bônus • 7 dias de garantia`
- Em `src/pages/guia/[slug].astro`:
  - Selecione o livro recomendado de `SITE_CONFIG.books` conforme `guide.level`:
    - `'A'` → `'homem-mais-rico-babilonia'`
    - `'B'` → `'investidor-bom-senso'`
    - `'C'` → `'rei-dos-dividendos'`
  - Exiba um card compacto de **Leitura Complementar** (com link `amazonUrl`, `target="_blank"`, `rel="noopener noreferrer sponsored"`) abaixo ou ao lado do card da Planilha Oficial no fim do artigo (já rastreado automaticamente por `BaseLayout.astro`).

### Tarefa 2.4 — Validação & Gate da Fase 2
1. Rode:
   ```powershell
   npx.cmd vitest run tests/analytics.test.ts tests/seo-schema.test.ts tests/pc-independence.test.ts
   $env:ASTRO_TELEMETRY_DISABLED='1'; npm.cmd run build
   ```
2. Preview local em `/planilha-abc`, `/calculadoras/renda-fixa` e `/guia/reserva-de-emergencia-3-6-ou-12-meses`.
3. **GATE DE APROVAÇÃO (PARE AQUI):** Mostre os resultados ao Yury e aguarde aprovação antes de `git add` (caminhos explícitos), `git commit`, `git push origin main` e `codegraph index`.

---

## FASE 3 — P2: Construção e Lançamento da Planilha PRO #2 (Dividendos, FIIs & Apuração de DARF/IRPF)

> **Pré-requisito:** Só execute depois da Fase 2 concluída e após o Yury confirmar preço (`Order Bump +R$ 19,90` / avulsa `R$ 39,90` ou `R$ 47,00`).

### Tarefa 3.1 — Criar Gerador `scripts/build-planilha-pro-2.mjs`
- **Referência de estilo e proteção:** Leia apenas as linhas `1–96` e `920–970` de `scripts/build-planilha-abc.mjs` para reaproveitar exatamente o mesmo padrão visual (ExcelJS, paleta esmeralda/dourado, zero macros VBA, `fullCalcOnLoad = true`, células editáveis verdes-claras desbloqueadas, células calculadas cinzas protegidas sem senha).
- Adicione ao `package.json`: `"build:planilha-pro-2": "node scripts/build-planilha-pro-2.mjs"`.
- Gere **2 arquivos** em `produtos/planilha-pro-2/`:
  - `Planilha-ABC-PRO2-Dividendos-FIIs-IRPF.xlsx` (`isDemo: false` — **100% limpo** de lançamentos e ativos fictícios!)
  - `Planilha-ABC-PRO2-Exemplo-Preenchido.xlsx` (`isDemo: true` — carteira didática de 4 FIIs + 4 Ações para referência).
- **Estrutura exata das 6 abas:**
  1. `Comece Aqui`: legenda de cores, aviso legal educativo (ferramenta auxiliar de organização; não substitui contador nem constitui recomendação CVM) e guia em 4 passos.
  2. `Compras & Vendas` (`500` linhas): Data, Mês/Ano (auto), Ticker, Classe (dropdown: `FII,Ação,ETF,BDR`), Operação (dropdown: `Compra,Venda`), Quantidade, Preço Unitário (R$), Taxas/Emolumentos (R$), Valor Total (fórmula), Modalidade (dropdown: `Swing Trade,Day Trade`).
  3. `Carteira & Preço Médio` (`50` linhas de ativos): Ticker, Classe, Qtd Comprada (`SUMIFS`), Qtd Vendida (`SUMIFS`), Posição Atual (`Compras - Vendas`), Custo Comprado (`SUMIFS`), Preço Médio Ponderado (`IF(Qtd>0, Custo/Qtd, 0)`), Cotação Atual (editável), Valor de Mercado, Resultado Não Realizado (R$ e %) e % na Carteira.
  4. `Proventos (Dividendos & FIIs)` (`500` linhas): Data Pagamento, Mês (1–12 auto), Ano (auto), Ticker, Classe (dropdown: `FII,Ação,JCP,Outro`), Regime Tributário (dropdown: `Isento (FII / Dividendo até limite),Tributado Fonte (JCP 15%),Retenção Lei 15.270/2025 (10% > R$ 50k/mês)`), Valor Bruto (R$), IR Retido (R$), Valor Líquido (fórmula).
  5. `Calendário Anual & Renda Passiva`: matriz `Jan–Dez` × Classe (`FIIs`, `Ações`, `JCP`, `Total Líquido`) via `SUMIFS`, Média Mensal, Yield on Cost (YoC) anual e Meta de Renda Passiva (%).
  6. `Auxiliar DARF & IRPF`: resumo `Jan–Dez` de vendas de Ações (sinalizando faixa `<= R$ 20.000/mês` vs. `> R$ 20.000/mês`), vendas de FIIs (`20%`), campo de Prejuízo Acumulado Anterior (editável), Base Tributável e DARF Estimada + bloco "Bens e Direitos em 31/12" (Posição × Preço Médio) para conferência na Declaração Anual.

### Tarefa 3.2 — Testes da Planilha PRO #2 (`tests/planilha-pro-2.test.ts`)
- Valide os 2 `.xlsx`: 6 abas exatas, zero tokens de erro (`#REF!`, `#NAME?`, `#VALUE!`, `#DIV/0!`, `#N/A`, `#NUM!`), arquivo oficial 100% limpo (`Compras & Vendas` linha 5 e `Proventos` linha 5 com valores `null`) e arquivo exemplo com cálculos `> 0`.

### Tarefa 3.3 — Documentação Kiwify (`produtos/planilha-pro-2/GUIA-CADASTRO-KIWIFY.md`)
- Passo a passo para cadastrar a Planilha PRO #2 na Kiwify (Módulo 1 limpo + Módulo 2 exemplo) e configurar como **Order Bump** no checkout da Planilha #1.

### Tarefa 3.4 — Integração no Site (somente após o Yury enviar a URL real de checkout da PRO #2)
- Adicione `productPro2` em `src/config/site.ts`.
- Atualize o card da Planilha PRO #2 em `src/pages/planilha-abc.astro` (ou crie `/planilha-dividendos-irpf` se o Yury preferir página própria) e direcione o `NextStepCard` das calculadoras `dividendos` e `preco-teto-acoes-fiis` em `src/data/calculators.ts`.
- **GATE FINAL:** `vitest` completo + `astro build` + preview local + aprovação explícita do Yury → commit explícito → `git push origin main` → `codegraph index`.
