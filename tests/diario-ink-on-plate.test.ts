import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { declIn, hex, over, pageOf, parse, plate, ratio, themes } from './support/contrast';

// varrer as paginas com o probe do navegador achou duas tintas claras que o
// portao do botao dourado nao via: o chip "Diario" ativo do menu (4.40:1) e o
// verde de status do carimbo de data (4.49:1). Os dois passam no pixel isolado
// porque a chapa onde moram e translucida -- o verde sobre o papel puro dava
// 4.98:1 e so a trama #f3ebdd afundava abaixo do AA.
// A regula entao e a mesma familia do gold: tinta medida contra a chapa ja
// composta com a tela de verdade, nos dois temas.

const { css, dark, light } = themes();
const header = readFileSync('src/components/Header.astro', 'utf8');
const hub = readFileSync('src/pages/diario-do-investidor/index.astro', 'utf8');
const TEMAS = [['escuro', dark], ['claro', light]] as const;

// O header é sticky (Header.astro:307) com filme translúcido + blur(16px)
// (:318-319): o pixel atrás do chip é o que estiver rolando por baixo, não o
// fundo da página. Medir contra o canvas dava 6.20 no escuro onde um cartão
// branco sob a película entrega 3.96.
const FUNDOS = ['--paper', '--bg-surface', '--azul-board', '#ffffff'] as const;
// Os dois estados do filme: repouso e preso no topo. É o preso que fica sobre o
// conteúdo rolando, e ele só existe se o scroll-state (ou o fallback) pegar.
const FILMES = ['var(--header-bg)', 'var(--header-stuck-bg)'] as const;
const telaSob = (map: Map<string, string>, fundo: string, filme = 'var(--header-bg)') =>
  over(parse(map, filme), fundo.startsWith('#') ? fundo : hex(map, fundo));

const screen = (map: Map<string, string>) => over(parse(map, 'var(--header-bg)'), pageOf(map));

const mede = (src: string, inkSel: string, boardSel: string, tela = screen) => (map: Map<string, string>) => {
  const board = plate(map, declIn(src, boardSel), tela(map));
  const ink = over(parse(map, declIn(src, inkSel, 'color')), board);
  return { board, ratio: ratio(ink, board) };
};

const chip = mede(header, '.nav-link--diario', '.nav-link--diario:hover');
const chipMobile = mede(header, '.mobile-nav-row--diario', '.mobile-nav-row--diario');
const carimbo = mede(hub, '.diario-date-stamp strong', '.diario-date-stamp');
const etiqueta = mede(hub, ".edition-card__status[data-status='material']", '.edition-card__status');

describe('tintas do diario sobre chapa translucida', () => {
  it('o chip do diario segura AA sobre a placa ativa nos dois temas', () => {
    for (const [tema, map] of TEMAS) {
      const { board, ratio: r } = chip(map);
      expect(board, `${tema}: placa do chip sem chapa medivel`).not.toBe('');
      expect(r, `${tema}: chip do diario deu ${r}:1 sobre a placa`).toBeGreaterThanOrEqual(4.5);
    }
  });

  it('a filme do header deixa o fundo de baixo vazar', () => {
    // Guarda carga do teste abaixo: se o filme ficar opaco, o pior fundo para de
    // importar e este portão avisa que a medição por fundo ficou inútil.
    for (const [tema, map] of TEMAS) {
      expect(telaSob(map, '#ffffff'), `${tema}: filme opaco não deixa vazar nada`)
        .not.toBe(telaSob(map, '--bg-surface'));
      expect(screen(map), `${tema}: header nao composita em ${pageOf(map)}`).toBe(pageOf(map));
    }
  });

  it('o chip do diario segura AA contra qualquer fundo que role sob o filme', () => {
    for (const [tema, map] of TEMAS) {
      for (const filme of FILMES) {
        for (const fundo of FUNDOS) {
          const { board, ratio: r } = mede(header, '.nav-link--diario', '.nav-link--diario:hover',
            (m) => telaSob(m, fundo, filme))(map);
          expect(board, `${tema}/${filme}: chapa do chip ilegivel com ${fundo}`).not.toBe('');
          expect(r, `${tema}: chip do diario deu ${r}:1 com ${fundo} sob ${filme}`)
            .toBeGreaterThanOrEqual(4.5);
        }
      }
    }
  });

  it('a linha "Diario" da gaveta mobile segura AA sobre a propria placa', () => {
    // A gaveta repete o chip do menu desktop com placa de 14% sobre --bg-elevated.
    // Ficou de fora do primeiro conserto e media 4.37:1 no claro.
    for (const [tema, map] of TEMAS) {
      const { board, ratio: r } = chipMobile(map);
      expect(board, `${tema}: placa da linha mobile sem chapa medivel`).not.toBe('');
      expect(r, `${tema}: linha diario da gaveta deu ${r}:1 sobre a placa`).toBeGreaterThanOrEqual(4.5);
    }
  });

  it('o selo verde do carimbo de data segura AA sobre a trama', () => {
    for (const [tema, map] of TEMAS) {
      const r = carimbo(map).ratio;
      expect(r, `${tema}: selo do carimbo deu ${r}:1`).toBeGreaterThanOrEqual(4.5);
    }
  });

  it('a etiqueta "Material" segura AA sobre o papel do cartao', () => {
    for (const [tema, map] of TEMAS) {
      const r = etiqueta(map).ratio;
      expect(r, `${tema}: etiqueta material deu ${r}:1`).toBeGreaterThanOrEqual(4.5);
    }
  });

  it('o texto verde global segura AA sobre a placa verde', () => {
    for (const [tema, map] of TEMAS) {
      const board = plate(map, declIn(css, '.abc-bg-green-50'), screen(map));
      const ink = over(parse(map, declIn(css, '.abc-text-green-600', 'color')), board);
      const r = ratio(ink, board);
      expect(r, `${tema}: verde sobre a placa verde deu ${r}:1`).toBeGreaterThanOrEqual(4.5);
    }
  });
});
