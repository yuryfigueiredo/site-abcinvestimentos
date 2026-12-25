import { readFileSync } from 'node:fs';

// Régua de contraste das chapas: WCAG 2 (luminância relativa) mais a matemática
// de color-mix(in srgb) e de alpha compositing, igual ao navegador.
// Ficou num módulo porque mais de um portão precisa medir a mesma chapa: o do
// botão dourado e o das tintas do diário sobre placas translúcidas.

// Uma tinta com alfa, como o navegador guarda. null = a régua não sabe ler o
// valor: nunca tratar isso como "transparente", senão a chapa some e o portão
// compara a tinta contra si mesma.
export type Paint = { r: number; g: number; b: number; a: number } | null;

export const CSS = 'src/styles/global.css';
export const TOKENS = 'src/styles/tokens.css';

export function uncomment(src: string): string {
  return src.replace(/\/\*[\s\S]*?\*\//g, ' ');
}

export function blockOf(src: string, selector: string): string {
  // Descomentar antes de caçar a regra: regra comentada depois da viva entrava
  // no corpo juntado e, com "última vence", virava a tinta medida.
  const re = new RegExp(`(?:^|\\n)\\s*${selector}\\s*\\{([^}]*)\\}`, 'g');
  return [...uncomment(src).matchAll(re)].map((m) => m[1]).join('\n');
}

export function declsOf(src: string, selector: string): Map<string, string> {
  const out = new Map<string, string>();
  for (const m of blockOf(src, selector).matchAll(/(--[\w-]+|[a-z-]+)\s*:\s*([^;]+)/g)) {
    out.set(m[1].trim(), m[2].trim());
  }
  return out;
}

export function merge(base: Map<string, string>, extra: Map<string, string>) {
  const out = new Map(base);
  for (const [k, v] of extra) out.set(k, v);
  return out;
}

// :root do tokens.css + :root do global.css = repouso claro; os blocos
// [data-theme] por cima, como no navegador.
export function themes() {
  const css = readFileSync(CSS, 'utf8');
  const tokens = readFileSync(TOKENS, 'utf8');
  const base = merge(declsOf(tokens, ':root'), declsOf(css, ':root'));
  const overlay = (sel: string) => declsOf(css, sel);
  const darkSel = ':root\\[data-theme="dark"\\],\\s*html\\[data-theme="dark"\\]';
  const lightSel = ':root\\[data-theme="light"\\],\\s*html\\[data-theme="light"\\]';
  // Se o seletor do tema for renomeado ou reformado, o map escuro vira o claro
  // calado e todo portão verde mede o mesmo tema duas vezes.
  if (overlay(darkSel).size === 0) throw new Error('bloque [data-theme="dark"] nao encontrado em ' + CSS);
  if (overlay(lightSel).size === 0) throw new Error('bloque [data-theme="light"] nao encontrado em ' + CSS);
  const dark = merge(base, overlay(darkSel));
  const light = merge(base, overlay(lightSel));
  if (hex(dark, '--bg-canvas') === hex(light, '--bg-canvas')) {
    throw new Error('temas sem pixel proprio: --bg-canvas igual nos dois blocks');
  }
  return { css, base, dark, light };
}

export function hex(map: Map<string, string>, name: string, seen = 0): string {
  const raw = map.get(name);
  if (!raw) return '';
  const v = raw.split(' ')[0].trim();
  const short = v.match(/^#([0-9a-fA-F])([0-9a-fA-F])([0-9a-fA-F])$/);
  if (short) return short.slice(1, 4).map((c) => c + c).join('').toLowerCase();
  if (/^#[0-9a-fA-F]{6}$/.test(v)) return v.toLowerCase();
  const ind = v.match(/^var\(\s*(--[\w-]+)\s*\)$/);
  if (ind && seen < 6) return hex(map, ind[1], seen + 1);
  const fun = v.match(/^rgba?\(\s*([0-9.]+)\s*,\s*([0-9.]+)\s*,\s*([0-9.]+)\s*(?:,\s*([0-9.]+)\s*)?\)$/i);
  if (fun) {
    // Só devolve chapa opaca: quem precisa do alfa usa parse(), nao hex().
    if (fun[4] !== undefined && parseFloat(fun[4]) < 1) return '';
    return '#' + [1, 2, 3]
      .map((i) => Math.min(255, Math.max(0, Math.round(parseFloat(fun[i])))))
      .map((v) => v.toString(16).padStart(2, '0')).join('');
  }
  return '';
}

export function parse(map: Map<string, string>, raw: string, seen = 0): Paint {
  const v = (raw ?? '').trim();
  const ind = v.match(/^var\(\s*(--[\w-]+)\s*\)$/);
  const token = ind ? map.get(ind[1]) ?? '' : v;
  if (!token) return null;
  if (ind && seen < 6 && token.startsWith('var(')) return parse(map, token, seen + 1);
  if (token === 'transparent') return { r: 0, g: 0, b: 0, a: 0 };
  if (token.startsWith('color-mix')) return mixOf(map, token);
  const sh = token.match(/^#([0-9a-fA-F])([0-9a-fA-F])([0-9a-fA-F])$/);
  if (sh) return { r: parseInt(sh[1] + sh[1], 16), g: parseInt(sh[2] + sh[2], 16), b: parseInt(sh[3] + sh[3], 16), a: 1 };
  const h6 = token.match(/^#([0-9a-fA-F]{6})$/);
  if (h6) return { r: parseInt(h6[1].slice(0, 2), 16), g: parseInt(h6[1].slice(2, 4), 16), b: parseInt(h6[1].slice(4, 6), 16), a: 1 };
  // #rgba e #rrggbbaa existem e têm alfa: cair no null aqui era ler a cor como
  // "ilegível", o que o portão confunde com chapa ausente.
  const h4 = token.match(/^#([0-9a-fA-F]{4})$/);
  if (h4) {
    const q = h4[1];
    return { r: parseInt(q[0] + q[0], 16), g: parseInt(q[1] + q[1], 16), b: parseInt(q[2] + q[2], 16), a: parseInt(q[3] + q[3], 16) / 255 };
  }
  const h8 = token.match(/^#([0-9a-fA-F]{8})$/);
  if (h8) {
    const q = h8[1];
    return { r: parseInt(q.slice(0, 2), 16), g: parseInt(q.slice(2, 4), 16), b: parseInt(q.slice(4, 6), 16), a: parseInt(q.slice(6, 8), 16) / 255 };
  }
  // Forma clássica (vírgula) e moderna (espaço + barra), canal em 0-255 ou %.
  const fun = token.match(/^rgba?\(([^)]*)\)$/i);
  if (fun) {
    const parts = fun[1].replace(/[,/]/g, ' ').trim().split(/\s+/).filter(Boolean);
    if (parts.length >= 3) {
      const chan = (x: string) => (x.endsWith('%') ? (parseFloat(x) * 255) / 100 : parseFloat(x));
      const alpha = (x: string) => (x.endsWith('%') ? parseFloat(x) / 100 : parseFloat(x));
      return {
        r: chan(parts[0]), g: chan(parts[1]), b: chan(parts[2]),
        a: parts[3] === undefined ? 1 : alpha(parts[3]),
      };
    }
  }
  return null;
}

export const rgbOf = (p: Paint): string => '#' + [p.r, p.g, p.b].map((v) => Math.round(v).toString(16).padStart(2, '0')).join('');

export function over(p: Paint, bg: string): string {
  if (!p) return '';
  if (p.a >= 0.999) return rgbOf(p);
  return '#' + [p.r, p.g, p.b]
    .map((c, i) => Math.round(c * p.a + parseInt(bg.slice(1 + i * 2, 3 + i * 2), 16) * (1 - p.a)))
    .map((v) => Math.min(255, Math.max(0, v)).toString(16).padStart(2, '0'))
    .join('');
}

// Operando de color-mix: var(--x), --x, #hex ou a palavra-chave transparent.
const OPERAND = String.raw`(?:var\(\s*--[\w-]+\s*\)|#[0-9a-fA-F]{3,8}|[a-zA-Z-]+)`;
const SHARE = String.raw`(\d+(?:\.\d+)?)%`;
const MIX_RE = new RegExp(
  String.raw`color-mix\(\s*in\s+srgb\s*,\s*(${OPERAND})(?:\s+${SHARE})?\s*,\s*(${OPERAND})(?:\s+${SHARE})?\s*\)`,
  'i'
);

// color-mix(in srgb, A a%, B b%): pesos ausentes = 100% - p do outro; com
// transparent entra o alfa, e a cor resultante é a opaca (pré-multiplied).
export function mixOf(map: Map<string, string>, expr: string): Paint {
  const texto = (expr ?? '').trim();
  // color-mix fora de srgb tem outra fórmula. Devolver null aqui faria o portão
  // comparar a tinta contra si mesma; estourar deixa o motivo na cara.
  const espaco = texto.match(/color-mix\(\s*in\s+([\w-]+)/i);
  if (espaco && espaco[1].toLowerCase() !== 'srgb') {
    throw new Error(`color-mix in ${espaco[1]}: a regua so resolve in srgb`);
  }
  const m = texto.match(MIX_RE);
  if (!m) return null;
  const a = parse(map, m[1]);
  const b = parse(map, m[3]);
  if (!a || !b) return null;
  // Pesos: um só => o outro é 1-p; os dois => normaliza se passarem de 100%.
  let pa = m[2] ? parseFloat(m[2]) / 100 : m[4] ? 1 - parseFloat(m[4]) / 100 : 0.5;
  let pb = m[4] ? parseFloat(m[4]) / 100 : m[2] ? 1 - parseFloat(m[2]) / 100 : 0.5;
  const soma = pa + pb;
  if (soma > 1) { pa /= soma; pb /= soma; }
  const alpha = a.a * pa + b.a * pb;
  const ch = (x: number, y: number) => (alpha > 0 ? (x * pa * a.a + y * pb * b.a) / alpha : 0);
  return { r: ch(a.r, b.r), g: ch(a.g, b.g), b: ch(a.b, b.b), a: alpha };
}

// A chapa pintada por uma declaração de background, já composta sobre a tela.
export function plate(map: Map<string, string>, decl: string, screen: string): string {
  const v = (decl ?? '').trim();
  if (v.startsWith('color-mix')) return over(mixOf(map, v), screen);
  return over(parse(map, v), screen);
}

// Regra escrita como lista quebrada em linhas (.nav-link--diario, depois
// .nav-link--diario:hover) nao cabe no regex de blockOf; aqui cada parte da
// lista e comparada literalmente, entao o seletor exato alcanca o bloco.
export function rulesWith(src: string, selector: string): string[] {
  return [...uncomment(src).matchAll(/([^{}]+)\{([^{}]*)\}/g)]
    .filter((m) => m[1].split(',').some((s) => s.replace(/\s+/g, ' ').trim() === selector))
    .map((m) => m[2]);
}

export function bodiesOf(src: string, selector: string): string {
  const literal = rulesWith(src, selector);
  return literal.length ? literal.join('\n') : blockOf(src, selector);
}

export function declIn(src: string, selector: string, want: 'background' | 'color' = 'background'): string {
  // A última declaração do bloco vence: .abc-bg-green-50 repete background-color
  // (fallback liso e depois o color-mix) e quem só olha a primeira mede o fallback.
  const prop = want === 'background' ? String.raw`background(?:-color)?` : String.raw`(?<![-\w])color`;
  const hits = [...bodiesOf(src, selector).matchAll(new RegExp(String.raw`\b${prop}\s*:\s*([^;]+)`, 'g'))];
  return hits.length ? hits[hits.length - 1][1].trim() : '';
}

export function pageOf(map: Map<string, string>): string {
  return hex(map, '--bg-canvas') || hex(map, '--paper');
}

export function rgb(hexStr: string): number[] {
  return [1, 3, 5].map((i) => parseInt(hexStr.slice(i, i + 2), 16));
}

export function luminance(c: number[]): number {
  const s = c.map((v) => {
    const x = v / 255;
    return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * s[0] + 0.7152 * s[1] + 0.0722 * s[2];
}

export function ratio(a: string, b: string): number {
  const l1 = luminance(rgb(a));
  const l2 = luminance(rgb(b));
  return Math.floor(((Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05)) * 100) / 100;
}
