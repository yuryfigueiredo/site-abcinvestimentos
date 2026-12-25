import { hex, mixOf, over, parse, ratio, rgbOf, themes } from '../../tests/support/contrast';

// Alimenta a prancheta do FigCraft: cada hex e cada razão saem da mesma régua que
// os portões usam, então o frame mostra pixels que o navegador também entrega.
const { dark, light } = themes();
const FILMES = [
  ['depois', 'rgba(10, 15, 29, 0.95)', 'escuro'],
  ['antes', 'rgba(10, 15, 29, 0.84)', 'escuro'],
  ['claro (controle)', 'rgba(251, 247, 239, 0.9)', 'claro'],
] as const;
const FUNDOS = ['--paper', '--bg-surface', '--azul-board', '#ffffff'] as const;

const saida: string[] = [];
for (const par of FILMES) {
  const nome = par[0], filme = par[1];
  for (const tema of [par[2]] as const) {
    const map = tema === 'escuro' ? dark : light;
    map.set('--tmp', filme);
    // A chapa pior: a variante :hover/.is-active com 20% de brand-blue.
    const placa = mixOf(map, 'color-mix(in srgb, var(--brand-blue) 20%, transparent)')!;
    const tinta = parse(map, 'var(--nav-diario-ink)')!;
    const casos = FUNDOS.map((f) => {
      const tela = over(parse(map, 'var(--tmp)')!, f.startsWith('#') ? f : hex(map, f));
      const chapa = over(placa, tela);
      return { fundo: f, tela, chapa, razao: ratio(rgbOf(tinta), chapa) };
    });
    const pior = casos.reduce((a, b) => (a.razao <= b.razao ? a : b));
    saida.push(JSON.stringify({
      filme: nome, tema, ink: '#' + [tinta.r, tinta.g, tinta.b].map((v) =>
        Math.round(v).toString(16).padStart(2, '0')).join(''),
      pior: { ...pior, razao: +pior.razao.toFixed(2) },
      todos: casos.map((c) => ({ fundo: c.fundo, tela: c.tela, chapa: c.chapa, razao: +c.razao.toFixed(2) })),
    }));
  }
}
console.log(saida.join('\n'));
