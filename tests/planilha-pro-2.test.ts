import { describe, it, expect } from 'vitest';
import ExcelJS from 'exceljs';
import JSZip from 'jszip';
import fs from 'node:fs';
import path from 'node:path';

const EXPECTED_TABS_PRO2 = [
  'Comece Aqui',
  'Compras & Vendas',
  'Carteira & Preço Médio',
  'Proventos (Dividendos & FIIs)',
  'Calendário & Renda Passiva',
  'Auxiliar DARF & IRPF',
];

const ERROR_TOKENS = ['#REF!', '#NAME?', '#VALUE!', '#DIV/0!', '#N/A', '#NUM!'];

const CLEAN_FILE = path.resolve('produtos/planilha-pro-2/Planilha-ABC-PRO2-Dividendos-FIIs-IRPF.xlsx');
const DEMO_FILE = path.resolve('produtos/planilha-pro-2/Planilha-ABC-PRO2-Exemplo-Preenchido.xlsx');

function cellResult(cell: ExcelJS.Cell): unknown {
  const v = cell.value;
  if (v && typeof v === 'object' && 'result' in v) return (v as ExcelJS.CellFormulaValue).result;
  return v;
}

function cellFormula(cell: ExcelJS.Cell): string | undefined {
  const v = cell.value;
  if (v && typeof v === 'object' && 'formula' in v) return (v as ExcelJS.CellFormulaValue).formula;
  return undefined;
}

// Nenhuma fórmula pode ser gravada com "=" inicial — o ExcelJS geraria <f>=... inválido
function collectLeadingEquals(wb: ExcelJS.Workbook): string[] {
  const offenders: string[] = [];
  for (const ws of wb.worksheets) {
    ws.eachRow((row) => {
      row.eachCell((cell) => {
        const f = cellFormula(cell);
        if (f && f.startsWith('=')) offenders.push(`${ws.name}!${cell.address}: ${f.slice(0, 40)}`);
      });
    });
  }
  return offenders;
}

// O ExcelJS pode omitir o cached result quando ele é 0 — normalizar para número
function num(cell: ExcelJS.Cell): number {
  const r = cellResult(cell);
  return typeof r === 'number' ? r : 0;
}

async function readZip(filePath: string) {
  return JSZip.loadAsync(fs.readFileSync(filePath));
}

async function load(filePath: string) {
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.readFile(filePath);
  return wb;
}

function collectErrorTexts(wb: ExcelJS.Workbook): string[] {
  const offenders: string[] = [];
  for (const ws of wb.worksheets) {
    ws.eachRow((row) => {
      row.eachCell((cell) => {
        const text = String(cellResult(cell) ?? '');
        if (ERROR_TOKENS.some((token) => text.includes(token))) {
          offenders.push(`${ws.name}!${cell.address}: ${text}`);
        }
      });
    });
  }
  return offenders;
}

describe('Planilha ABC PRO #2 (.xlsx) — Auditoria Automatizada de Qualidade', () => {
  it('Template limpo: 6 abas exatas, zero erros, planilhas de lançamento vazias na linha 5', async () => {
    const wb = await load(CLEAN_FILE);
    expect(wb.worksheets.map((ws) => ws.name)).toEqual(EXPECTED_TABS_PRO2);
    expect(collectErrorTexts(wb)).toEqual([]);
    expect(collectLeadingEquals(wb)).toEqual([]);

    // Zero macros + recálculo completo ao abrir (garantia estrutural no XML do arquivo)
    const zip = await readZip(CLEAN_FILE);
    expect(Object.keys(zip.files).filter((n) => /vba|macro/i.test(n))).toEqual([]);
    const wbXml = await zip.file('xl/workbook.xml')!.async('string');
    expect(wbXml).toContain('fullCalcOnLoad="1"');

    // Células de entrada desbloqueadas devem estar 100% limpas (sem dados fictícios)
    const wsTrades = wb.getWorksheet('Compras & Vendas')!;
    for (const addr of ['A5', 'C5', 'D5', 'E5', 'F5', 'G5', 'H5', 'J5']) {
      expect(wsTrades.getCell(addr).value, `Compras & Vendas!${addr} deve estar vazia`).toBeNull();
    }
    const wsProv = wb.getWorksheet('Proventos (Dividendos & FIIs)')!;
    for (const addr of ['A5', 'D5', 'E5', 'F5', 'G5', 'H5']) {
      expect(wsProv.getCell(addr).value, `Proventos!${addr} deve estar vazia`).toBeNull();
    }
    const wsCart = wb.getWorksheet('Carteira & Preço Médio')!;
    for (const addr of ['A5', 'B5', 'H5']) {
      expect(wsCart.getCell(addr).value, `Carteira!${addr} deve estar vazia`).toBeNull();
    }

    // Totais do arquivo limpo são zero (nada pré-carregado; result 0 pode vir ausente no XML)
    expect(num(wsCart.getCell('F56'))).toBe(0);
    const wsCalc = wb.getWorksheet('Calendário & Renda Passiva')!;
    expect(num(wsCalc.getCell('O9'))).toBe(0);
  });

  it('Template limpo mantém fórmulas nativas e validações (sem macros)', async () => {
    const wb = await load(CLEAN_FILE);
    const wsCart = wb.getWorksheet('Carteira & Preço Médio')!;
    expect(cellFormula(wsCart.getCell('C5'))).toContain('SUMIFS');
    expect(cellFormula(wsCart.getCell('G5'))).toContain('IF(C5>0,F5/C5,0)');
    const wsTrades = wb.getWorksheet('Compras & Vendas')!;
    expect(cellFormula(wsTrades.getCell('I5'))).toContain('IF(E5="Venda"');
    const wsDarf = wb.getWorksheet('Auxiliar DARF & IRPF')!;
    expect(cellFormula(wsDarf.getCell('B6'))).toContain('SUMIFS');
    expect(cellFormula(wsDarf.getCell('K6'))).toContain('IF(B6>20000,MAX(0,N(D6)-N(E6)),0)');

    // Listas suspensas presentes nas células de entrada
    expect(wsTrades.getCell('E5').dataValidation?.type).toBe('list');
    expect(wsTrades.getCell('J5').dataValidation?.type).toBe('list');
    const wsProv = wb.getWorksheet('Proventos (Dividendos & FIIs)')!;
    expect(wsProv.getCell('F5').dataValidation?.type).toBe('list');
  });

  it('Exemplo preenchido: resultados calculados > 0 e amarrados às fórmulas', async () => {
    const wb = await load(DEMO_FILE);
    expect(wb.worksheets.map((ws) => ws.name)).toEqual(EXPECTED_TABS_PRO2);
    expect(collectErrorTexts(wb)).toEqual([]);
    expect(collectLeadingEquals(wb)).toEqual([]);

    const wsTrades = wb.getWorksheet('Compras & Vendas')!;
    expect(cellResult(wsTrades.getCell('I5'))).toBeCloseTo(16052.5, 2); // HGLG11 100×160,50 + 2,50
    expect(wsTrades.getCell('B5').value && 'result' in (wsTrades.getCell('B5').value as object)).toBe(true);

    const wsCart = wb.getWorksheet('Carteira & Preço Médio')!;
    expect(cellResult(wsCart.getCell('C5'))).toBe(100);
    expect(cellResult(wsCart.getCell('E5'))).toBe(100);
    expect(cellResult(wsCart.getCell('G5'))).toBeCloseTo(160.525, 3);
    const totalMercado = cellResult(wsCart.getCell('I56')) as number;
    expect(totalMercado).toBeGreaterThan(0);
    const wsCalcD = wb.getWorksheet('Calendário & Renda Passiva')!;
    expect(num(wsCalcD.getCell('O9'))).toBeGreaterThan(0);

    // Renda passiva: soma dos líquidos por mês == total anual (consistência SUMIFS)
    const wsCalc = wb.getWorksheet('Calendário & Renda Passiva')!;
    let somaMeses = 0;
    for (let m = 1; m <= 12; m++) somaMeses += num(wsCalc.getCell(9, 1 + m));
    expect(somaMeses).toBeCloseTo(num(wsCalc.getCell('O9')), 2);
    expect(num(wsCalc.getCell('B15'))).toBeGreaterThan(0); // YoC > 0

    // DARF: junho tem venda de FII com custo abaixo do realizado → DARF estimada > 0
    const wsDarf = wb.getWorksheet('Auxiliar DARF & IRPF')!;
    expect(cellResult(wsDarf.getCell('H11'))).toBeCloseTo(1918, 2); // MXRF11 200×9,60 − 2,00
    expect(cellResult(wsDarf.getCell('K11'))).toBeCloseTo(23.6, 2); // (1918 − 1800) × 20%
    expect(cellResult(wsDarf.getCell('B10'))).toBeCloseTo(1599, 2); // maio: venda PETR4 50×32,10 − 6,00
    expect(wsDarf.getCell('D10').value).toBe(152); // lucro swing informado (entrada manual)
    expect(num(wsDarf.getCell('K10'))).toBe(0); // maio: vendas 1.599 ≤ 20.000 → swing isenta
    expect(cellResult(wsDarf.getCell('F12'))).toBeCloseTo(3165, 2); // julho: day trade VALE3 50×63,40 − 5,00
    expect(wsDarf.getCell('G12').value).toBe(48); // lucro day trade informado
    expect(cellResult(wsDarf.getCell('K12'))).toBeCloseTo(9.6, 2); // 48 × 20%

    // Bens e Direitos espelha as 50 linhas da Carteira + TOTAL (linha 75)
    expect(cellFormula(wsDarf.getCell('A74'))).toContain("'Carteira & Preço Médio'!$A54");
    expect(cellFormula(wsDarf.getCell('E75'))).toContain('SUM(E25:E74)');
    expect(num(wsDarf.getCell('E75'))).toBeGreaterThan(0);
  });
});
