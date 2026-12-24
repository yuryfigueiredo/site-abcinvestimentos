import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

// Portão do Lote B (Task 10): a home abre como capa de jornal — dateline, manchete
// da edição do dia com permalink, fileira de indicadores e card de "dia quieto"
// como fallback. HeroIA perde o h1 (hierarquia) e os overlays de tinta escura.

const indexSrc = readFileSync('src/pages/index.astro', 'utf8');
const heroSrc = readFileSync('src/components/HeroIA.astro', 'utf8');

describe('home como capa de jornal (Lote B)', () => {
  it('consome a edição mais recente e os indicadores via libs canônicas', () => {
    expect(indexSrc).toContain("from '../lib/diario/store'");
    expect(indexSrc).toContain('latestEdition');
    expect(indexSrc).toContain("from '../lib/indicators'");
    expect(indexSrc).toContain('getIndicators');
  });

  it('dateline em pt-BR por extenso aparece na capa', () => {
    expect(indexSrc).toContain("toLocaleDateString('pt-BR'");
    expect(indexSrc).toContain("weekday: 'long'");
  });

  it('manchete material vira link para o permalink da edição', () => {
    expect(indexSrc).toMatch(/href=\{`\/diario-do-investidor\/\$\{latest\.date\}\/`\}/);
  });

  it('sem edição material, a capa declara o dia quieto em vez de silenciar', () => {
    expect(indexSrc).toContain('dia de mercado quieto');
  });

  it('a manchete é o único h1 da home', () => {
    for (const h1 of indexSrc.match(/<h1[^>]*>/g) || []) {
      expect(h1).toContain('capa-manchete');
    }
    expect((indexSrc.match(/<h1/g) || []).length).toBeGreaterThan(0);
    expect(heroSrc).not.toContain('<h1');
  });

  it('HeroIA veste os tokens editoriais nas regras claras', () => {
    expect(heroSrc).toContain('var(--azul)');
    expect(heroSrc).not.toMatch(/background: #e0f2fe/);
    expect(heroSrc).not.toMatch(/background: #f8fafc/);
    expect(heroSrc).not.toMatch(/background: #ffffff/);
  });
});
