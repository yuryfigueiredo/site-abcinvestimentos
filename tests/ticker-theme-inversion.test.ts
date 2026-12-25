import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

// A faixa do ticker é um painel Solari escuro nos DOIS temas: as placas já são
// hex fixo (#292524 → #171412). Pintar a faixa com var(--ink) e o dígito com
// var(--paper) fazia o tema escuro inverter o par — banda creme, número preto
// sobre placa preta, ilegível. O componente usa tokens próprios.
// As expressões casam espaço em branco livre: o portão mede a regra, não a
// formatação do arquivo (Prettier não pode quebrar um gate de cor).

const src = readFileSync('src/components/Ticker.astro', 'utf8');
const style = src.slice(src.indexOf('<style>'));

function ruleBlock(selector: string) {
  const re = new RegExp(`\\n\\s*\\${selector}\\s*\\{([^}]*)\\}`, 'g');
  return [...style.matchAll(re)]
    .map((m) => m[1])
    .join('\n');
}

function flat(text: string) {
  return text.replace(/\s+/g, ' ');
}

describe('faixa do ticker não herda a inversão do tema', () => {
  it('o bloco de estilo não pinta nada com o par que inverte no escuro', () => {
    for (const token of ['--ink', '--paper', '--paper-trama']) {
      expect(flat(style), token).not.toMatch(new RegExp(`var\\(\\s*${token}\\s*\\)`));
    }
  });

  it('declara a superfície e a tinta próprias do painel', () => {
    const bar = ruleBlock('.ticker-bar');
    expect(bar).toContain('--ticker-board:');
    expect(bar).toContain('--ticker-ink:');
    expect(bar).toContain('--ticker-ink-soft:');
    expect(bar).toContain('background: var(--ticker-board)');
  });

  it('o dígito lê em creme sobre a placa, nos dois temas', () => {
    expect(ruleBlock('.ticker-val')).toContain('color: var(--ticker-ink)');
    const faces = flat(style).match(/\.flap-face,\s*\.flap-leaf\s*\{([^}]*)\}/)?.[1] ?? '';
    expect(faces).toContain('color: var(--ticker-ink)');
  });

  it('a leitura mobile (pseudo-elemento) segue a mesma tinta', () => {
    const after = flat(style).match(/\.ticker-val::after\s*\{([^}]*)\}/)?.[1] ?? '';
    expect(after).toContain('color: var(--ticker-ink)');
  });

  it('o selo BCB e o hover das etiquetas usam a tinta suave do painel', () => {
    expect(ruleBlock('.badge-prefix')).toContain('color: var(--ticker-ink-soft)');
    expect(flat(style)).toMatch(
      /a\.ticker-pill:hover\s+\.ticker-label\s*\{\s*color:\s*var\(\s*--ticker-ink-soft\s*\)/
    );
  });

  it('mantém a cor que a faixa tinha no tema claro, pixel a pixel', () => {
    const bar = ruleBlock('.ticker-bar');
    expect(bar).toMatch(/--ticker-board:\s*#1c1917/i);
    expect(bar).toMatch(/--ticker-ink:\s*#fbf7ef/i);
    expect(bar).toMatch(/--ticker-ink-soft:\s*#f3ebdd/i);
  });
});
