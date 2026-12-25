import { describe, expect, it } from 'vitest';
import { declIn, hex, pageOf, plate, ratio, themes } from './support/contrast';

// .btn-pro é chapa + tinta que viram juntos: no escuro --dourado #8a6a24 sob
// --ink #f5f1e8 deu 4.47:1, três centésimos abaixo do AA. A régua aqui é o
// número, não o pixel: quem mexer nos tokens mexe junto na razão.
// O hover mistura a chapa com a própria tinta do texto -- medir só o repouso
// deixava passar 3.93:1 (escuro) e 4.21:1 (claro).

const { css, dark, light } = themes();
const TEMAS = [['escuro', dark], ['claro', light]] as const;
const hover = (map: Map<string, string>) => plate(map, declIn(css, '\\.btn-pro:hover'), pageOf(map));

describe('chapa dourada do produto pago', () => {
  it('existe nos dois temas', () => {
    expect(hex(dark, '--dourado')).toMatch(/^#[0-9a-f]{6}$/);
    expect(hex(light, '--dourado')).toMatch(/^#[0-9a-f]{6}$/);
  });

  it('segura 4.5:1 com a tinta nos dois temas', () => {
    expect(ratio(hex(dark, '--dourado'), hex(dark, '--ink'))).toBeGreaterThanOrEqual(4.5);
    expect(ratio(hex(light, '--dourado'), hex(light, '--ink'))).toBeGreaterThanOrEqual(4.5);
  });

  it('o hover não aproxima a chapa da tinta do texto', () => {
    for (const [tema, map] of TEMAS) {
      const board = hover(map);
      expect(board, `${tema}: hover sem chapa medível`).not.toBe('');
      expect(ratio(board, hex(map, '--ink')), `${tema}: tinta sobre o hover`).toBeGreaterThanOrEqual(4.5);
      expect(ratio(board, pageOf(map)), `${tema}: hover some da tela`).toBeGreaterThanOrEqual(3);
    }
  });

  it('separa da tela em pelo menos 3:1 nos dois temas', () => {
    expect(ratio(hex(dark, '--dourado'), pageOf(dark))).toBeGreaterThanOrEqual(3);
    expect(ratio(hex(light, '--dourado'), pageOf(light))).toBeGreaterThanOrEqual(3);
  });
});
