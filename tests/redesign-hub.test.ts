import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

// Portão do Lote B (Task 11): a faixa da edição de hoje é o molde do mockup
// diario-hub.png — tarja paper-trama com filete régua, badge com fundo+texto
// (cor nunca sozinha) e arquivo em tipografia editorial.

const hub = readFileSync('src/pages/diario-do-investidor/index.astro', 'utf8');
const archive = readFileSync('src/components/diario/ArchiveList.astro', 'utf8');

describe('hub do Diário em layout de caderno (Lote B)', () => {
  it('a faixa da edição de hoje usa tarja paper-trama com filete régua', () => {
    const card = hub.match(/\.edition-card \{[^}]*\}/)?.[0] ?? '';
    expect(card).toContain('background: var(--paper-trama)');
    expect(card).toContain('border: 1px solid var(--regua)');
  });

  it('o badge material/morno tem fundo e borda próprios, além do texto', () => {
    const badge = hub.match(/\.edition-card__status \{[^}]*\}/)?.[0] ?? '';
    expect(badge).toContain('background: var(--paper)');
    expect(badge).toContain('border: 1px solid var(--regua)');
  });

  it('a data da faixa é o eyebrow azul do mockup', () => {
    expect(hub).toContain('.edition-card__meta time');
    expect(hub).toMatch(/\.edition-card__meta time \{[^}]*var\(--azul\)/);
  });

  it('o arquivo lista títulos em display serif sobre ruletes régua', () => {
    expect(archive).toMatch(/\.archive-list li strong \{[^}]*var\(--font-display\)/);
    expect(archive).toContain('border-block-end: 1px solid var(--border-card)');
  });
});
