import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

// A faixa de indicadores da capa nasceu como painel: quatro caixas com fundo e
// borda cujo valor tinha 16,8px — o mesmo tamanho do texto corrido. A régua de
// 2026-12-25 mediu caixa vs página em 1,10:1, ou seja, as caixas não estruturam
// nada. A ficha de jornal aprovada no FigCraft (abc-capa-numeros-revisao) troca
// a superfície por filete e sobe o valor para 2,35× o rótulo.

const capa = readFileSync('src/pages/index.astro', 'utf8');

// As regras do index são indentadas, então o blockOf da régua (coluna zero) não
// alcança: procura a âncora do seletor e devolve o corpo até a chave que fecha.
const corpo = (ancora: string) => {
  const i = capa.indexOf(ancora);
  if (i < 0) return '';
  const abre = capa.indexOf('{', i);
  const fecha = capa.indexOf('}', abre);
  return abre < 0 || fecha < 0 ? '' : capa.slice(abre + 1, fecha);
};

const rem = (bloco: string) => {
  const m = bloco.match(/font-size:\s*([\d.]+)rem/);
  return m ? Number(m[1]) : 0;
};

describe('a faixa de indicadores da capa é ficha de jornal, não painel', () => {
  it('a caixa solta o fundo, a borda e o raio', () => {
    const c = corpo('.capa-ind-card {');
    expect(c, 'bloco .capa-ind-card nao encontrado').not.toBe('');
    expect(c).not.toMatch(/background:/);
    expect(c).not.toMatch(/border-radius:/);
    expect(c).not.toMatch(/(^|\n)\s*border:/);
    expect(c).toMatch(/flex-direction:\s*column/);
  });

  it('quem separa as colunas é o filete na cor do token', () => {
    expect(capa).toMatch(/border-left:\s*1px solid var\(--regua\)/);
  });

  it('o valor domina o rótulo por pelo menos 2×', () => {
    const v = rem(corpo('.capa-ind-value {'));
    const l = rem(corpo('.capa-ind-label {'));
    expect(v, '.capa-ind-value sem font-size em rem').toBeGreaterThan(0);
    expect(l).toBeGreaterThan(0);
    expect(v / l).toBeGreaterThanOrEqual(2);
    // 2,35× é o frame aprovado; abaixo de 2× a faixa volta a ser tabela.
    expect(v / l).toBeLessThan(3.4);
  });

  it('a unidade fica quieta: menor e na tinta secundária', () => {
    const a = corpo('.capa-ind-affix {');
    expect(a, 'sem a classe que acalma a unidade').not.toBe('');
    expect(rem(a)).toBeLessThan(rem(corpo('.capa-ind-value {')));
    expect(a).toMatch(/color:\s*var\(--ink-60\)/);
  });

  it('o número é partido em afixo + valor no markup', () => {
    expect(capa).toMatch(/class="capa-ind-affix"/);
    expect(capa).toMatch(/class="capa-ind-value"/);
    expect(capa).toMatch(/class="capa-ind-row"/);
  });

  it('as datas alinham na mesma linha por causa do auto', () => {
    expect(corpo('.capa-ind-date {')).toMatch(/margin-top:\s*auto/);
  });

  it('o filete vertical nasce do filete horizontal', () => {
    // Na imagem de 2026-12-25 a régua de 2px ficou em y=721 e os divisores em
    // y=747: 24px de ar fazendo as colunas flutuarem. O respiro tem de morar no
    // card (dentro do divisor), não na margem do filete (fora dele).
    expect(corpo('.capa-filete {')).toMatch(/margin:\s*0;/);
    expect(corpo('.capa-ind-card {')).toMatch(/padding-top:\s*1\.(4|5)rem/);
  });

  it('a unidade cola no número', () => {
    const g = corpo('.capa-ind-row {').match(/gap:\s*([\d.]+)rem/);
    expect(g, '.capa-ind-row sem gap em rem').not.toBeNull();
    expect(Number(g![1])).toBeLessThanOrEqual(0.25);
  });

  it('a variação do dólar mora na mesma linha do valor', () => {
    const linha = capa.slice(capa.indexOf('capa-ind-row'), capa.indexOf('capa-ind-date'));
    expect(linha).toContain('capa-ind-change');
  });

  it('no empilhamento de duas colunas só as pares levam filete', () => {
    const mq = capa.slice(capa.indexOf('@media (max-width: 900px)'));
    const bloco = corpo2(mq, '.capa-ind-card:nth-child(even) {');
    expect(bloco).toMatch(/border-left:\s*1px solid var\(--regua\)/);
    const par = corpo2(mq, '.capa-ind-card + .capa-ind-card {');
    expect(par).toMatch(/border-left:\s*0/);
  });
});

// Variante para regras dentro de um trecho já recortado (media query).
function corpo2(trecho: string, ancora: string) {
  const i = trecho.indexOf(ancora);
  if (i < 0) return '';
  const abre = trecho.indexOf('{', i);
  const fecha = trecho.indexOf('}', abre);
  return abre < 0 || fecha < 0 ? '' : trecho.slice(abre + 1, fecha);
}
