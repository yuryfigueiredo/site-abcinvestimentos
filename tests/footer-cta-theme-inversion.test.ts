import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

// O mesmo mal do ticker, em dois lugares: a faixa do rodapé se pintava com
// var(--ink) e carregava cinzas fixos por dentro — no tema escuro --ink vira
// creme e sobra texto 1.3:1 sobre creme. E o botão da busca usava var(--paper)
// como tinta, que no escuro é quase preto: 3.0:1 sobre o azul do CTA.
// Régua: superfície e tinta próprias, estáveis nos dois temas, com o mesmo
// pixel do tema claro.
// As proibições casam o token inteiro: 'var(--ink)' não pega 'var(--ink-60)',
// que é justamente o cinza que voltou a aparecer no conserto.

const footer = readFileSync('src/components/Footer.astro', 'utf8');
const footerStyle = footer.slice(footer.indexOf('<style>'));
const hero = readFileSync('src/components/HeroIA.astro', 'utf8');

function block(src: string, selector: string) {
  const re = new RegExp(`\\n\\s*${selector}\\s*\\{([^}]*)\\}`, 'g');
  return [...src.matchAll(re)]
    .map((m) => m[1])
    .join('\n');
}

describe('faixa do rodapé não herda a inversão do tema', () => {
  it('a faixa declara a própria superfície e a própria tinta', () => {
    const band = block(footerStyle, '\\.footer-colophon');
    expect(band).toContain('--colophon-board:');
    expect(band).toContain('--colophon-ink:');
    expect(band).toContain('--colophon-ink-soft:');
    expect(band).toContain('background: var(--colophon-board)');
    // A faixa é escura nos dois temas, mas só declarar o token não pinta nada:
    // sem color próprio, qualquer texto novo herda --ink e some no claro (1.0:1).
    expect(band).toContain('color: var(--colophon-ink)');
    expect(band).not.toMatch(/var\(\s*--ink(?:-60)?\s*\)/);
  });

  it('mantém em pixel a faixa escura que o tema claro já tinha', () => {
    const band = block(footerStyle, '\\.footer-colophon');
    expect(band).toMatch(/--colophon-board:\s*#1c1917/i);
    expect(band).toMatch(/--colophon-ink:\s*#f3ebdd/i);
    expect(band).toMatch(/--colophon-ink-soft:\s*#a8a29e/i);
  });

  it('os textos de apoio usam a tinta suave da faixa', () => {
    for (const sel of ['\\.footer-affiliate-disclaimer', '\\.footer-legal-box', '\\.footer-copy']) {
      expect(block(footerStyle, sel), sel).toContain('color: var(--colophon-ink-soft)');
    }
  });

  it('links em hover e o negrito legal não voltam a pintar com o par que inverte', () => {
    for (const sel of ['\\.footer-affiliate-disclaimer a:hover', '\\.footer-legal-box strong']) {
      const b = block(footerStyle, sel);
      expect(b, sel).toContain('color: var(--colophon-ink)');
      expect(b, sel).not.toMatch(/var\(\s*--paper(?:-trama)?\s*\)/);
    }
  });

  it('a chapa do logo no rodapé é a fixa, com tinta fixa por cima', () => {
    const mark = block(footerStyle, '\\.footer-mark');
    expect(mark).toContain('background: var(--azul-board)');
    expect(mark).toContain('color: var(--azul-board-ink)');
    expect(mark).not.toMatch(/var\(\s*--paper\s*\)/);
  });
});

describe('botão da consulta IA não inverte a tinta no escuro', () => {
  it('o CTA fixa a tinta creme própria em vez do par do tema', () => {
    const btn = block(hero, '\\.search-submit-btn');
    expect(btn).toContain('--hero-cta-ink:');
    expect(btn).toMatch(/--hero-cta-ink:\s*#fbf7ef/i);
    expect(btn).toContain('color: var(--hero-cta-ink)');
    expect(btn).not.toMatch(/var\(\s*--paper\s*\)/);
  });
});
