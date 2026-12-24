import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

// Portão do Lote D (Task 15): guia A–Z e institucionais sem resquício de vidro/azul-legado —
// o que restava de hex inline e raio solto vira token; NextStepCard alinha ao padrão da edição.

const guia = readFileSync('src/pages/guia/[slug].astro', 'utf8');
const guiaIndex = readFileSync('src/pages/guia/index.astro', 'utf8');
const sobre = readFileSync('src/pages/sobre.astro', 'utf8');
const next = readFileSync('src/components/NextStepCard.astro', 'utf8');
const legal = [
  ['termos', 'src/pages/termos.astro'],
  ['privacidade', 'src/pages/privacidade.astro'],
  ['aviso-legal', 'src/pages/aviso-legal.astro'],
  ['metodologia', 'src/pages/diario-do-investidor/metodologia.astro'],
].map(([name, path]) => [name, readFileSync(path, 'utf8')] as const);

describe('guia e institucionais em papel (Lote D)', () => {
  it('a página do guia não guarda sombra sky-blue nem raio solto', () => {
    expect(guia).not.toMatch(/rgba\(2, 132, 199|rgba\(56, 189, 248/);
    expect(guia).not.toMatch(/border-radius: 0\.[89]/);
    expect(guia).toContain('border-radius: var(--radius-md)');
  });

  it('o índice do guia usa raio token', () => {
    expect(guiaIndex).not.toMatch(/border-radius: 0\.6rem/);
  });

  it('sobre não esconde hex de fallback slate', () => {
    expect(sobre).not.toMatch(/#[0-9a-fA-F]{6}/);
    expect(sobre).not.toContain('border-radius: 12px');
  });

  it('NextStepCard troca vidro por papel e borda azul token', () => {
    expect(next).not.toContain('var(--glass-elevated)');
    expect(next).not.toMatch(/rgba\(2, 132, 199/);
    expect(next).toMatch(/\.next-card-sheet \{[^}]*var\(--paper-trama\)/);
    expect(next).toMatch(/\.next-card-sheet \{[^}]*var\(--azul\)/);
    expect(next).toMatch(/\.next-card \{[^}]*border-radius: var\(--radius-md\)/);
  });

  it('as páginas legais ficam livres de hex', () => {
    for (const [name, src] of legal) {
      expect(src, name).not.toMatch(/#[0-9a-fA-F]{6}/);
    }
  });
});
