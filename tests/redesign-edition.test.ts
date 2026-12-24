import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

// Portão do Lote B (Task 12): a página de edição vira coluna de leitura estilo jornal —
// kicker/data azul, faixa de indicadores acima do corpo, coluna 68ch com corpo 17px/1.65,
// IndicatorGrid em cards paper-trama com seta + sinal (cor nunca sozinha) na variação.

const edition = readFileSync('src/pages/diario-do-investidor/[date].astro', 'utf8');
const grid = readFileSync('src/components/diario/IndicatorGrid.astro', 'utf8');

describe('página de edição estilo jornal (Lote B)', () => {
  it('a data do kicker é azul do mockup', () => {
    expect(edition).toContain('.diario-article__meta time');
    expect(edition).toMatch(/\.diario-article__meta time \{[^}]*var\(--azul\)/);
  });

  it('os indicadores viram faixa full-width acima do corpo, não sidebar', () => {
    expect(edition).toContain('diario-article__strip');
    expect(edition).not.toContain('diario-article__aside');
    const stripAt = edition.indexOf('diario-article__strip');
    const bodyAt = edition.indexOf('<div class="diario-article__grid">');
    expect(stripAt).toBeGreaterThan(-1);
    expect(bodyAt).toBeGreaterThan(stripAt);
  });

  it('o corpo é coluna de leitura 68ch com fonte 17px e entrelinha 1.65', () => {
    expect(edition).toMatch(/\.diario-article__body \{[^}]*max-inline-size: 68ch/);
    expect(edition).toMatch(/\.diario-article__body :global\(p\) \{[^}]*font-size: 1\.0625rem[^}]*line-height: 1\.65/);
  });

  it('IndicatorGrid veste cards paper-trama com raio editorial', () => {
    const row = grid.match(/\.indicator-row \{[^}]*\}/)?.[0] ?? '';
    expect(row).toContain('background: var(--paper-trama)');
    expect(row).toContain('border: 1px solid var(--regua)');
    expect(row).toContain('border-radius: var(--radius-sm)');
    expect(grid).not.toContain('border-radius: 1rem');
  });

  it('a variação do dólar traz seta + sinal, cor nunca sozinha', () => {
    expect(grid).toContain('is-alta');
    expect(grid).toContain('is-baixa');
    expect(grid).toMatch(/is-alta \{[^}]*var\(--alta\)/);
    expect(grid).toMatch(/is-baixa \{[^}]*var\(--baixa\)/);
    const start = grid.indexOf('<div class="indicator-panel__variation">');
    const variation = grid.slice(start, grid.indexOf('</div>', start));
    expect(start).toBeGreaterThan(-1);
    expect(variation).toContain('▲');
    expect(variation).toContain('▼');
    expect(variation).toContain('is-alta');
  });
});
