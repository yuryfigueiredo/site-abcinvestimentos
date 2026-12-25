import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

// As tabelas de resultado não cabiam na coluna: com white-space:nowrap no th e no
// td, a largura intrínseca passava da janela (902px necessários contra 494px no
// tablet, 1733px contra 720px com os campos cheios) e sobrava barra horizontal.
// Régua: layout fixo com quebra dentro da célula, e abaixo de 34.99rem cada linha
// vira cartão — o rótulo da célula vem das --label-N, então toda tabela com mais de
// uma coluna precisa declará-las, senão o cartão esconde o que o número significa.

const css = readFileSync('src/styles/global.css', 'utf8');
const pages = [
  'src/pages/calculadoras/renda-fixa.astro',
  'src/pages/calculadoras/juros-compostos.astro',
  'src/pages/calculadoras/divida-cartao.astro',
  'src/pages/calculadoras/dividendos.astro',
  'src/pages/quanto-rende/[produto]/[valor].astro',
  'src/pages/planilha-abc.astro',
];

function groupRule(sel: string) {
  const cell = sel ? `\\s*${sel}` : '';
  const re = new RegExp(`\\.data-table${cell},\\s*\\.abc-table${cell}\\s*\\{([^}]*)\\}`, 'g');
  const blocks: string[] = [];
  let m: RegExpExecArray | null;
  while ((m = re.exec(css))) blocks.push(m[1]);
  return blocks;
}

function tablesIn(file: string) {
  const src = readFileSync(file, 'utf8');
  return [...src.matchAll(/<table\b[^>]*class="[^"]*(?:abc-table|data-table)[^"]*"[^>]*>[\s\S]*?<\/thead>/g)].map(
    (m) => {
      const open = m[0].slice(0, m[0].indexOf('>') + 1);
      return { open, cols: (m[0].match(/<th\b/g) || []).length };
    }
  );
}

describe('tabela cabe na coluna sem barra horizontal', () => {
  it('a tabela distribui largura fixa em vez de empurrar o contêiner', () => {
    const [base] = groupRule('');
    expect(base).toBeDefined();
    expect(base).toContain('table-layout: fixed');
  });

  it('cabeçalho e célula quebram linha dentro da coluna', () => {
    for (const sel of ['th', 'td']) {
      const blocks = groupRule(sel);
      expect(blocks.length, sel).toBeGreaterThan(0);
      expect(blocks.join('\n'), sel).not.toContain('nowrap');
      expect(blocks.some((b) => b.includes('white-space: normal')), sel).toBe(true);
    }
  });

  it('número longo se parte em vez de estourar a célula', () => {
    const [td] = groupRule('td');
    expect(td).toContain('overflow-wrap');
  });

  it('na janela estreita a linha vira cartão com o rótulo de cada célula', () => {
    const card = css.match(/@media \(max-width: 40rem\)\s*\{([\s\S]*?)\n\}/);
    expect(card, 'bloco de cartão mobile').not.toBeNull();
    const body = card![1];
    expect(body).toMatch(/\.abc-table thead\s*\{[^}]*display: none/);
    expect(body).toMatch(/\.abc-table tbody tr\s*\{[^}]*display: block/);
    expect(body).toMatch(/\.abc-table td\s*\{[^}]*display: flex/);
    // Validade de 34 dígitos (input no teto) não pode reabrir a barra: a válvula é quebrar o número.
    expect(body).toContain('overflow-wrap: anywhere');
    for (let n = 2; n <= 5; n++) {
      expect(body, `--label-${n}`).toContain(`content: var(--label-${n})`);
    }
  });

  it('toda tabela declara o rótulo das colunas que o cartão mostra', () => {
    for (const file of pages) {
      const tables = tablesIn(file);
      expect(tables.length, file).toBeGreaterThan(0);
      for (const { open, cols } of tables) {
        for (let c = 2; c <= cols; c++) {
          expect(open, `${file}: --label-${c}`).toContain(`--label-${c}:`);
        }
      }
    }
  });
});
