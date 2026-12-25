import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

// A chapa que inverte com o tema só combina com tinta que inverte junto. Quando a tinta é
// fixa (branco, creme, --azul-board-ink) e o fundo é --azul/--azul-noite, o tema escuro troca
// a chapa para um azul claro e a tinta continua branca: 3.10:1 na mega-badge, 3.76:1 no hover
// do CTA. O conserto é sempre o mesmo par: chapa fixa + tinta fixa, ou os dois invertendo.
// O portão lê TODOS os blocos de cada seletor, inclusive :hover e redeclarações em @media --
// ler só o primeiro bloco era exatamente o que escondia esses casos.

const FLIP_BLUE = /var\(\s*--azul(?:-noite)?\s*\)/;
const FIXED_BOARD = /var\(\s*--azul-board(?:-noite|-ink)?\s*\)|var\(\s*--hero-cta-ink\s*\)|var\(\s*--colophon-board\s*\)/;
const FIXED_INK =
  /#(?:fff|ffffff|fbf7ef|f5f1e8)\b|var\(\s*--(?:azul-board-ink|hero-cta-ink|colophon-ink[\w-]*)\s*\)/i;
const FLIP_INK = /var\(\s*--(?:paper|ink|text-primary|text-secondary|text-muted)\s*\)/;
const PSEUDO = /::?(?:hover|focus|focus-visible|focus-within|active|disabled|indeterminate|before|after|first-child|last-child|nth-child\([^)]*\))/g;

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) return walk(full);
    return /\.(astro|css)$/.test(name) ? [full] : [];
  });
}

type Rule = { sel: string; body: string; line: number };

function rulesOf(file: string): Rule[] {
  const raw = readFileSync(file, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
  const out: Rule[] = [];
  const re = /([^{};]+)\{([^{}]*)\}/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(raw))) {
    const sel = m[1].replace(/\s+/g, ' ').trim();
    if (!sel || sel.startsWith('@')) continue;
    out.push({ sel, body: m[2], line: raw.slice(0, m.index).split('\n').length });
  }
  return out;
}

function declarations(rules: Rule[], key: string): string[] {
  return rules
    .filter((r) => r.sel.replace(PSEUDO, '') === key)
    .map((r) => r.body)
    .join(' ');
}

function inkOf(body: string): string | null {
  const m = body.match(/(?:^|[;{\s])color\s*:\s*([^;]+)/);
  return m ? m[1].trim() : null;
}

function boardsOf(body: string): string[] {
  return [...body.matchAll(/background(?:-color)?\s*:\s*([^;]+)/g)].map((m) => m[1].trim());
}

describe('chapa e tinta mudam de tema juntos', () => {
  const files = walk('src');

  it('nenhuma chapa que inverte usa tinta fixa (declarada ou herdada do :hover)', () => {
    const offenders: string[] = [];
    for (const file of files) {
      const rules = rulesOf(file);
      for (const rule of rules) {
        for (const board of boardsOf(rule.body)) {
          if (!FLIP_BLUE.test(board)) continue;
          const own = inkOf(rule.body);
          const inherited = own ? null : inkOf(declarations(rules, rule.sel.replace(PSEUDO, '')));
          const ink = own ?? inherited ?? '';
          if (FIXED_INK.test(ink)) {
            offenders.push(`${file}:${rule.line} ${rule.sel} -> bg ${board} / tinta ${ink || 'herdada vazia'}`);
          }
        }
      }
    }
    expect(offenders, 'chapa invertendo sob tinta fixa:\n' + offenders.join('\n')).toEqual([]);
  });

  it('nenhuma chapa fixa usa tinta que inverte', () => {
    const offenders: string[] = [];
    for (const file of files) {
      for (const rule of rulesOf(file)) {
        for (const board of boardsOf(rule.body)) {
          if (!FIXED_BOARD.test(board)) continue;
          const ink = inkOf(rule.body) ?? '';
          if (FLIP_INK.test(ink)) {
            offenders.push(`${file}:${rule.line} ${rule.sel} -> bg ${board} / tinta ${ink}`);
          }
        }
      }
    }
    expect(offenders, 'chapa fixa sob tinta invertendo:\n' + offenders.join('\n')).toEqual([]);
  });

  it('o CTA do header e o do consultor trocam de chapa com token fixo no hover', () => {
    const header = rulesOf('src/components/Header.astro');
    const hero = rulesOf('src/components/HeroIA.astro');
    // o bloco :hover e o bloco-base declaram chapas diferentes; aqui s6 interessa o hover
    const hover = (rules: Rule[], base: string) =>
      rules.filter((r) => r.sel.includes(base) && r.sel.includes(':hover')).flatMap((r) => boardsOf(r.body));
    expect(hover(header, '.header-cta-btn').join(' ')).toContain('var(--azul-board-noite)');
    expect(hover(hero, '.search-submit-btn').join(' ')).toContain('var(--azul-board-noite)');
  });

  it('a chapa fixa do hover existe nos três temas', () => {
    const css = readFileSync('src/styles/global.css', 'utf8');
    const decls = [...css.matchAll(/--azul-board-noite:\s*([^;]+);/g)].map((m) => m[1].trim().toLowerCase());
    expect(decls).toEqual(['var(--azul-noite)', '#084e6f', 'var(--azul-noite)']);
  });

  it('o hover do modal de resposta nao pinta tinta de fundo-de-pagina sobre vidro', () => {
    // --paper e creme no claro e quase-preto no escuro: sobre o gradiente literal do hover
    // escuro a tinta virava a propria superficie (1.6:1). O ramo claro tem override proprio.
    const modal = rulesOf('src/components/HeroIA.astro').filter((r) => r.sel.includes('.ia-response-modal'));
    expect(modal.length).toBeGreaterThan(0);
    for (const rule of modal) {
      if (rule.sel.includes('data-theme') || rule.sel.includes('color-scheme')) continue;
      const ink = inkOf(rule.body) ?? '';
      expect(rule.sel + ' tinta ' + ink).not.toMatch(/var\(\s*--paper\s*\)/);
    }
  });
});
