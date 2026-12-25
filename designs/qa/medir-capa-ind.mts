import { readFileSync } from 'node:fs';
import { hex, ratio, rgbOf, themes } from '../../tests/support/contrast';

// Régua da faixa de indicadores da capa: cada par tinta/fundo sai do mesmo
// motor dos portões, e a escala tipográfica é lida do CSS real do index.astro.
const { dark, light } = themes();
const idx = readFileSync('src/pages/index.astro', 'utf8');

const tam = (seletor: string) => {
  const i = idx.indexOf(seletor);
  const corpo = idx.slice(i, idx.indexOf('}', i));
  const m = corpo.match(/font-size:\s*([^;]+);/);
  return m ? m[1].trim() : '—';
};

const px = (rem: string) => {
  const m = rem.match(/([\d.]+)rem/);
  return m ? `${(Number(m[1]) * 16).toFixed(1)}px` : rem;
};

for (const [nome, map] of [['claro', light], ['escuro', dark]] as const) {
  const trama = hex(map, '--paper-trama');
  const paper = hex(map, '--paper');
  const casos = [
    ['valor  var(--ink)', hex(map, '--ink'), trama],
    ['rótulo var(--ink-60)', hex(map, '--ink-60'), trama],
    ['queda  var(--baixa)', hex(map, '--baixa'), trama],
    ['alta   var(--alta)', hex(map, '--alta'), trama],
    ['borda  var(--regua)', hex(map, '--regua'), trama],
    ['card vs página', trama, paper],
  ] as const;
  const linhas = casos.map(([rot, fg, bg]) =>
    `${rot.padEnd(22)} ${fg} / ${bg}  ${ratio(fg, bg).toFixed(2)}`);
  // A proposta sem caixa joga a mesma tinta sobre o canvas da página: medir os
  // dois fundos, porque trocar de superfície muda cada par.
  const noPaper = [
    ['valor  var(--ink)', hex(map, '--ink'), paper],
    ['rótulo var(--ink-60)', hex(map, '--ink-60'), paper],
    ['queda  var(--baixa)', hex(map, '--baixa'), paper],
    ['alta   var(--alta)', hex(map, '--alta'), paper],
    ['filete var(--regua)', hex(map, '--regua'), paper],
  ] as const;
  linhas.push('— sobre o canvas da página —');
  linhas.push(...noPaper.map(([rot, fg, bg]) =>
    `${rot.padEnd(22)} ${fg} / ${bg}  ${ratio(fg, bg).toFixed(2)}`));
  console.log(`\n${nome.toUpperCase()}\n${linhas.join('\n')}`);
}

console.log('\nescala real do bloco');
for (const sel of ['.capa-ind-label {', '.capa-ind-value {', '.capa-ind-date {', '.capa-ind-change {']) {
  const t = tam(sel);
  console.log(`${sel.replace(' {', '').replace('.capa-ind-', '').padEnd(8)} ${t.padEnd(10)} ${px(t)}`);
}
const manchete = idx.slice(idx.indexOf('.capa-manchete {'), idx.indexOf('}', idx.indexOf('.capa-manchete {')));
console.log(`manchete ${(manchete.match(/font-size:\s*([^;]+);/)?.[1] ?? '—').trim()}`);
