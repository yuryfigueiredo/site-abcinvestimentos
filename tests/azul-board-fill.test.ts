import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

// --azul fazia dois papéis: tinta de link (precisa clarear no escuro) e chapa de
// botão com porcelana por cima (precisa escurecer). No tema escuro ele vira
// #2e9bd6, bom como texto, e afunda o texto claro para 2.9–3.1:1. A chapa passa a
// ter token próprio, com o pixel do tema claro nos dois temas.
// block() junta TODOS os blocos do seletor: ler só o primeiro escondia as
// redeclarações de :hover e de @media, que é onde o bug voltou a morar.

const css = readFileSync('src/styles/global.css', 'utf8');
const header = readFileSync('src/components/Header.astro', 'utf8');
const hero = readFileSync('src/components/HeroIA.astro', 'utf8');
const headerStyle = header.slice(header.indexOf('<style>'));
const heroStyle = hero.slice(hero.indexOf('<style>'));

function block(src: string, selector: string) {
  const re = new RegExp(`(?:^|\\n)\\s*${selector}\\s*\\{([^}]*)\\}`, 'g');
  return [...src.matchAll(re)]
    .map((m) => m[1])
    .join('\n');
}

const rootBlock = block(css, ':root');
const darkBlock = block(css, ':root\\[data-theme="dark"\\],\\s*html\\[data-theme="dark"\\]');
const lightBlock = block(css, ':root\\[data-theme="light"\\],\\s*html\\[data-theme="light"\\]');

describe('chapa azul tem token próprio', () => {
  it('o padrão e o claro pedem o mesmo azul de sempre', () => {
    expect(rootBlock).toMatch(/--azul-board:\s*var\(--azul\)/);
    expect(lightBlock).toMatch(/--azul-board:\s*var\(--azul\)/);
  });

  it('o escuro fixa a chapa no pixel do claro e mantém o azul de texto claro', () => {
    expect(darkBlock).toMatch(/--azul-board:\s*#0a6690/);
    expect(darkBlock).toMatch(/--azul:\s*#2e9bd6/);
  });

  it('a chapa de hover é fixa do mesmo jeito que a chapa de repouso', () => {
    expect(rootBlock).toMatch(/--azul-board-noite:\s*var\(--azul-noite\)/);
    expect(lightBlock).toMatch(/--azul-board-noite:\s*var\(--azul-noite\)/);
    expect(darkBlock).toMatch(/--azul-board-noite:\s*#084e6f/);
  });
});

describe('emblemas e CTA pintam com a chapa, não com o azul de texto', () => {
  // Lista derivada do arquivo: um selo novo que pintar com o azul que inverte cai
  // aqui sem que ninguém precise lembrar de acrescentá-lo ao teste.
  it('nenhuma regra do cabeçalho usa o azul que inverte como chapa', () => {
    const culpadas = [
      ...headerStyle.matchAll(/([^\n{};]+)\{([^{}]*)\}/g),
    ]
      .filter((m) => /background(?:-color)?\s*:[^;]*var\(\s*--azul(?:-noite)?\s*\)/.test(m[2]))
      .map((m) => m[1].trim());
    expect(culpadas, 'chapa do cabeçalho inverte com o tema:\n' + culpadas.join('\n')).toEqual([]);
  });

  for (const sel of ['\\.brand-mark', '\\.nav-badge-new', '\\.mobile-badge-new', '\\.mega-badge-new']) {
    it(`${sel} usa a chapa sob tinta clara`, () => {
      const b = block(headerStyle, sel);
      expect(b, sel).toContain('background: var(--azul-board)');
      expect(b, sel).not.toMatch(/background:\s*var\(\s*--azul\s*\)/);
    });
  }

  it('o botão da consulta IA fixa chapa e tinta juntos, no repouso e no hover', () => {
    const b = block(heroStyle, '\\.search-submit-btn');
    expect(b).toContain('background: var(--azul-board)');
    expect(b).toContain('color: var(--hero-cta-ink)');
    expect(block(heroStyle, '\\.search-submit-btn:hover')).toContain('background: var(--azul-board-noite)');
  });

  it('o utilitário de fundo azul dos banners usa a chapa', () => {
    expect(block(css, '\\.abc-bg-abc-blue')).toMatch(/background-color:\s*var\(--azul-board\)/);
  });
});

// As faixas abc-bg-abc-blue (calculadoras, quanto-rende ×2) botavam título com a
// tinta do tema: h1..h4 têm regra própria, então o branco do utilitário não
// herdava e sobrava tinta quase preta sobre o azul — 2.76:1 no claro.
describe('título de faixa azul tem tinta própria', () => {
  it('a tinta da chapa é fixa nos dois temas', () => {
    const tokens = readFileSync('src/styles/tokens.css', 'utf8');
    expect(tokens).toMatch(/--azul-board-ink:\s*#fbf7ef/i);
  });

  it('a faixa pinta a própria tinta e obriga os quatro títulos a seguirem', () => {
    expect(block(css, '\\.abc-bg-abc-blue')).toContain('color: var(--azul-board-ink)');
    const heads = [...css.matchAll(/\.abc-bg-abc-blue (h[1-4])\b/g)].map((m) => m[1]);
    expect([...new Set(heads)].sort()).toEqual(['h1', 'h2', 'h3', 'h4']);
    const painted = css.match(/\.abc-bg-abc-blue h[1-4][^{]*\{[^}]*\}/g) || [];
    for (const h of painted) expect(h).toContain('color: var(--azul-board-ink)');
  });
});
