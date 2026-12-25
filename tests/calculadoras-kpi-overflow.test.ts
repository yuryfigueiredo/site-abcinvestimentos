import { readFileSync, readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

// Os cartões de resultado das calculadoras ficam em grid de tracks fixas.
// Um número longo ("R$ 498.825,66") empurrava o track e era cortado no desktop.

const dir = 'src/pages/calculadoras';
const kpiPages = readdirSync(dir)
  .filter((file) => file.endsWith('.astro'))
  .filter((file) => readFileSync(`${dir}/${file}`, 'utf8').includes('.kpi-grid'))
  .sort();

function ruleBlock(src: string, selector: string) {
  const match = src.match(new RegExp(`\\n\\s*\\.${selector}\\s*\\{([^}]*)\\}`));
  return match ? match[1] : '';
}

function clampMax(rule: string) {
  const match = rule.match(/font-size:\s*clamp\([^,]+,[^,]+,\s*([\d.]+)rem\s*\)/);
  return match ? Number(match[1]) : Number.POSITIVE_INFINITY;
}

describe('cartões KPI das calculadoras sem cortar número', () => {
  it('localiza as páginas que têm grade de KPI', () => {
    expect(kpiPages.length).toBeGreaterThanOrEqual(6);
  });

  it.each(kpiPages)('%s: o box pode encolher até o track', (file) => {
    const rule = ruleBlock(readFileSync(`${dir}/${file}`, 'utf8'), 'kpi-box');
    expect(rule).toContain('min-width: 0');
  });

  it.each(kpiPages)('%s: o valor quebra em vez de sangrar do cartão', (file) => {
    const rule = ruleBlock(readFileSync(`${dir}/${file}`, 'utf8'), 'kpi-value');
    expect(rule).toContain('overflow-wrap: anywhere');
  });

  it.each(kpiPages)('%s: o número cabe numa linha do track de ~230px', (file) => {
    const rule = ruleBlock(readFileSync(`${dir}/${file}`, 'utf8'), 'kpi-value');
    expect(clampMax(rule)).toBeLessThanOrEqual(1.75);
  });
});

// A faixa de veredicto imprime o resultado composto inteiro numa frase.
// Com input no máximo o token passa de 2000px e empurrava a página.

const bannerPages = readdirSync(dir)
  .filter((file) => file.endsWith('.astro'))
  .filter((file) => readFileSync(`${dir}/${file}`, 'utf8').includes('.winner-banner p'))
  .sort();

describe('faixa de veredicto das calculadoras', () => {
  it('existem páginas com winner-banner para guardar', () => {
    expect(bannerPages.length).toBeGreaterThanOrEqual(2);
  });

  it.each(bannerPages)('%s: o texto quebra um número gigante em vez de vazar', (file) => {
    const rule = ruleBlock(readFileSync(`${dir}/${file}`, 'utf8'), 'winner-banner p');
    expect(rule).toContain('overflow-wrap: anywhere');
  });

  // .bar-meta é flex com label + valor BRL; o espaço entre "R$" e o número é
  // U+00A0 (Intl pt-BR), então o token inteiro vira uma palavra e empurra a página.
  it('a barra de comparação de renda-fixa quebra número longo em 375px', () => {
    const src = readFileSync(`${dir}/renda-fixa.astro`, 'utf8');
    const rule = src.match(/:global\(\.bar-meta\)\s*\{([^}]*)\}/)?.[1] ?? '';
    expect(rule).not.toBe('');
    expect(rule).toContain('overflow-wrap: anywhere');
  });
});
