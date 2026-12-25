import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

// Contra-ataques da revisão final do branch (33a52d3): os três achados de
// contraste que os portões por lote não cobriam — tema escuro sem os tokens
// canônicos remapeados, CTA fantasma do índice sumindo no hover e a badge do
// modal de lead em azul-ceu sobre papel.

const css = readFileSync('src/styles/global.css', 'utf8');
const idx = readFileSync('src/pages/calculadoras/index.astro', 'utf8');
const hero = readFileSync('src/components/HeroIA.astro', 'utf8');

describe('correções da revisão final', () => {
  it('o bloco dark remapeia os tokens editoriais canônicos', () => {
    const dark = css.match(/html\[data-theme="dark"\] \{[\s\S]*?\n\}/)?.[0] ?? '';
    for (const token of [
      '--paper:', '--paper-trama:', '--ink:', '--ink-60:', '--regua:',
      '--azul:', '--azul-noite:', '--alta:', '--baixa:', '--dourado:',
    ]) {
      expect(dark, token).toContain(token);
    }
  });

  it('o CTA fantasma do índice não troca texto branco por fundo creme no hover', () => {
    expect(idx).not.toMatch(/abc-text-white[^"]*hover:abc-bg-gray-100/);
    expect(idx).toContain('cta-ghost');
    expect(idx).toMatch(/\.cta-ghost:hover \{[^}]*color-mix/);
  });

  it('a badge do modal de lead ganha pele escura sobre o card de papel', () => {
    expect(hero, 'override light da badge').toMatch(/data-theme="light"\] \.lead-sparkle-badge/);
    const block = hero.match(/:root\[data-theme="light"\] \.lead-sparkle-badge,[\s\S]{0,80}?\.lead-sparkle-badge \{([^}]*)\}/)?.[1] ?? '';
    expect(block).toContain('var(--azul-noite)');
    expect(block).toContain('var(--paper-trama)');
  });
});
