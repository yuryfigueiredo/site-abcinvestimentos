import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

// A capa foi desenhada com a manchete em rampa (5,2vw) e o corpo em tamanho
// fixo (1,02rem). Resultado medido no CSS em 2026-12-25: a razão manchete ÷
// corpo sai de 1,96 no celular para 3,43 no PC — o par só é coerente na janela
// estreita. O frame "PC · DEPOIS" de abc-capa-numeros-revisao (aprovado por
// ele) põe as duas rampas na mesma inclinação: 46,4px sobre 20,8px = 2,23.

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

const tamanho = (ancora: string) => {
  const m = corpo(ancora).match(/font-size:\s*([^;]+);/);
  return m ? m[1].trim() : '';
};

// clamp(min, ideal-vw, max) resolvido na mão: o portão mede o CSS-fonte, não o
// browser, então a aritmética do clamp é a mesma que o motor faz.
const unidade = (termo: string, vw: number) => {
  const t = termo.trim();
  const m = t.match(/^([\d.]+)(rem|vw|px)$/);
  if (!m) throw new Error(`unidade não reconhecida em "${t}"`);
  const n = Number(m[1]);
  return m[2] === 'rem' ? n * 16 : m[2] === 'vw' ? (n * vw) / 100 : n;
};

const resolve = (valor: string, vw: number) => {
  const c = valor.match(/^clamp\(([^,]+),([^,]+),([^)]+)\)$/);
  if (!c) return unidade(valor, vw);
  return Math.min(unidade(c[3], vw), Math.max(unidade(c[1], vw), unidade(c[2], vw)));
};

// Piso do clamp (ou o valor fixo, quando não há rampa): é o que o celular vê.
const piso = (valor: string) => {
  const c = valor.match(/^clamp\(([^,]+),/);
  return (c ? c[1] : valor).trim();
};

const larguras = [390, 768, 1120, 1459, 1920];

describe('a escala da capa é uma rampa só, do celular ao desktop', () => {
  it('o corpo tem rampa própria em vez de tamanho fixo', () => {
    const dek = tamanho('.capa-dek {');
    expect(dek, '.capa-dek sem font-size').not.toBe('');
    expect(dek, 'corpo fixo não acompanha a manchete').toMatch(/^clamp\(/);
  });

  it('a razão manchete ÷ corpo fica entre 1,9 e 2,5 em qualquer largura', () => {
    const manchete = tamanho('.capa-manchete {');
    const dek = tamanho('.capa-dek {');
    expect(manchete).not.toBe('');
    for (const vw of larguras) {
      const razao = resolve(manchete, vw) / resolve(dek, vw);
      expect(razao, `razão ${razao.toFixed(2)} em ${vw}px`).toBeGreaterThanOrEqual(1.9);
      expect(razao, `razão ${razao.toFixed(2)} em ${vw}px`).toBeLessThanOrEqual(2.5);
    }
  });

  it('a manchete não passa de 2,9rem no desktop', () => {
    const m = tamanho('.capa-manchete {').match(/^clamp\([^,]+,[^,]+,\s*([\d.]+)rem\)$/);
    expect(m, 'manchete sem teto em rem').not.toBeNull();
    expect(Number(m![1])).toBeLessThanOrEqual(2.9);
  });

  it('os pisos protegem o celular aprovado: 2rem e 1,02rem', () => {
    expect(piso(tamanho('.capa-manchete {'))).toBe('2rem');
    expect(piso(tamanho('.capa-dek {'))).toBe('1.02rem');
  });
});
