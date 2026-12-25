import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

// A home é uma chamada da edição mais recente: nada de indicador ao vivo,
// fallback de "dia morno" ou sugestões genéricas desconectadas do Diário.

const indexSrc = readFileSync('src/pages/index.astro', 'utf8');
const heroSrc = readFileSync('src/components/HeroIA.astro', 'utf8');

describe('home como capa de jornal (Lote B)', () => {
  it('consome a edição mais recente pelo contrato editorial da capa', () => {
    expect(indexSrc).toContain("from '../lib/diario/cover'");
    expect(indexSrc).toContain('buildEditionCover');
    expect(indexSrc).toContain("from '../lib/diario/store'");
    expect(indexSrc).toContain('latestEdition');
    expect(indexSrc).not.toContain("from '../lib/indicators'");
  });

  it('mantém a data e a manchete da edição como abertura da home', () => {
    expect(indexSrc).toContain('cover.dateLong');
    expect(indexSrc).toMatch(/href=\{`\/diario-do-investidor\/\$\{latest\.date\}\/`\}/);
    expect(indexSrc).toContain('{cover.title}');
    expect(indexSrc).toContain('{cover.summary}');
  });

  it('publica os indicadores que vieram da edição', () => {
    expect(indexSrc).toContain('cover.indicators.map');
    expect(indexSrc).toContain('ind.observedOn');
    expect(indexSrc).toContain('ind.stale');
  });

  it('coloca a IA animada logo após a capa, sem grade compacta', () => {
    expect(indexSrc.indexOf('</section>')).toBeLessThan(indexSrc.indexOf('<HeroIA'));
    expect(indexSrc).toContain('indicators={cover.indicators}');
    expect(indexSrc).not.toContain('capa-corpo');
  });

  it('não inventa uma capa alternativa para edição morna', () => {
    expect(indexSrc).not.toContain('dia de mercado quieto');
    expect(indexSrc).not.toContain('capaMaterial');
  });

  it('a manchete é o único h1 da home', () => {
    for (const h1 of indexSrc.match(/<h1[^>]*>/g) || []) {
      expect(h1).toContain('capa-manchete');
    }
    expect((indexSrc.match(/<h1/g) || []).length).toBeGreaterThan(0);
    expect(heroSrc).not.toContain('<h1');
  });

  it('a IA recebe data e sugestões da edição exibida na capa', () => {
    expect(indexSrc).toContain('<HeroIA');
    expect(indexSrc).toContain('editionDate={latest.date}');
    expect(indexSrc).toContain('suggestions={cover.suggestions}');
    expect(heroSrc).toContain('Pergunte à nossa IA sobre o dia de hoje');
    expect(heroSrc).toContain('suggestions.map');
    expect(heroSrc).not.toContain('Treinada para o investidor');
  });

  it('preserva a animação de constelação e o movimento reduzido', () => {
    expect(heroSrc).toContain('hero-constellation-canvas');
    expect(heroSrc).toContain('ambient-tags-layer');
    expect(heroSrc).toContain('initConstellation');
    expect(heroSrc).toContain('requestAnimationFrame');
    expect(heroSrc).toContain("matchMedia('(prefers-reduced-motion: reduce)')");
  });

  it('mantém a cápsula de busca e os indicadores da edição no hero', () => {
    expect(heroSrc).toContain('class="search-capsule"');
    expect(heroSrc).toContain('ambientIndicators.map');
    expect(heroSrc).toContain('3 consultas gratuitas');
  });

  it('preserva as três consultas gratuitas e o gate de lead', () => {
    expect(heroSrc).toContain('FREE_DAILY_QUESTIONS = 3');
    expect(heroSrc).toContain("localStorage.getItem('abc_ia_question_count')");
    expect(heroSrc).toContain("sessionStorage.getItem('abc_lead_captured')");
    expect(heroSrc).toContain('getQuestionCount() >= FREE_DAILY_QUESTIONS && !isLeadCaptured()');
    expect(heroSrc).toContain('openLeadModal(q)');
  });
});
