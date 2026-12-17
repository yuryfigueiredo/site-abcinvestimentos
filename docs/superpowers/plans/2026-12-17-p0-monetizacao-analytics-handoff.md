# Plano de Execução P0 — Analytics, Telemetria IA, Lista VIP e Monetização Contextual

> **Documento de handoff otimizado para execução econômica (Qwen 3.8 Flash / Qoder).**
> Siga as tarefas na ordem exata. Leia apenas os arquivos listados em cada tarefa — não varra o repositório inteiro.

## Contexto do Produto
Leia primeiro `.agents/product-marketing.md` (já resumido e pronto).

## Regras Inegociáveis de Execução
1. **Sincronia:** Antes de começar, rode `git status -sb` (e `git pull --ff-only origin main` se estiver online).
2. **Navegação econômica:** Se precisar localizar símbolos, use `codegraph explore "<simbolo>"` em vez de ler arquivos grandes.
3. **Proibido editar:** `src/data/diario/curadoria/*`, `api/cron/indicadores.ts`, `api/lead.ts` ou `scripts/build-planilha-abc.mjs`.
4. **Proibido enviar PII para analytics:** Nunca envie nome, e-mail, telefone ou o texto livre da pergunta do usuário para `gtag()` ou `va()`. Envie apenas categorias/contadores seguros.
5. **Proibido commitar ou dar `git push`:** Ao terminar, rode os testes e o build, mostre `git status -sb` e `git diff --stat`, e aguarde aprovação do Yury.
6. **Shell Windows PowerShell:** Use `npx.cmd` e `npm.cmd` (não `npm` nem `npx`), e `;` em vez de `&&`.

---

## Tarefa 1 — Helper de Analytics + Delegação Global + Testes

**Arquivos a criar/ler/editar:**
- Criar: `src/lib/analytics.ts`
- Criar: `tests/analytics.test.ts`
- Ler apenas linhas 245–381 e editar: `src/layouts/BaseLayout.astro`

### 1.1 Criar `src/lib/analytics.ts`
Implemente:

```ts
export type AnalyticsEventName =
  | 'cta_planilha_clicked'
  | 'checkout_kiwify_clicked'
  | 'affiliate_book_clicked'
  | 'ai_question_submitted'
  | 'lead_modal_shown'
  | 'lead_submitted'
  | 'calculator_used';

export type AnalyticsProps = Record<string, string | number | boolean>;

export function isAnalyticsExcluded(): boolean {
  if (typeof window === 'undefined') return true;
  const win = window as unknown as Record<string, unknown>;
  if (win.__ABC_ANALYTICS_EXCLUDED__ === true) return true;
  try {
    if (
      window.localStorage?.getItem('abc_ignore_analytics') === 'true' ||
      window.localStorage?.getItem('va-disable') === 'true'
    ) {
      return true;
    }
    if (
      document.cookie.includes('abc_ignore_analytics=true') ||
      document.cookie.includes('va-disable=true')
    ) {
      return true;
    }
  } catch {
    // ignore storage errors
  }
  return false;
}

export function trackEvent(eventName: AnalyticsEventName, props: AnalyticsProps = {}): void {
  if (isAnalyticsExcluded()) return;
  const win = window as unknown as {
    gtag?: (cmd: string, event: string, params?: AnalyticsProps) => void;
    va?: (cmd: string, payload?: { name: string; data?: AnalyticsProps }) => void;
  };
  if (typeof win.gtag === 'function') {
    try {
      win.gtag('event', eventName, props);
    } catch {}
  }
  if (typeof win.va === 'function') {
    try {
      win.va('event', { name: eventName, data: props });
    } catch {}
  }
}
```

### 1.2 Delegação Global de Cliques em `src/layouts/BaseLayout.astro`
No `<script>` bundled existente de `src/layouts/BaseLayout.astro` (próximo à linha 247):
1. Importe `import { trackEvent } from '../lib/analytics';` no topo do `<script>`.
2. Adicione um único `document.addEventListener('click', (event) => { ... })` que busca `const anchor = (event.target as Element | null)?.closest('a');` e, se existir `href`:
   - Se `href.includes('pay.kiwify.com.br')`:
     `trackEvent('checkout_kiwify_clicked', { location: window.location.pathname, product_id: 'planilha-abc', price: 29.9 });`
   - Senão, se `href.startsWith('/planilha-abc')`:
     `trackEvent('cta_planilha_clicked', { location: window.location.pathname });`
   - Senão, se `href.includes('amazon.com.br')`:
     `const label = (anchor.textContent || '').trim().slice(0, 60) || 'livro';`
     `trackEvent('affiliate_book_clicked', { location: window.location.pathname, label });`

### 1.3 Criar `tests/analytics.test.ts`
Cubra com Vitest (mockando `globalThis.window` e `globalThis.document` e limpando no `afterEach`):
1. Dispara `gtag('event', ...)` e `va('event', { name, data })` quando não está excluído.
2. Não dispara nada quando `window.__ABC_ANALYTICS_EXCLUDED__ === true` ou `localStorage` tem `abc_ignore_analytics = 'true'` ou `document.cookie` contém `va-disable=true`.
3. Não lança erro quando `gtag` ou `va` não estão definidos.

**Verificação da Tarefa 1:**
```powershell
npx.cmd vitest run tests/analytics.test.ts
```

---

## Tarefa 2 — Telemetria da IA Local e Remota (`src/components/HeroIA.astro`)

**Arquivo a ler/editar:**
- Ler apenas linhas 340–355, 620–635, 755–790 e 890–930 de `src/components/HeroIA.astro`.

**Edições exatas:**
1. Logo após `import { processConsultantQuery } from '../lib/ai-assistant';` (~linha 343), adicione:
   `import { trackEvent } from '../lib/analytics';`
2. Dentro de `openLeadModal(...)` (~linha 622, quando `if (leadOverlay)` abre o modal):
   `trackEvent('lead_modal_shown', { trigger: 'hero_ia_followup' });`
3. Dentro de `executeQuestion(...)` logo após receber `data` de `processConsultantQuery(...)` (~linha 765):
   ```ts
   trackEvent('ai_question_submitted', {
     engine: data.source === 'abc-expert-engine' ? 'local' : 'remote',
     source: isFollowUp ? 'followup' : 'initial',
     provider: data.source,
   });
   ```
   *(Atenção: não envie a string `q`!)*
4. Dentro do listener de `leadForm` (`submit`, ~linha 913):
   `trackEvent('lead_submitted', { source: 'hero_ia' });`

---

## Tarefa 3 — Componente `LeadCaptureBox.astro` + Correção da "Lista VIP" em `/planilha-abc`

**Arquivos a criar/ler/editar:**
- Criar: `src/components/LeadCaptureBox.astro`
- Ler linhas 15–30 e 265–285 e editar: `src/pages/planilha-abc.astro`

### 3.1 Criar `src/components/LeadCaptureBox.astro`
Props esperadas:
```ts
interface Props {
  source: string;
  badge?: string;
  title: string;
  description: string;
  buttonLabel?: string;
  placeholder?: string;
  contextNote?: string;
}
```
Comportamento obrigatório:
1. Renderiza um card compacto com estilo próprio `<style>` usando as variáveis do tema do site (`var(--bg-card)`, `var(--border-card)`, `var(--text-primary)`, `var(--text-secondary)`, `var(--brand-blue)`), com fallbacks claros caso alguma variável não exista na página.
2. Formulário **de 1 único campo visível** (`name="contact"`, `type="text"`, `minlength="5"`, `required`, `placeholder` padrão `'Seu WhatsApp com DDD ou e-mail'`) + atributo `data-lead-form` e `data-lead-source={source}` e `data-lead-context={contextNote || title}`.
3. Nota discreta de privacidade: `"Sem spam. Seus dados seguem nossa Política de Privacidade."` com link para `/privacidade`.
4. No `<script>` do componente (inicializado uma única vez por formulário, protegido com `form.dataset.bound === 'true'` para funcionar mesmo se o componente aparecer mais de uma vez):
   - Valida `contact.length >= 5`.
   - Desabilita o botão durante o envio (`'Enviando...'`).
   - Faz `POST /api/lead` com JSON:
     ```json
     {
       "name": "Visitante",
       "contact": "<valor digitado>",
       "question": "[<source>] <contextNote>"
     }
     ```
     *(Compatibilidade garantida com `api/lead.ts` sem alterar o backend: `name` e `contact` são obrigatórios lá, e `question` registra a origem exata no Turso e no Google Sheets!)*
   - Se `response.ok`: mostra mensagem de sucesso verde (`'✓ Cadastro confirmado! Avisaremos por aqui.'`), limpa o input e chama `trackEvent('lead_submitted', { source })`.
   - Se falhar: mostra mensagem de erro amigável e reabilita o botão.

### 3.2 Corrigir "Lista VIP" em `src/pages/planilha-abc.astro`
1. Importe `LeadCaptureBox` no frontmatter de `src/pages/planilha-abc.astro`.
2. Na seção `<!-- Próximo Produto (Lista de Espera / Em Breve) -->` (linhas 265–281), substitua o bloco inteiro que abre `parcerias-dialog` por:
   ```astro
   <div style="margin-top: 3rem;">
     <LeadCaptureBox
       source="lista_vip_pro2"
       badge="Em Desenvolvimento • Produto #2 da Linha PRO"
       title={secondaryProduct.name}
       description={`${secondaryProduct.subtitle} Deixe seu WhatsApp ou e-mail para ser avisado no lançamento com condição especial.`}
       buttonLabel="Entrar na Lista VIP →"
       contextNote="Lista VIP Planilha PRO #2 (Dividendos, FIIs e DARF IR)"
     />
   </div>
   ```

---

## Tarefa 4 — Monetização & Captura Contextual em `/quanto-rende/*` e `/diario-do-investidor/`

**Arquivos a ler/editar:**
- Ler linhas 1–12 e 290–320 e editar: `src/pages/quanto-rende/[produto]/[valor].astro`
- Ler linhas 1–15 e 108–125 e editar: `src/pages/diario-do-investidor/index.astro`

### 4.1 `src/pages/quanto-rende/[produto]/[valor].astro`
1. Importe `LeadCaptureBox` e `SITE_CONFIG` no frontmatter.
2. Logo **antes** de `<!-- CTA -->` (linha 294), adicione um bloco contextual com 2 cards responsivos (usando estilos compatíveis com a página, sem quebrar tema claro/escuro):
   - **Card 1 — Planilha Oficial ABC:**
     - Badge: `Organize seus aportes`
     - Título: `Quer acompanhar ${amount.displayText} até o 1º Milhão?`
     - Texto: `Planilha ABC 50/30/20 + Reserva de Emergência + Projeção de 30 anos em Excel e Google Sheets (zero macros).`
     - Botão primário `<a href="/planilha-abc">Conhecer Planilha por R$ {SITE_CONFIG.product.priceLaunch.toFixed(2).replace('.', ',')} →</a>`
   - **Card 2 — Captura leve de Lead:**
     ```astro
     <LeadCaptureBox
       source={`quanto_rende_${product.slug}`}
       badge="Alerta Gratuito + Checklist"
       title="Receba aviso quando a Selic mudar"
       description="Envie seu e-mail ou WhatsApp para receber o resumo de impacto na Renda Fixa e o checklist de segurança (FGC)."
       buttonLabel="Quero receber grátis →"
       contextNote={`Quanto rende ${amount.displayText} em ${product.name}`}
     />
     ```

### 4.2 `src/pages/diario-do-investidor/index.astro`
1. Importe `LeadCaptureBox` e `SITE_CONFIG` no frontmatter.
2. Dentro de `<aside class="diario-aside">`, logo após `<div class="diario-aside__rule">...</div>` (linha 117):
   - Adicione `<LeadCaptureBox source="diario_investidor" badge="Resumo do Mercado" title="Receba o Diário quando houver novidade" description="Avisamos apenas em edições materiais (sem spam e sem ruído de dias mornos)." buttonLabel="Assinar grátis →" contextNote="Assinatura Diário do Investidor" />`
   - Adicione um card enxuto levando para `/planilha-abc` (`Planilha ABC 50/30/20 — R$ {SITE_CONFIG.product.priceLaunch.toFixed(2).replace('.', ',')}` + botão `Conhecer a Planilha →`).

---

## Checklist Final de Conferência (Execute e reporte os resultados exatos)
1. Rode os testes direcionados:
   ```powershell
   npx.cmd vitest run tests/analytics.test.ts tests/api-lead.test.ts tests/planilha.test.ts tests/seo-schema.test.ts
   ```
2. Rode o build completo do Astro para garantir zero erros de TypeScript/HTML/SEO:
   ```powershell
   npm.cmd run build
   ```
3. Rode o inspetor de estado Git:
   ```powershell
   git status -sb; git diff --stat
   ```
4. **Entregue ao Yury:**
   - Lista exata de arquivos criados/editados.
   - Resultado exato dos testes e do `npm.cmd run build`.
   - Confirmação de que **não houve commit nem push**.
