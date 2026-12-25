import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

// A seção da IA não tem fundo sólido: são dois radial-gradient que nascem em
// intensidade cheia na borda de cima (`... at 50% 0%`). Um pixel acima é o canvas
// puro, um pixel abaixo é canvas + 22% de sky — a linha que a auditoria de
// 2026-12-25 chamou de "parece que colocamos 2 páginas". O conserto é um filme
// que fecha a borda nas duas pontas, e o canvas de constelação, que é inset:0,
// precisa se apagar junto em vez de ser cortado vivo.

const hero = readFileSync('src/components/HeroIA.astro', 'utf8');

// As regras do HeroIA são indentadas, então o blockOf da régua (coluna zero) não
// alcança: procura pela âncora do seletor e devolve o corpo até a chave de fecha.
const corpoApos = (ancora: string) => {
  const i = hero.indexOf(ancora);
  if (i < 0) return '';
  const abre = hero.indexOf('{', i);
  const fecha = hero.indexOf('}', abre);
  return abre < 0 || fecha < 0 ? '' : hero.slice(abre + 1, fecha);
};

const fundoDe = (corpo: string) => {
  const m = corpo.match(/(^|\n)\s*background:\s*([\s\S]*?);\n/);
  return m ? m[2] : '';
};

describe('a emenda da seção da IA some nas duas bordas', () => {
  for (const [rotulo, corpo] of [
    ['escuro', corpoApos('.hero-section {')],
    ['claro', corpoApos(':global(html[data-theme="light"]) .hero-section,')],
  ] as const) {
    const fundo = fundoDe(corpo);

    it(`${rotulo}: o primeiro layer do fundo é um filme vertical na cor do canvas`, () => {
      expect(corpo, `bloco ${rotulo} nao encontrado`).not.toBe('');
      expect(fundo).not.toBe('');
      expect(fundo.indexOf('linear-gradient')).toBeLessThan(fundo.indexOf('radial-gradient'));
      expect(fundo).toMatch(/linear-gradient\(\s*to bottom,\s*var\(--bg-canvas\)\s+0%/);
      expect(fundo).toMatch(/var\(--bg-canvas\)\s+100%\s*\)/);
    });

    it(`${rotulo}: o filme abre no meio e não vaza para fora da borda`, () => {
      const meiode = fundo.match(/transparent\s+(\d+)%/g) ?? [];
      expect(meiode.length, 'precisa de dois stops transparentes').toBeGreaterThanOrEqual(2);
      const aberturas = meiode.map((s) => Number(s.match(/\d+/)![0])).sort((a, b) => a - b);
      // 0% apagaria o glow inteiro; 50% empurraria o fade para dentro do conteúdo.
      expect(aberturas[0]).toBeGreaterThanOrEqual(6);
      expect(aberturas[0]).toBeLessThanOrEqual(30);
      expect(aberturas[aberturas.length - 1]).toBeGreaterThanOrEqual(70);
      // Fade que engole a seção inteira também "fecha a borda": o glow tem que
      // sobreviver no meio.
      expect(aberturas[aberturas.length - 1]).toBeLessThanOrEqual(94);
    });
  }

  it('o canvas de constelação se apaga nas bordas em vez de ser cortado', () => {
    const corpo = corpoApos('.hero-canvas {');
    expect(corpo).not.toBe('');
    // Mesma dupla do Ticker: mask-image + -webkit-mask-image.
    for (const chave of ['mask-image', '-webkit-mask-image']) {
      const valor = corpo.match(new RegExp(`${chave}:\\s*([^;]+);`));
      expect(valor, `${chave} ausente`).not.toBeNull();
      expect(valor![1]).toMatch(/linear-gradient\(\s*to bottom,\s*transparent,/);
      expect(valor![1]).toMatch(/,\s*transparent\s*\)/);
      // "transparent, black 0%, black 100%, transparent" tem as duas pontas e não
      // apaga nada: a régua tem que medir onde a tinta entra, não só se existe.
      const entradas = [...valor![1].matchAll(/black\s+(\d+)%/g)].map((m) => Number(m[1]));
      expect(entradas.length, `${chave} sem stops de entrada`).toBeGreaterThanOrEqual(2);
      expect(entradas[0]).toBeGreaterThanOrEqual(4);
      expect(entradas[0]).toBeLessThanOrEqual(35);
      expect(entradas[entradas.length - 1]).toBeLessThanOrEqual(96);
    }
  });
});
