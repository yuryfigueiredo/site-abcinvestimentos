import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

// CSS não tem comentário de linha. Um `//` dentro de bloco de estilo não é
// ignorado: o parser descarta tokens até o próximo `;`, o que come a declaração
// seguinte inteira. Aconteceu em 2026-12-25 com o fade do hero — o `background:`
// do bloco escuro saiu do dist sem a declaração e o teste de fonte não viu,
// porque a régua lê o .astro, não o CSS minificado.

const arquivos: string[] = [];
const walk = (dir: string) => {
  for (const nome of readdirSync(dir)) {
    const p = join(dir, nome);
    if (statSync(p).isDirectory()) walk(p);
    else if (/\.(astro|css)$/.test(nome)) arquivos.push(p);
  }
};
walk('src');

const blocosDeEstilo = (f: string, src: string): Array<[number, string]> => {
  if (f.endsWith('.css')) return [[1, src]];
  const out: Array<[number, string]> = [];
  const re = /<style(?:\s[^>]*)?>([\s\S]*?)<\/style>/g;
  for (let m = re.exec(src); m; m = re.exec(src)) {
    out.push([src.slice(0, m.index).split('\n').length, m[1]]);
  }
  return out;
};

describe('nenhum comentário de linha dentro de CSS', () => {
  it('varre todos os <style> e .css de src', () => {
    expect(arquivos.length, 'a varredura precisa achar arquivos').toBeGreaterThan(40);
    const sujas: string[] = [];
    for (const f of arquivos) {
      const src = readFileSync(f, 'utf8');
      for (const [linhaInicial, bloco] of blocosDeEstilo(f, src)) {
        bloco.split('\n').forEach((linha, i) => {
          // URL não é comentário; `//` depois de `;`, `{` ou no começo da linha é.
          const limpo = linha.replace(/https?:\/\/\S+/g, '');
          if (/^\s*\/\//.test(limpo) || /[;{}]\s*\/\//.test(limpo)) {
            sujas.push(`${f}:${linhaInicial + i}`);
          }
        });
      }
    }
    expect(sujas, `comentário // em CSS engole a declaração seguinte: ${sujas.join(', ')}`).toEqual([]);
  });
});
