import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

// Portão do Lote C (Task 13): as calculadoras vestem o editorial sem tocar em
// lógica, IDs de form, analytics ou JSON-LD — inputs raio 4px com anel --azul 2px,
// painéis de resultado paper-trama com número tabular gigante, zero resquício sky-blue.

const css = readFileSync('src/styles/global.css', 'utf8');
const index = readFileSync('src/pages/calculadoras/index.astro', 'utf8');
const routes = [
  'alugar-vs-financiar',
  'divida-cartao',
  'dividendos',
  'juros-compostos',
  'preco-teto-acoes-fiis',
  'renda-fixa',
  'reserva-emergencia',
].map((slug) => [slug, readFileSync(`src/pages/calculadoras/${slug}.astro`, 'utf8')] as const);

describe('calculadoras com formulários editoriais (Lote C)', () => {
  it('inputs usam raio editorial e anel de foco --azul de 2px', () => {
    const input = css.match(/\.abc-input,\s*\.abc-select \{[^}]*\}/)?.[0] ?? '';
    expect(input).toContain('border-radius: var(--radius-sm)');
    const focus = css.match(/\.abc-input:focus,\s*\.abc-select:focus \{[^}]*\}/)?.[0] ?? '';
    expect(focus).toContain('box-shadow: 0 0 0 2px');
    expect(focus).toContain('var(--azul)');
    expect(css).not.toContain('rgba(56, 189, 248');
  });

  it('painéis e cards trocam o vidro por papel com raio token', () => {
    const panel = css.match(/\.calc-panel \{[^}]*\}/)?.[0] ?? '';
    expect(panel).toContain('border-radius: var(--radius-md)');
    expect(panel).not.toContain('backdrop-filter');
    const card = css.match(/\.abc-card \{[^}]*\}/)?.[0] ?? '';
    expect(card).toContain('border-radius: var(--radius-md)');
    expect(card).not.toContain('backdrop-filter');
  });

  it('stat-box é papel-trama com raio de 4px', () => {
    const stat = css.match(/\.stat-box \{[^}]*\}/)?.[0] ?? '';
    expect(stat).toContain('background: var(--paper-trama)');
    expect(stat).toContain('border-radius: var(--radius-sm)');
  });

  it('o slider tem trilha régua e polegar azul', () => {
    const track = css.match(/\.abc-slider \{[^}]*\}/)?.[0] ?? '';
    expect(track).toContain('background: var(--regua)');
    const thumb = css.match(/\.abc-slider::-webkit-slider-thumb \{[^}]*\}/)?.[0] ?? '';
    expect(thumb).toContain('border: 3px solid var(--azul)');
  });

  it('nenhuma rota guarda resquício sky-blue ou hex de chart', () => {
    for (const [slug, src] of routes) {
      expect(src, slug).not.toMatch(/rgba\(56, 189, 248|rgba\(2, 132, 199/);
      expect(src, slug).not.toMatch(/#3b82f6|#64748b|#10b981|#34d399|#ef4444/);
    }
  });

  it('o número do resultado é tabular gigante em todas as rotas com kpi', () => {
    for (const [slug, src] of routes) {
      const value = src.match(/\.kpi-value \{[^}]*\}/)?.[0];
      if (!value) continue;
      expect(value, slug).toContain('clamp(1.3rem, 15cqw, 1.75rem)');
      expect(value, slug).toContain('font-variant-numeric: tabular-nums');
    }
  });

  it('o índice vira grade de cards editoriais', () => {
    expect(index).toContain('calc-card');
    expect(index).toMatch(/\.calc-card \{[^}]*var\(--paper-trama\)/);
    expect(index).toMatch(/\.calc-card__title \{[^}]*var\(--font-display\)/);
  });

  it('a trilha do workspace não pode estourar o viewport (minmax 0)', () => {
    for (const [slug, src] of routes) {
      const ws = src.match(/\.calc-workspace \{[^}]*\}/)?.[0] ?? '';
      expect(ws, slug).toContain('grid-template-columns: 380px minmax(0, 1fr)');
    }
  });

  it('kpi e rates-mini dobram em vez de impor três colunas fixas', () => {
    for (const [slug, src] of routes) {
      const kpi = src.match(/\.kpi-grid \{[^}]*\}/)?.[0];
      if (kpi) expect(kpi, `${slug} .kpi-grid`).toContain('auto-fit');
      const mini = src.match(/\.rates-mini-grid \{[^}]*\}/)?.[0];
      if (mini) expect(mini, `${slug} .rates-mini-grid`).toContain('auto-fit');
    }
  });
});
