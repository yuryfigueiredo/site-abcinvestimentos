import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { parse, themes } from './support/contrast';

// O portão de tinta mede o chip do diário sobre os dois filmes do header
// (--header-bg em repouso, --header-stuck-bg preso). Essa medição só vale no
// navegador se existir um gatilho que troque um pelo outro: o @container
// scroll-state nativo ou a classe .is-stuck escrita por script. Na revisão, apagar o bloco
// deixou os 38 testes de contraste verdes — ninguém viu.

const header = readFileSync('src/components/Header.astro', 'utf8');
const base = readFileSync('src/layouts/BaseLayout.astro', 'utf8');

// O <style> do Header.astro indenta as regras e a chave container query vem
// aninhada, então o blockOf da régua (que exige coluna zero) não alcança aqui.
const bodyOf = (sel: string) => {
  const m = header.match(new RegExp(`(^|\\n)\\s*${sel}\\s*\\{([\\s\\S]*?)\\n\\s*\\}`, 'm'));
  return m ? m[2] : '';
};

describe('o filme preso do header tem quem o pendure', () => {
  it('o container scroll-state pinta o filme preso', () => {
    expect(bodyOf('@container abc-header scroll-state\\(stuck: top\\)'))
      .toContain('background: var(--header-stuck-bg)');
  });

  it('o fallback .is-stuck pinta o mesmo filme', () => {
    expect(bodyOf('\\.sticky-container\\.is-stuck \\.sticky-header'))
      .toContain('background: var(--header-stuck-bg)');
  });

  it('tem script escrevendo a classe is-stuck', () => {
    // Sem escritor a regra acima é enfeite: o fallback nunca dispara no navegador.
    expect(base).toMatch(/classList\.toggle\(\s*'is-stuck'/);
  });

  it('o sticky declara o container que a consulta nomeia', () => {
    const corpo = bodyOf('.sticky-container');
    expect(corpo).toContain('container-type: scroll-state');
    expect(corpo).toContain('container-name: abc-header');
  });
});

describe('os dois filmes são o par que a régua assume', () => {
  const { dark, light } = themes();
  const tinta = (map: Map<string, string>, t: string) => parse(map, `var(${t})`);

  it('no escuro repouso e preso são o mesmo pixel', () => {
    // O portão de chapas varre os dois filmes; se divergissem, o estado preso
    // deixaria de cobrir o repouso e vice-versa.
    expect(tinta(dark, '--header-bg')).toEqual(tinta(dark, '--header-stuck-bg'));
    // Abaixo de 0,9 o conteúdo claro rolando por baixo lava a tinta do chip.
    expect(tinta(dark, '--header-bg')!.a).toBeGreaterThanOrEqual(0.9);
  });

  it('no claro o preso é pelo menos tão opaco quanto o repouso', () => {
    expect(tinta(light, '--header-stuck-bg')!.a).toBeGreaterThanOrEqual(tinta(light, '--header-bg')!.a);
  });
});

describe('o trio do header não pode divergir entre as cópias do claro', () => {
  // global.css declara o trio no :root base e de novo no bloco
  // [data-theme="light"]: a mesma tinta escrita duas vezes. Mexer numa cópia só
  // faz o portão medir um pixel e o navegador entregar outro. Compara pixel, não
  // texto: `#084e6f` e `var(--azul-noite)` são a mesma chapa.
  const { base: repouso, light } = themes();

  it('as duas cópias entregam o mesmo pixel token por token', () => {
    for (const t of ['--header-bg', '--header-stuck-bg', '--nav-diario-ink']) {
      expect(parse(light, `var(${t})`), `copia clara divergente em ${t}`)
        .toEqual(parse(repouso, `var(${t})`));
    }
  });
});
