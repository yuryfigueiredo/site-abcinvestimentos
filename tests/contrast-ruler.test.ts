import { describe, expect, it } from 'vitest';
import { blockOf, declIn, mixOf, over, parse, ratio, themes, uncomment } from './support/contrast';
import type { Paint } from './support/contrast';

// A régua de chapas mede o que os outros portões afirmam sobre pixels. Cada
// caso abaixo pega um jeito de a fita métrica mentir calada — todos saíram da
// auditoria da régua (2026-12-25), não de gosto.

const mapa = (pares: Array<[string, string]>) => new Map<string, string>(pares);

describe('a régua não troca "não sei ler" por "não tem tinta"', () => {
  it('transparent é tinta zero, valor ilegível é null', () => {
    expect(parse(mapa([]), 'transparent')).toEqual({ r: 0, g: 0, b: 0, a: 0 });
    expect(parse(mapa([]), 'rebeccapurple')).toBeNull();
    expect(parse(mapa([]), 'var(--nao-existe)')).toBeNull();
    expect(over(null, '#ffffff')).toBe('');
  });

  it('lê as formas curtas e modernas que o CSS aceita', () => {
    expect(parse(mapa([]), '#0a6')).toEqual({ r: 0, g: 170, b: 102, a: 1 });
    expect(parse(mapa([]), '#00886640')).toMatchObject({ r: 0, g: 136, b: 102, a: 64 / 255 });
    expect(parse(mapa([]), '#0f08')).toMatchObject({ r: 0, g: 255, b: 0, a: 136 / 255 });
    expect(parse(mapa([]), 'rgb(50% 50% 50%)')).toMatchObject({ r: 127.5, g: 127.5, b: 127.5, a: 1 });
    expect(parse(mapa([]), 'rgb(10 15 29 / 0.84)')).toMatchObject({ r: 10, g: 15, b: 29, a: 0.84 });
    expect(parse(mapa([]), 'rgba(10, 15, 29, 0.84)')).toMatchObject({ r: 10, g: 15, b: 29, a: 0.84 });
  });

  it('corrente de var() para no fundo e devolve null, não a última vista', () => {
    const m = mapa([['--a', 'var(--b)'], ['--b', 'var(--a)'], ['--c', 'var(--a)']]);
    expect(() => parse(m, 'var(--c)')).not.toThrow();
    expect(parse(m, 'var(--c)')).toBeNull();
  });
});

describe('color-mix', () => {
  // O Chromium converte os operandos para 8 bits antes de misturar (0.5 vira
  // 128/255) e a régua faz conta em float: cada canal tem meia unidade de folga e
  // o alfa ~0,002. Nada que mova um AA — as diferenças estruturadas estão todas
  // acima dessa folga.
  const pintura = (p: Paint, e: { r: number; g: number; b: number; a: number }) => {
    expect(p).not.toBeNull();
    for (const c of ['r', 'g', 'b', 'a'] as const) {
      expect(p![c]).toBeCloseTo(e[c], c === 'a' ? 2 : 0);
    }
  };

  it('pesos ausentes somam 100% e pesos cheios se normalizam', () => {
    const m = mapa([['--p', '#000000'], ['--q', '#ffffff']]);
    // 90% + 20% = 110% -> 81,8/18,2 sobre o branco = 46,4. O erro antigo dava 90/10.
    expect(mixOf(m, 'color-mix(in srgb, var(--p) 90%, var(--q) 20%)')).toMatchObject({ a: 1, r: 255 * (20 / 110) });
    // Peso só do segundo: o primeiro herda 1 - 30% = 70% de preto -> 76,5.
    expect(mixOf(m, 'color-mix(in srgb, var(--p), var(--q) 30%)')).toMatchObject({ a: 1, r: 255 * 0.3 });
  });

  // Os quatro casos abaixo foram lidos no Chromium em 2026-12-25: a mesma
  // expressão aplicada num background e o getComputedStyle devolvendo o pixel.
  // Revisar a matemática da régua sem revisar o navegador estoura aqui.
  it('peso só do primeiro deixa o segundo herdar 1 - p', () => {
    // color(srgb 0.7 0.7 0.7)
    pintura(mixOf(mapa([['--p', '#000000'], ['--q', '#ffffff']]), 'color-mix(in srgb, var(--p) 30%, var(--q))'),
      { r: 178.5, g: 178.5, b: 178.5, a: 1 });
  });

  it('pesos que somam menos de 100% deixam tinta translúcida, não viram opacos', () => {
    // color(srgb 0.5 0.5 0.5 / 0.2). Normalizar 10+10 para "100%" era a
    // sugestão de revisão; no navegador o resto continua de vidro, e a régua que
    // fizesse essa "correção" inflaria ~1,6 ponto em toda chapa translúcida.
    pintura(mixOf(mapa([['--p', '#000000'], ['--q', '#ffffff']]), 'color-mix(in srgb, var(--p) 10%, var(--q) 10%)'),
      { r: 127.5, g: 127.5, b: 127.5, a: 0.2 });
  });

  it('transparent entra só com o alfa e preserva o canal do outro lado', () => {
    // color(srgb 0.0392157 0.4 0.564706 / 0.2) e / 0.8 — é a forma do chip do
    // diário no desktop, então um erro aqui muda o pixel que o portão mede.
    const m = mapa([['--az', '#0a6690']]);
    pintura(mixOf(m, 'color-mix(in srgb, transparent, var(--az) 20%)'), { r: 10, g: 102, b: 144, a: 0.2 });
    pintura(mixOf(m, 'color-mix(in srgb, transparent 20%, var(--az))'), { r: 10, g: 102, b: 144, a: 0.8 });
  });

  it('dois lados translúcidos somam alfa e dividem canal pelo alfa misto', () => {
    // color(srgb 0.416938 0 0.583062 / 0.601961). O navegador quantiza o alfa de
    // entrada em 8 bits e a régua faz conta em float: sobra meio ponto por canal,
    // nada que vire um AA sozinho.
    const m = mapa([['--r', 'rgba(255, 0, 0, 0.5)'], ['--b', 'rgba(0, 0, 255, 0.7)']]);
    pintura(mixOf(m, 'color-mix(in srgb, var(--r) 50%, var(--b) 50%)'),
      { r: 106.32, g: 0, b: 148.68, a: 0.601961 });
  });

  it('espaco que a régua não resolve estoura em vez de virar chapa invisível', () => {
    const m = mapa([['--p', '#000000'], ['--q', '#ffffff']]);
    expect(() => mixOf(m, 'color-mix(in oklab, var(--p) 80%, var(--q))')).toThrow(/in oklab/);
    expect(() => parse(m, 'color-mix(in srgb linear, var(--p), var(--q))')).not.toThrow();
  });
});

describe('leitura de regra', () => {
  const src = [
    '.chip { color: var(--viva); background: #111111; }',
    '/* .chip { color: #000000; } */',
    '.chip { color: var(--ultima); }',
  ].join('\n');

  it('regra comentada não concorre com a viva', () => {
    expect(blockOf(src, '.chip')).not.toContain('#000000');
    expect(declIn(src, '.chip', 'color')).toBe('var(--ultima)');
  });

  it('uncomment não cola declarações de linhas diferentes', () => {
    const suja = '.a { color: red;/* x */ background: blue; }';
    expect(uncomment(suja)).toBe('.a { color: red;  background: blue; }');
  });
});

describe('razão', () => {
  it('trunca em vez de arredondar: 4.49x não vira AA', () => {
    // Par calibrado em 4.4965 — com toFixed(2) virava "4.50" e o portão deixava
    // passar tinta que o navegador entrega abaixo do AA. O vizinho acima mostra
    // que não é fio de navalha: 4.5015 mede 4.5 mesmo truncado.
    expect(ratio('#777777', '#010423')).toBe(4.49);
    expect(ratio('#777777', '#010422')).toBe(4.5);
    expect(ratio('#ffffff', '#777777')).toBeLessThan(4.5);
  });

  it('devolve um número só quando os dois lados são mensuráveis', () => {
    expect(Number.isNaN(ratio('', '#ffffff'))).toBe(true);
    expect(ratio('#0a0f1d', '#0a0f1d')).toBe(1);
  });
});

describe('mapas de tema', () => {
  it('escuro e claro têm pixels próprios', () => {
    const { dark, light } = themes();
    expect(over(parse(dark, 'var(--bg-canvas)'), '#ffffff'))
      .not.toBe(over(parse(light, 'var(--bg-canvas)'), '#ffffff'));
  });
});
