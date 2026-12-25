import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

// A trilha tem três NÍVEIS (A/B/C), não três passos: são 21 guias repartidos entre
// eles, então "Passo A" se repetia na grade e prometia uma ordem que não existe.
// O rótulo de nível é sempre "Nível"; "passo" fica só para sequência numerada de verdade.
// A voz do consultor é produto: se ele responde "Passo 1", o site desmente a própria trilha.
// Por isso o portão lê o módulo que o HeroIA importa de fato, e não um arquivo morto.

const LEVEL_LABEL = /Passo\s*\{?\s*(?:[ABC]\b|g\.level\b)/;
const NUMBERED_PLAN = /\*\*Passo\s*\d/;
const PLAN_LINES = [
  'Nível A (Alicerce & Reserva',
  'Nível B (Renda Fixa Inteligente)',
  'Nível C (Renda Passiva)',
  '**Plano Prático em 3 Níveis para Alocar seu Capital:**',
];

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) return walk(full);
    return /\.(astro|ts|tsx|md|mdx)$/.test(name) ? [full] : [];
  });
}

const files = [...walk('src'), ...walk('api')];

// Descobre o motor vivo pelo import do componente, então trocar de módulo move o portão junto.
function liveEngine(): string {
  const hero = readFileSync('src/components/HeroIA.astro', 'utf8');
  const found = hero.match(/from\s+'(\.\.\/lib\/[^']+)'/);
  expect(found, 'HeroIA.astro deveria importar um módulo de IA de src/lib').not.toBeNull();
  const base = 'src/' + found![1].replace(/^\.\.\//, '');
  const spec = [base + '.ts', base + '.tsx', base + '.astro', join(base, 'index.ts')].find(existsSync);
  expect(spec, `o módulo importado por HeroIA.astro (${base}) não existe`).not.toBeUndefined();
  return spec!;
}

function levelsIn(file: string): void {
  const src = readFileSync(file, 'utf8');
  for (const line of PLAN_LINES) expect(src, `${file}: o plano do método usa nível`).toContain(line);
}

describe('vocabulário da trilha: nível, não passo', () => {
  it('nenhum arquivo de src ou api rotula letra de nível como "Passo"', () => {
    for (const file of files) {
      const src = readFileSync(file, 'utf8');
      expect(src, `${file}: letra de nível não é passo`).not.toMatch(LEVEL_LABEL);
    }
  });

  it('nenhum arquivo de src ou api numera o plano do método como "Passo N"', () => {
    for (const file of files) {
      const src = readFileSync(file, 'utf8');
      expect(src, `${file}: o plano do método tem níveis, não uma escada numerada`).not.toMatch(
        NUMBERED_PLAN
      );
    }
  });

  it('a grade de guias carimba o nível', () => {
    const src = readFileSync('src/pages/guia/index.astro', 'utf8');
    expect(src).toContain('Nível {g.level}');
  });

  it('o card de nível da home não repete a letra que a etiqueta já mostra', () => {
    const src = readFileSync('src/pages/index.astro', 'utf8');
    expect(src).toContain("A: 'Reserva & Poupança'");
    expect(src).toContain("B: 'Renda Fixa & Inflação'");
    expect(src).toContain("C: 'Dividendos & FIIs'");
    expect(src).toContain('<span class="level-tag">Nível {lvl}</span>');
  });

  it('o motor que o HeroIA importa responde em níveis', () => {
    levelsIn(liveEngine());
  });

  it('a função serverless responde em níveis e instrui o modelo a usar nível', () => {
    levelsIn('api/ia.ts');
    const prompt = readFileSync('api/ia.ts', 'utf8').match(/const SYSTEM_PROMPT =[\s\S]*?;/);
    expect(prompt, 'SYSTEM_PROMPT ausente em api/ia.ts').not.toBeNull();
    expect(prompt![0]).toContain('Nível');
  });
});
