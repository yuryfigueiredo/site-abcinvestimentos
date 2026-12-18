import ExcelJS from 'exceljs';
import fs from 'node:fs/promises';
import path from 'node:path';

// Planilha PRO #2 — Rastreador de Dividendos, FIIs & Apuração de DARF/IRPF
// Same visual pattern as build-planilha-abc.mjs: ExcelJS, emerald/gold palette,
// native formulas only (zero VBA macros), fullCalcOnLoad, locked-vs-unlocked cells.

const COLORS = {
  headerDark: 'FF064E3B',
  headerMid: 'FF047857',
  accentEmerald: 'FF10B981',
  accentGold: 'FFD97706',
  inputFill: 'FFECFDF5',
  calcFill: 'FFF8FAFC',
  zebraFill: 'FFF1F5F9',
  white: 'FFFFFFFF',
  borderLight: 'FFCBD5E1',
  borderEmerald: 'FF6EE7B7',
  textDark: 'FF0F172A',
  textMuted: 'FF475569',
};

const CURRENCY_FMT = '"R$" #,##0.00;("R$" #,##0.00);"-"';
const PERCENT_FMT = '0.0%';
const INT_FMT = '#,##0';
const DATE_FMT = 'DD/MM/YYYY';

const DATA_START = 5; // first data row on the ledger sheets
const TRADE_ROWS = 500;
const PROVENTO_ROWS = 500;
const CARTERA_ROWS = 50;

const MONTHS_PT = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];
const MONTHS_SHORT = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];

const REGIMES = [
  'Isento (FII / Dividendo até limite)',
  'Tributado Fonte (JCP 15%)',
  'Retenção Lei 15.270/2025 (10% > R$ 50k/mês)',
];

function styleHeaderRow(row, bgArgb = COLORS.headerDark) {
  row.height = 26;
  row.eachCell((cell) => {
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: bgArgb } };
    cell.font = { name: 'Segoe UI', size: 10, bold: true, color: { argb: COLORS.white } };
    cell.alignment = { vertical: 'middle', horizontal: 'center', wrapText: true };
    cell.border = {
      top: { style: 'thin', color: { argb: COLORS.headerMid } },
      bottom: { style: 'medium', color: { argb: COLORS.accentEmerald } },
      left: { style: 'thin', color: { argb: COLORS.headerMid } },
      right: { style: 'thin', color: { argb: COLORS.headerMid } },
    };
    cell.protection = { locked: true };
  });
}

function styleBanner(sheet, title, subtitle, maxCol = 8) {
  sheet.mergeCells(1, 1, 1, maxCol);
  sheet.mergeCells(2, 1, 2, maxCol);

  const r1 = sheet.getRow(1);
  r1.height = 32;
  const c1 = sheet.getCell(1, 1);
  c1.value = title;
  c1.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: COLORS.headerDark } };
  c1.font = { name: 'Segoe UI', size: 14, bold: true, color: { argb: COLORS.white } };
  c1.alignment = { vertical: 'middle', horizontal: 'left', indent: 1 };

  const r2 = sheet.getRow(2);
  r2.height = 22;
  const c2 = sheet.getCell(2, 1);
  c2.value = subtitle;
  c2.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: COLORS.headerMid } };
  c2.font = { name: 'Segoe UI', size: 9.5, italic: true, color: { argb: 'FFD1FAE5' } };
  c2.alignment = { vertical: 'middle', horizontal: 'left', indent: 1 };
}

function markEditable(cell, numFmt = null, align = 'left') {
  cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: COLORS.inputFill } };
  cell.font = { name: 'Segoe UI', size: 10, bold: false, color: { argb: COLORS.textDark } };
  cell.alignment = { vertical: 'middle', horizontal: align };
  cell.border = {
    top: { style: 'thin', color: { argb: COLORS.borderEmerald } },
    bottom: { style: 'thin', color: { argb: COLORS.borderEmerald } },
    left: { style: 'thin', color: { argb: COLORS.borderEmerald } },
    right: { style: 'thin', color: { argb: COLORS.borderEmerald } },
  };
  if (numFmt) cell.numFmt = numFmt;
  cell.protection = { locked: false };
}

function markCalculated(cell, numFmt = null, align = 'right', bold = false) {
  cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: COLORS.calcFill } };
  cell.font = { name: 'Segoe UI', size: 10, bold, color: { argb: COLORS.textDark } };
  cell.alignment = { vertical: 'middle', horizontal: align };
  cell.border = {
    top: { style: 'thin', color: { argb: COLORS.borderLight } },
    bottom: { style: 'thin', color: { argb: COLORS.borderLight } },
    left: { style: 'thin', color: { argb: COLORS.borderLight } },
    right: { style: 'thin', color: { argb: COLORS.borderLight } },
  };
  if (numFmt) cell.numFmt = numFmt;
  cell.protection = { locked: true };
}

function styleStatic(sheet, row, col, text, { bold = false, italic = false, size = 10, color = COLORS.textDark } = {}) {
  const cell = sheet.getCell(row, col);
  cell.value = text;
  cell.font = { name: 'Segoe UI', size, bold, italic, color: { argb: color } };
  cell.alignment = { vertical: 'middle', horizontal: 'left', wrapText: true };
  cell.protection = { locked: true };
  return cell;
}

function addListValidation(cell, formulae) {
  cell.dataValidation = { type: 'list', allowBlank: true, formulae };
}

// ---------------------------------------------------------------------------
// Demo dataset (only for the "Exemplo Preenchido" workbook)
// ---------------------------------------------------------------------------

const DEMO_TRADES = [
  { date: '2026-01-10', ticker: 'HGLG11', classe: 'FII', operacao: 'Compra', qtd: 100, price: 160.5, fees: 2.5, mod: 'Swing Trade' },
  { date: '2026-01-10', ticker: 'MXRF11', classe: 'FII', operacao: 'Compra', qtd: 1000, price: 9.45, fees: 0, mod: 'Swing Trade' },
  { date: '2026-02-12', ticker: 'PETR4', classe: 'Ação', operacao: 'Compra', qtd: 200, price: 28.9, fees: 8, mod: 'Swing Trade' },
  { date: '2026-02-12', ticker: 'VALE3', classe: 'Ação', operacao: 'Compra', qtd: 150, price: 62.3, fees: 6.5, mod: 'Swing Trade' },
  { date: '2026-03-05', ticker: 'KNRI11', classe: 'FII', operacao: 'Compra', qtd: 80, price: 142.1, fees: 3, mod: 'Swing Trade' },
  { date: '2026-03-05', ticker: 'ITSA4', classe: 'Ação', operacao: 'Compra', qtd: 500, price: 11.2, fees: 0, mod: 'Swing Trade' },
  { date: '2026-04-07', ticker: 'VGHF11', classe: 'FII', operacao: 'Compra', qtd: 100, price: 99.9, fees: 3, mod: 'Swing Trade' },
  { date: '2026-04-07', ticker: 'BBAS3', classe: 'Ação', operacao: 'Compra', qtd: 120, price: 24.6, fees: 4, mod: 'Swing Trade' },
  { date: '2026-05-15', ticker: 'PETR4', classe: 'Ação', operacao: 'Venda', qtd: 50, price: 32.1, fees: 6, mod: 'Swing Trade' },
  { date: '2026-06-20', ticker: 'MXRF11', classe: 'FII', operacao: 'Venda', qtd: 200, price: 9.6, fees: 2, mod: 'Swing Trade' },
  { date: '2026-07-10', ticker: 'VALE3', classe: 'Ação', operacao: 'Venda', qtd: 50, price: 63.4, fees: 5, mod: 'Day Trade' },
];

const DEMO_PROVENTOS = [
  { date: '2026-02-05', ticker: 'HGLG11', classe: 'FII', regime: 0, bruto: 128.5, ir: 0 },
  { date: '2026-02-05', ticker: 'MXRF11', classe: 'FII', regime: 0, bruto: 95, ir: 0 },
  { date: '2026-02-15', ticker: 'PETR4', classe: 'Ação', regime: 0, bruto: 210, ir: 0 },
  { date: '2026-03-05', ticker: 'KNRI11', classe: 'FII', regime: 0, bruto: 101.6, ir: 0 },
  { date: '2026-03-20', ticker: 'VALE3', classe: 'Ação', regime: 0, bruto: 300, ir: 0 },
  { date: '2026-04-05', ticker: 'HGLG11', classe: 'FII', regime: 0, bruto: 128.5, ir: 0 },
  { date: '2026-04-05', ticker: 'MXRF11', classe: 'FII', regime: 0, bruto: 95, ir: 0 },
  { date: '2026-04-20', ticker: 'ITSA4', classe: 'JCP', regime: 1, bruto: 180, ir: 27 },
  { date: '2026-05-05', ticker: 'MXRF11', classe: 'FII', regime: 0, bruto: 95, ir: 0 },
  { date: '2026-05-05', ticker: 'KNRI11', classe: 'FII', regime: 0, bruto: 101.6, ir: 0 },
  { date: '2026-05-15', ticker: 'BBAS3', classe: 'Ação', regime: 0, bruto: 240, ir: 0 },
  { date: '2026-06-05', ticker: 'HGLG11', classe: 'FII', regime: 0, bruto: 128.5, ir: 0 },
  { date: '2026-06-05', ticker: 'VGHF11', classe: 'FII', regime: 0, bruto: 90, ir: 0 },
  { date: '2026-06-15', ticker: 'PETR4', classe: 'Ação', regime: 2, bruto: 500, ir: 50 },
];

const DEMO_QUOTES = { HGLG11: 162.3, MXRF11: 9.58, KNRI11: 143.75, VGHF11: 100.2, PETR4: 33.4, VALE3: 61.2, ITSA4: 11.45, BBAS3: 23.85 };
const DEMO_TICKERS = ['HGLG11', 'MXRF11', 'KNRI11', 'VGHF11', 'PETR4', 'VALE3', 'ITSA4', 'BBAS3'];
const DEMO_CLASSE = { HGLG11: 'FII', MXRF11: 'FII', KNRI11: 'FII', VGHF11: 'FII', PETR4: 'Ação', VALE3: 'Ação', ITSA4: 'Ação', BBAS3: 'Ação' };
const DEMO_FII_COST = { 6: 1800 }; // custo de aquisição das vendas de FII em junho
const DEMO_LUCRO_SWING = { 5: 152 }; // ganho de capital informado na venda swing de maio (PETR4)
const DEMO_LUCRO_DAY = { 7: 48 }; // ganho de capital do day trade de julho (VALE3)
const DEMO_PREJU_SWING = {}; // sem prejuízo acumulável no exemplo

function tradeTotal(t) {
  return t.operacao === 'Venda' ? t.qtd * t.price - t.fees : t.qtd * t.price + t.fees;
}
function monthOf(dateStr) {
  return Number(dateStr.slice(5, 7));
}

// Derived aggregates used as cached formula results for the demo file
function demoAggregates() {
  const byTicker = {};
  for (const t of DEMO_TRADES) {
    const b = (byTicker[t.ticker] ||= { bought: 0, sold: 0, cost: 0 });
    if (t.operacao === 'Compra') {
      b.bought += t.qtd;
      b.cost += tradeTotal(t);
    } else {
      b.sold += t.qtd;
    }
  }
  const carteira = DEMO_TICKERS.map((tk) => {
    const a = byTicker[tk];
    const pos = a.bought - a.sold;
    const avg = a.bought > 0 ? a.cost / a.bought : 0;
    const quote = DEMO_QUOTES[tk];
    const market = pos * quote;
    return { tk, bought: a.bought, sold: a.sold, pos, cost: a.cost, avg, quote, market };
  });
  const totalMarket = carteira.reduce((s, c) => s + c.market, 0);
  const totalCost = carteira.reduce((s, c) => s + c.cost, 0);

  const net = (p) => p.bruto - p.ir;
  const perClassMonth = { FII: Array(13).fill(0), 'Ação': Array(13).fill(0), JCP: Array(13).fill(0), TOTAL: Array(13).fill(0) };
  for (const p of DEMO_PROVENTOS) {
    const m = monthOf(p.date);
    perClassMonth[p.classe][m] += net(p);
    perClassMonth.TOTAL[m] += net(p);
  }
  const total12 = perClassMonth.TOTAL.reduce((s, v) => s + v, 0);

  const vendas = { swing: Array(13).fill(0), day: Array(13).fill(0), fii: Array(13).fill(0) };
  for (const t of DEMO_TRADES) {
    if (t.operacao !== 'Venda') continue;
    const m = monthOf(t.date);
    if (t.classe === 'Ação') vendas[t.mod === 'Day Trade' ? 'day' : 'swing'][m] += tradeTotal(t);
    if (t.classe === 'FII') vendas.fii[m] += tradeTotal(t);
  }
  return { carteira, totalMarket, totalCost, perClassMonth, total12, vendas };
}

// ---------------------------------------------------------------------------
// Workbook builder
// ---------------------------------------------------------------------------

async function createPlanilhaPro2({ isDemo = false } = {}) {
  const wb = new ExcelJS.Workbook();
  wb.creator = 'ABC Investimentos (abcinvestimentos.com.br)';
  wb.lastModifiedBy = 'ABC Investimentos';
  wb.created = new Date('2026-12-17T12:00:00Z');
  wb.modified = new Date('2026-12-17T12:00:00Z');
  wb.calcProperties.fullCalcOnLoad = true;

  const agg = isDemo ? demoAggregates() : null;
  const trades = isDemo ? DEMO_TRADES : [];
  const proventos = isDemo ? DEMO_PROVENTOS : [];

  // =========================================================================
  // Sheet 1 — Comece Aqui
  // =========================================================================
  const s1 = wb.addWorksheet('Comece Aqui', { views: [{ showGridLines: false }] });
  s1.columns = [{ width: 16 }, { width: 14 }, { width: 14 }, { width: 14 }, { width: 14 }, { width: 14 }, { width: 14 }, { width: 14 }];
  styleBanner(s1, 'Planilha ABC PRO #2 — Dividendos, FIIs & Apuração de DARF/IRPF', 'Ferramenta auxiliar 100% sem macros (VBA) • Excel • Google Sheets • LibreOffice', 8);

  styleStatic(s1, 4, 1, 'LEGENDA DE CORES', { bold: true, color: COLORS.headerDark });
  const legendEditable = s1.getCell(5, 1);
  legendEditable.value = 'Preencha aqui';
  markEditable(legendEditable);
  styleStatic(s1, 5, 2, '← Célula verde-claro: entrada manual (desbloqueada).');
  const legendCalc = s1.getCell(6, 1);
  legendCalc.value = 1234.56;
  markCalculated(legendCalc, CURRENCY_FMT);
  styleStatic(s1, 6, 2, '← Célula cinza: cálculo automático (protegido, mas SEM senha para auditar).');

  styleStatic(s1, 8, 1, 'GUIA EM 4 PASSOS', { bold: true, color: COLORS.headerDark });
  styleStatic(s1, 9, 1, '1. Aba "Compras & Vendas": lance cada ordem (data, ticker, classe, operação, quantidade, preço e taxas). O valor total calcula sozinho.');
  styleStatic(s1, 10, 1, '2. Aba "Carteira & Preço Médio": informe só o ticker e a cotação atual — preço médio ponderado, posição e resultado aparecem automaticamente.');
  styleStatic(s1, 11, 1, '3. Aba "Proventos": registre dividendos, rendimentos de FIIs e JCP com o regime tributário correto (lista suspensa).');
  styleStatic(s1, 12, 1, '4. Abas "Calendário & Renda Passiva" e "Auxiliar DARF & IRPF": acompanhe a renda mensal, o Yield on Cost e a estimativa auxiliar de DARF.');

  styleStatic(s1, 14, 1, 'AVISO LEGAL (leia com atenção)', { bold: true, color: COLORS.accentGold });
  styleStatic(s1, 15, 1, 'Esta planilha é uma ferramenta educativa e auxiliar de organização pessoal. Ela NÃO substitui a apuração oficial nem a orientação de um contador,');
  styleStatic(s1, 16, 1, 'e NÃO constitui recomendação de compra, venda ou análise de valores mobiliários nos termos das normas da CVM.');
  styleStatic(s1, 17, 1, 'Alíquotas, faixas de isenção e regras (incluindo a Lei 15.270/2025) podem mudar — confirme a legislação vigente antes de emitir qualquer DARF.');

  // =========================================================================
  // Sheet 2 — Compras & Vendas
  // =========================================================================
  const s2 = wb.addWorksheet('Compras & Vendas', { views: [{ state: 'frozen', ySplit: 4 }] });
  s2.columns = [
    { width: 12 }, { width: 10 }, { width: 10 }, { width: 9 }, { width: 10 },
    { width: 11 }, { width: 13 }, { width: 12 }, { width: 14 }, { width: 13 },
    { width: 4 }, { width: 4 }, { width: 6 },
  ];
  styleBanner(s2, 'Compras & Vendas', 'Lance cada ordem de compra ou venda — os cálculos das outras abas dependem desta', 10);
  const s2Header = s2.getRow(4);
  s2Header.values = ['Data', 'Mês/Ano (auto)', 'Ticker', 'Classe', 'Operação', 'Quantidade', 'Preço Unitário (R$)', 'Taxas/Emolum. (R$)', 'Valor Total (R$)', 'Modalidade', '', 'Mês# (aux)', 'Ano# (aux)'];
  styleHeaderRow(s2Header);

  for (let i = 0; i < TRADE_ROWS; i++) {
    const rIdx = DATA_START + i;
    const row = s2.getRow(rIdx);
    const t = trades[i];

    row.getCell(1).value = t ? new Date(`${t.date}T12:00:00Z`) : null;
    markEditable(row.getCell(1), DATE_FMT, 'center');
    row.getCell(2).value = { formula: `IF(A${rIdx}="","",L${rIdx}&"/"&M${rIdx})`, result: t ? `${monthOf(t.date)}/${t.date.slice(0, 4)}` : '' };
    markCalculated(row.getCell(2), null, 'center');
    row.getCell(3).value = t ? t.ticker : null;
    markEditable(row.getCell(3), null, 'center');
    row.getCell(4).value = t ? t.classe : null;
    markEditable(row.getCell(4), null, 'center');
    addListValidation(row.getCell(4), ['"FII,Ação,ETF,BDR"']);
    row.getCell(5).value = t ? t.operacao : null;
    markEditable(row.getCell(5), null, 'center');
    addListValidation(row.getCell(5), ['"Compra,Venda"']);
    row.getCell(6).value = t ? t.qtd : null;
    markEditable(row.getCell(6), INT_FMT, 'right');
    row.getCell(7).value = t ? t.price : null;
    markEditable(row.getCell(7), CURRENCY_FMT, 'right');
    row.getCell(8).value = t ? t.fees : null;
    markEditable(row.getCell(8), CURRENCY_FMT, 'right');
    row.getCell(9).value = { formula: `IF(A${rIdx}="","",IF(E${rIdx}="Venda",F${rIdx}*G${rIdx}-H${rIdx},F${rIdx}*G${rIdx}+H${rIdx}))`, result: t ? tradeTotal(t) : '' };
    markCalculated(row.getCell(9), CURRENCY_FMT, 'right', true);
    row.getCell(10).value = t ? t.mod : null;
    markEditable(row.getCell(10), null, 'center');
    addListValidation(row.getCell(10), ['"Swing Trade,Day Trade"']);
    // hidden numeric helpers feeding the SUMIFS in other sheets (L = month, M = year)
    row.getCell(12).value = { formula: `IF(A${rIdx}="","",MONTH(A${rIdx}))`, result: t ? monthOf(t.date) : '' };
    markCalculated(row.getCell(12), INT_FMT, 'center');
    row.getCell(13).value = { formula: `IF(A${rIdx}="","",YEAR(A${rIdx}))`, result: t ? Number(t.date.slice(0, 4)) : '' };
    markCalculated(row.getCell(13), INT_FMT, 'center');
  }
  s2.getColumn(11).hidden = true;
  s2.getColumn(12).hidden = true;
  s2.getColumn(13).hidden = true;

  // =========================================================================
  // Sheet 3 — Carteira & Preço Médio
  // =========================================================================
  const s3 = wb.addWorksheet('Carteira & Preço Médio', { views: [{ state: 'frozen', ySplit: 4 }] });
  s3.columns = [
    { width: 10 }, { width: 9 }, { width: 12 }, { width: 12 }, { width: 11 },
    { width: 15 }, { width: 14 }, { width: 14 }, { width: 16 }, { width: 17 }, { width: 11 }, { width: 12 },
  ];
  styleBanner(s3, 'Carteira & Preço Médio', 'Informe o ticker (igual à aba Compras & Vendas) e a cotação atual — o resto é automático', 12);
  const s3Header = s3.getRow(4);
  s3Header.values = ['Ticker', 'Classe', 'Qtd Comprada', 'Qtd Vendida', 'Posição Atual', 'Custo Comprado (R$)', 'Preço Médio (R$)', 'Cotação Atual (R$)', 'Valor de Mercado (R$)', 'Resultado N. Realizado (R$)', 'Resultado (%)', '% na Carteira'];
  styleHeaderRow(s3Header);

  for (let i = 0; i < CARTERA_ROWS; i++) {
    const rIdx = DATA_START + i;
    const row = s3.getRow(rIdx);
    const c = agg ? agg.carteira[i] : null;
    const tk = c ? c.tk : null;

    row.getCell(1).value = tk;
    markEditable(row.getCell(1), null, 'center');
    row.getCell(2).value = tk ? DEMO_CLASSE[tk] : null;
    markEditable(row.getCell(2), null, 'center');
    addListValidation(row.getCell(2), ['"FII,Ação,ETF,BDR"']);
    row.getCell(3).value = { formula: `IF($A${rIdx}="","",SUMIFS('Compras & Vendas'!$F$5:$F$504,'Compras & Vendas'!$C$5:$C$504,$A${rIdx},'Compras & Vendas'!$E$5:$E$504,"Compra"))`, result: c ? c.bought : '' };
    markCalculated(row.getCell(3), INT_FMT);
    row.getCell(4).value = { formula: `IF($A${rIdx}="","",SUMIFS('Compras & Vendas'!$F$5:$F$504,'Compras & Vendas'!$C$5:$C$504,$A${rIdx},'Compras & Vendas'!$E$5:$E$504,"Venda"))`, result: c ? c.sold : '' };
    markCalculated(row.getCell(4), INT_FMT);
    row.getCell(5).value = { formula: `IF($A${rIdx}="","",C${rIdx}-D${rIdx})`, result: c ? c.pos : '' };
    markCalculated(row.getCell(5), INT_FMT, 'right', true);
    row.getCell(6).value = { formula: `IF($A${rIdx}="","",SUMIFS('Compras & Vendas'!$I$5:$I$504,'Compras & Vendas'!$C$5:$C$504,$A${rIdx},'Compras & Vendas'!$E$5:$E$504,"Compra"))`, result: c ? c.cost : '' };
    markCalculated(row.getCell(6), CURRENCY_FMT);
    row.getCell(7).value = { formula: `IF($A${rIdx}="","",IF(C${rIdx}>0,F${rIdx}/C${rIdx},0))`, result: c ? c.avg : '' };
    markCalculated(row.getCell(7), CURRENCY_FMT, 'right', true);
    row.getCell(8).value = c ? c.quote : null;
    markEditable(row.getCell(8), CURRENCY_FMT, 'right');
    row.getCell(9).value = { formula: `IF($A${rIdx}="","",E${rIdx}*H${rIdx})`, result: c ? c.market : '' };
    markCalculated(row.getCell(9), CURRENCY_FMT);
    row.getCell(10).value = { formula: `IF($A${rIdx}="","",I${rIdx}-E${rIdx}*G${rIdx})`, result: c ? c.market - c.pos * c.avg : '' };
    markCalculated(row.getCell(10), CURRENCY_FMT);
    row.getCell(11).value = { formula: `IF($A${rIdx}="","",IF(E${rIdx}*G${rIdx}>0,J${rIdx}/(E${rIdx}*G${rIdx}),0))`, result: c ? (c.pos * c.avg > 0 ? (c.market - c.pos * c.avg) / (c.pos * c.avg) : 0) : '' };
    markCalculated(row.getCell(11), PERCENT_FMT);
    row.getCell(12).value = { formula: `IF($A${rIdx}="","",IF($I$56>0,I${rIdx}/$I$56,0))`, result: c ? (agg.totalMarket > 0 ? c.market / agg.totalMarket : 0) : '' };
    markCalculated(row.getCell(12), PERCENT_FMT);
  }
  const totalRow3 = s3.getRow(56);
  styleStatic(s3, 56, 1, 'TOTAL', { bold: true });
  totalRow3.getCell(6).value = { formula: 'SUM(F5:F54)', result: agg ? agg.totalCost : 0 };
  markCalculated(totalRow3.getCell(6), CURRENCY_FMT, 'right', true);
  totalRow3.getCell(9).value = { formula: 'SUM(I5:I54)', result: agg ? agg.totalMarket : 0 };
  markCalculated(totalRow3.getCell(9), CURRENCY_FMT, 'right', true);

  // =========================================================================
  // Sheet 4 — Proventos (Dividendos & FIIs)
  // =========================================================================
  const s4 = wb.addWorksheet('Proventos (Dividendos & FIIs)', { views: [{ state: 'frozen', ySplit: 4 }] });
  s4.columns = [
    { width: 13 }, { width: 7 }, { width: 7 }, { width: 10 }, { width: 9 },
    { width: 38 }, { width: 14 }, { width: 13 }, { width: 15 },
  ];
  styleBanner(s4, 'Proventos (Dividendos & FIIs)', 'Registre cada pagamento recebido: valor bruto, IR retido na fonte e o regime tributário', 9);
  const s4Header = s4.getRow(4);
  s4Header.values = ['Data Pagamento', 'Mês', 'Ano', 'Ticker', 'Classe', 'Regime Tributário', 'Valor Bruto (R$)', 'IR Retido (R$)', 'Valor Líquido (R$)'];
  styleHeaderRow(s4Header);

  // Hidden dropdown source (options contain commas, so a range reference is required)
  s4.getCell(1, 11).value = 'Regimes (lista suspensa)';
  REGIMES.forEach((rg, i) => {
    s4.getCell(2 + i, 11).value = rg;
  });
  s4.getColumn(11).hidden = true;

  for (let i = 0; i < PROVENTO_ROWS; i++) {
    const rIdx = DATA_START + i;
    const row = s4.getRow(rIdx);
    const p = proventos[i];

    row.getCell(1).value = p ? new Date(`${p.date}T12:00:00Z`) : null;
    markEditable(row.getCell(1), DATE_FMT, 'center');
    row.getCell(2).value = { formula: `IF(A${rIdx}="","",MONTH(A${rIdx}))`, result: p ? monthOf(p.date) : '' };
    markCalculated(row.getCell(2), INT_FMT, 'center');
    row.getCell(3).value = { formula: `IF(A${rIdx}="","",YEAR(A${rIdx}))`, result: p ? Number(p.date.slice(0, 4)) : '' };
    markCalculated(row.getCell(3), INT_FMT, 'center');
    row.getCell(4).value = p ? p.ticker : null;
    markEditable(row.getCell(4), null, 'center');
    row.getCell(5).value = p ? p.classe : null;
    markEditable(row.getCell(5), null, 'center');
    addListValidation(row.getCell(5), ['"FII,Ação,JCP,Outro"']);
    row.getCell(6).value = p ? REGIMES[p.regime] : null;
    markEditable(row.getCell(6));
    addListValidation(row.getCell(6), ['$K$2:$K$4']);
    row.getCell(7).value = p ? p.bruto : null;
    markEditable(row.getCell(7), CURRENCY_FMT, 'right');
    row.getCell(8).value = p ? p.ir : null;
    markEditable(row.getCell(8), CURRENCY_FMT, 'right');
    row.getCell(9).value = { formula: `IF(A${rIdx}="","",G${rIdx}-N(H${rIdx}))`, result: p ? p.bruto - p.ir : '' };
    markCalculated(row.getCell(9), CURRENCY_FMT, 'right', true);
  }

  // =========================================================================
  // Sheet 5 — Calendário & Renda Passiva  (Excel limits sheet names to 31 chars)
  // =========================================================================
  const s5 = wb.addWorksheet('Calendário & Renda Passiva', { views: [{ state: 'frozen', ySplit: 5 }] });
  s5.columns = [{ width: 16 }, ...Array(12).fill({ width: 12 }), { width: 15 }, { width: 15 }];
  styleBanner(s5, 'Calendário Anual & Renda Passiva', 'Matriz automática de proventos líquidos por mês e classe + indicadores de renda passiva', 15);
  styleStatic(s5, 3, 1, 'Ano de referência:', { bold: true });
  const anoCell5 = s5.getCell(3, 4);
  anoCell5.value = 2026;
  markEditable(anoCell5, INT_FMT, 'center');

  const s5Header = s5.getRow(5);
  s5Header.values = ['Classe', ...MONTHS_SHORT, 'Média Mensal', 'Total Anual'];
  styleHeaderRow(s5Header);

  const classRows = [['FIIs', 'FII'], ['Ações', 'Ação'], ['JCP', 'JCP']];
  classRows.forEach(([label, cls], ri) => {
    const rIdx = 6 + ri;
    const yearTotal = agg ? Number(agg.perClassMonth[cls].reduce((s, v) => s + v, 0).toFixed(2)) : 0;
    styleStatic(s5, rIdx, 1, label, { bold: true });
    for (let m = 1; m <= 12; m++) {
      const cell = s5.getCell(rIdx, 1 + m);
      cell.value = {
        formula: `SUMIFS('Proventos (Dividendos & FIIs)'!$I$5:$I$504,'Proventos (Dividendos & FIIs)'!$B$5:$B$504,${m},'Proventos (Dividendos & FIIs)'!$C$5:$C$504,$D$3,'Proventos (Dividendos & FIIs)'!$E$5:$E$504,"${cls}")`,
        result: agg ? Number(agg.perClassMonth[cls][m].toFixed(2)) : 0,
      };
      markCalculated(cell, CURRENCY_FMT);
    }
    s5.getCell(rIdx, 14).value = { formula: `AVERAGE(B${rIdx}:M${rIdx})`, result: Number((yearTotal / 12).toFixed(2)) };
    markCalculated(s5.getCell(rIdx, 14), CURRENCY_FMT);
    s5.getCell(rIdx, 15).value = { formula: `SUM(B${rIdx}:M${rIdx})`, result: yearTotal };
    markCalculated(s5.getCell(rIdx, 15), CURRENCY_FMT, 'right', true);
  });
  styleStatic(s5, 9, 1, 'Total Líquido', { bold: true, color: COLORS.headerDark });
  for (let m = 1; m <= 12; m++) {
    const cell = s5.getCell(9, 1 + m);
    cell.value = {
      formula: `SUMIFS('Proventos (Dividendos & FIIs)'!$I$5:$I$504,'Proventos (Dividendos & FIIs)'!$B$5:$B$504,${m},'Proventos (Dividendos & FIIs)'!$C$5:$C$504,$D$3)`,
      result: agg ? Number(agg.perClassMonth.TOTAL[m].toFixed(2)) : 0,
    };
    markCalculated(cell, CURRENCY_FMT, 'right', true);
  }
  s5.getCell(9, 14).value = { formula: 'AVERAGE(B9:M9)', result: agg ? Number((agg.total12 / 12).toFixed(2)) : 0 };
  markCalculated(s5.getCell(9, 14), CURRENCY_FMT, 'right', true);
  s5.getCell(9, 15).value = { formula: 'SUM(B9:M9)', result: agg ? Number(agg.total12.toFixed(2)) : 0 };
  markCalculated(s5.getCell(9, 15), CURRENCY_FMT, 'right', true);

  styleStatic(s5, 11, 1, 'INDICADORES DE RENDA PASSIVA', { bold: true, color: COLORS.headerDark });
  const kpis = [
    ['Custo total da carteira (R$)', "'Carteira & Preço Médio'!$F$56", agg ? Number(agg.totalCost.toFixed(2)) : 0, CURRENCY_FMT],
    ['Proventos líquidos 12m (R$)', 'O9', agg ? Number(agg.total12.toFixed(2)) : 0, CURRENCY_FMT],
    ['Renda passiva média mensal (R$)', 'IF(O9=0,0,O9/12)', agg ? Number((agg.total12 / 12).toFixed(2)) : 0, CURRENCY_FMT],
    ['Yield on Cost (YoC) anual', 'IF(B12>0,B13/B12,0)', agg && agg.totalCost > 0 ? Number((agg.total12 / agg.totalCost).toFixed(4)) : 0, PERCENT_FMT],
    ['Meta de renda passiva mensal (R$)', null, isDemo ? 350 : null, CURRENCY_FMT],
    ['% da meta atingido', 'IF(B16>0,B14/B16,0)', agg && isDemo ? Number(((agg.total12 / 12) / 350).toFixed(4)) : 0, PERCENT_FMT],
  ];
  kpis.forEach(([label, formula, result, fmt], i) => {
    const rIdx = 12 + i;
    styleStatic(s5, rIdx, 1, label, { bold: true });
    const cell = s5.getCell(rIdx, 2);
    if (formula) {
      cell.value = { formula, result };
      markCalculated(cell, fmt, 'right', true);
    } else {
      cell.value = result;
      markEditable(cell, fmt, 'right');
    }
  });

  // =========================================================================
  // Sheet 6 — Auxiliar DARF & IRPF
  // =========================================================================
  const s6 = wb.addWorksheet('Auxiliar DARF & IRPF', { views: [{ state: 'frozen', ySplit: 5 }] });
  s6.columns = [
    { width: 12 }, { width: 16 }, { width: 26 }, { width: 18 }, { width: 18 },
    { width: 16 }, { width: 18 }, { width: 15 }, { width: 16 }, { width: 16 }, { width: 15 },
  ];
  styleBanner(s6, 'Auxiliar DARF & IRPF', 'Estimativa auxiliar da apuração mensal — confira sempre com seu contador antes de emitir o DARF', 11);
  styleStatic(s6, 3, 1, 'Ano de referência:', { bold: true });
  const anoCell6 = s6.getCell(3, 4);
  anoCell6.value = 2026;
  markEditable(anoCell6, INT_FMT, 'center');

  const s6Header = s6.getRow(5);
  s6Header.values = [
    'Mês', 'Vendas Ações Swing (R$)', 'Faixa Isenção (swing)', 'Lucro Líquido Swing Ações (R$)', 'Prejuízo Compensável Swing (R$)',
    'Vendas Day Trade (R$)', 'Lucro Líquido Day Trade (R$)', 'Vendas FIIs (R$)', 'Custo Aquisição FIIs (R$)', 'Base Tributável Est. (R$)', 'DARF Estimada (R$)',
  ];
  styleHeaderRow(s6Header);

  const sumifsVendas = (cls, mod, m) =>
    `SUMIFS('Compras & Vendas'!$I$5:$I$504,'Compras & Vendas'!$L$5:$L$504,${m},'Compras & Vendas'!$M$5:$M$504,$D$3,'Compras & Vendas'!$D$5:$D$504,"${cls}",'Compras & Vendas'!$E$5:$E$504,"Venda"${mod ? `,'Compras & Vendas'!$J$5:$J$504,"${mod}"` : ''})`;

  let totalBase = 0;
  let totalDarf = 0;
  let totalLucroSwing = 0;
  let totalLucroDay = 0;
  for (let m = 1; m <= 12; m++) {
    const rIdx = 5 + m;
    const swing = agg ? Number(agg.vendas.swing[m].toFixed(2)) : 0;
    const day = agg ? Number(agg.vendas.day[m].toFixed(2)) : 0;
    const fii = agg ? Number(agg.vendas.fii[m].toFixed(2)) : 0;
    const lucroSwing = isDemo && DEMO_LUCRO_SWING[m] ? DEMO_LUCRO_SWING[m] : null;
    const lucroDay = isDemo && DEMO_LUCRO_DAY[m] ? DEMO_LUCRO_DAY[m] : null;
    const fiiCost = isDemo && DEMO_FII_COST[m] ? DEMO_FII_COST[m] : null;
    const prejuSwing = isDemo && DEMO_PREJU_SWING[m] ? DEMO_PREJU_SWING[m] : null;

    styleStatic(s6, rIdx, 1, MONTHS_PT[m - 1], { bold: true });
    s6.getCell(rIdx, 2).value = { formula: sumifsVendas('Ação', 'Swing Trade', m), result: swing };
    markCalculated(s6.getCell(rIdx, 2), CURRENCY_FMT);
    s6.getCell(rIdx, 3).value = { formula: `IF(B${rIdx}<=20000,"Até R$ 20.000/mês — isenta (swing)","Acima de R$ 20.000 — 15%")`, result: swing <= 20000 ? 'Até R$ 20.000/mês — isenta (swing)' : 'Acima de R$ 20.000 — 15%' };
    markCalculated(s6.getCell(rIdx, 3), null, 'center');
    s6.getCell(rIdx, 4).value = lucroSwing;
    markEditable(s6.getCell(rIdx, 4), CURRENCY_FMT, 'right');
    s6.getCell(rIdx, 5).value = prejuSwing;
    markEditable(s6.getCell(rIdx, 5), CURRENCY_FMT, 'right');
    s6.getCell(rIdx, 6).value = { formula: sumifsVendas('Ação', 'Day Trade', m), result: day };
    markCalculated(s6.getCell(rIdx, 6), CURRENCY_FMT);
    s6.getCell(rIdx, 7).value = lucroDay;
    markEditable(s6.getCell(rIdx, 7), CURRENCY_FMT, 'right');
    s6.getCell(rIdx, 8).value = { formula: sumifsVendas('FII', null, m), result: fii };
    markCalculated(s6.getCell(rIdx, 8), CURRENCY_FMT);
    s6.getCell(rIdx, 9).value = fiiCost;
    markEditable(s6.getCell(rIdx, 9), CURRENCY_FMT, 'right');

    const baseSwing = swing > 20000 ? Math.max(0, (lucroSwing ?? 0) - (prejuSwing ?? 0)) : 0;
    const baseDay = Math.max(0, lucroDay ?? 0);
    const baseFii = Math.max(0, fii - (fiiCost ?? 0));
    const base = baseSwing + baseDay + baseFii;
    const darf = baseSwing * 0.15 + baseDay * 0.2 + baseFii * 0.2;
    totalBase += base;
    totalDarf += darf;
    totalLucroSwing += lucroSwing ?? 0;
    totalLucroDay += lucroDay ?? 0;
    s6.getCell(rIdx, 10).value = { formula: `IF(B${rIdx}>20000,MAX(0,N(D${rIdx})-N(E${rIdx})),0)+MAX(0,N(G${rIdx}))+MAX(0,H${rIdx}-N(I${rIdx}))`, result: Number(base.toFixed(2)) };
    markCalculated(s6.getCell(rIdx, 10), CURRENCY_FMT);
    s6.getCell(rIdx, 11).value = { formula: `IF(B${rIdx}>20000,MAX(0,N(D${rIdx})-N(E${rIdx})),0)*0.15+MAX(0,N(G${rIdx}))*0.2+MAX(0,H${rIdx}-N(I${rIdx}))*0.2`, result: Number(darf.toFixed(2)) };
    markCalculated(s6.getCell(rIdx, 11), CURRENCY_FMT, 'right', true);
  }
  styleStatic(s6, 18, 1, 'TOTAL', { bold: true });
  [[2, 'B', agg ? Number(agg.vendas.swing.reduce((s, v) => s + v, 0).toFixed(2)) : 0],
   [4, 'D', Number(totalLucroSwing.toFixed(2))],
   [6, 'F', agg ? Number(agg.vendas.day.reduce((s, v) => s + v, 0).toFixed(2)) : 0],
   [7, 'G', Number(totalLucroDay.toFixed(2))],
   [8, 'H', agg ? Number(agg.vendas.fii.reduce((s, v) => s + v, 0).toFixed(2)) : 0],
   [10, 'J', Number(totalBase.toFixed(2))],
   [11, 'K', Number(totalDarf.toFixed(2))]].forEach(([col, letter, total]) => {
    s6.getCell(18, col).value = { formula: `SUM(${letter}6:${letter}17)`, result: total };
    markCalculated(s6.getCell(18, col), CURRENCY_FMT, 'right', true);
  });
  styleStatic(s6, 19, 1, 'Estimativa auxiliar (alíquotas usuais: swing 15% sobre o ganho quando as vendas do mês passam de R$ 20.000; day trade e FIIs 20% sobre o ganho). Prejuízos compensam apenas lucros da MESMA modalidade (swing com swing, day trade com day trade, FII com FII).', { italic: true, size: 9, color: COLORS.textMuted });
  styleStatic(s6, 20, 1, 'Não substitui a apuração oficial nem a verificação das regras da Lei 15.270/2025 — confirme com seu contador antes de emitir qualquer DARF.', { italic: true, size: 9, color: COLORS.textMuted });

  styleStatic(s6, 23, 1, 'BENS E DIREITOS EM 31/12 (para conferência na Declaração Anual)', { bold: true, color: COLORS.headerDark });
  const bensHeader = s6.getRow(24);
  bensHeader.values = ['Ticker', 'Classe', 'Qtd', 'Preço Médio (R$)', 'Valor (R$)'];
  styleHeaderRow(bensHeader);
  let bensTotalValor = 0;
  for (let i = 0; i < CARTERA_ROWS; i++) {
    const rIdx = 25 + i;
    const srcRow = DATA_START + i;
    const c = agg ? agg.carteira[i] : null;
    const src = "'Carteira & Preço Médio'";
    if (c) bensTotalValor += c.pos * c.avg;
    s6.getCell(rIdx, 1).value = { formula: `IF(${src}!$A${srcRow}="","",${src}!$A${srcRow})`, result: c ? c.tk : '' };
    markCalculated(s6.getCell(rIdx, 1), null, 'center');
    s6.getCell(rIdx, 2).value = { formula: `IF(${src}!$A${srcRow}="","",${src}!$B${srcRow})`, result: c ? DEMO_CLASSE[c.tk] : '' };
    markCalculated(s6.getCell(rIdx, 2), null, 'center');
    s6.getCell(rIdx, 3).value = { formula: `IF(A${rIdx}="","",${src}!$E${srcRow})`, result: c ? c.pos : '' };
    markCalculated(s6.getCell(rIdx, 3), INT_FMT);
    s6.getCell(rIdx, 4).value = { formula: `IF(A${rIdx}="","",${src}!$G${srcRow})`, result: c ? Number(c.avg.toFixed(2)) : '' };
    markCalculated(s6.getCell(rIdx, 4), CURRENCY_FMT);
    s6.getCell(rIdx, 5).value = { formula: `IF(A${rIdx}="","",${src}!$E${srcRow}*${src}!$G${srcRow})`, result: c ? Number((c.pos * c.avg).toFixed(2)) : '' };
    markCalculated(s6.getCell(rIdx, 5), CURRENCY_FMT, 'right', true);
  }
  const bensTotalRow = 25 + CARTERA_ROWS;
  styleStatic(s6, bensTotalRow, 1, 'TOTAL', { bold: true });
  s6.getCell(bensTotalRow, 5).value = { formula: `SUM(E25:E${bensTotalRow - 1})`, result: Number(bensTotalValor.toFixed(2)) };
  markCalculated(s6.getCell(bensTotalRow, 5), CURRENCY_FMT, 'right', true);

  // Protect all sheets without password so formulas aren't accidentally erased
  for (const sheet of wb.worksheets) {
    await sheet.protect('', {
      selectLockedCells: true,
      selectUnlockedCells: true,
      formatColumns: true,
      formatRows: true,
      autoFilter: true,
    });
  }

  return wb;
}

export async function generateWorkbooks() {
  const outDir = path.resolve('produtos/planilha-pro-2');
  await fs.mkdir(outDir, { recursive: true });

  const cleanWb = await createPlanilhaPro2({ isDemo: false });
  const cleanPath = path.join(outDir, 'Planilha-ABC-PRO2-Dividendos-FIIs-IRPF.xlsx');
  await cleanWb.xlsx.writeFile(cleanPath);

  const demoWb = await createPlanilhaPro2({ isDemo: true });
  const demoPath = path.join(outDir, 'Planilha-ABC-PRO2-Exemplo-Preenchido.xlsx');
  await demoWb.xlsx.writeFile(demoPath);

  return { cleanPath, demoPath };
}

// Execute when run directly via node
if (import.meta.url.endsWith('build-planilha-pro-2.mjs')) {
  generateWorkbooks()
    .then(({ cleanPath, demoPath }) => {
      console.log('Planilha PRO #2 gerada com sucesso:');
      console.log(' - Template Oficial (100% limpo):', cleanPath);
      console.log(' - Exemplo Preenchido (Bônus):', demoPath);
    })
    .catch((err) => {
      console.error('Erro ao gerar a planilha PRO #2:', err);
      process.exit(1);
    });
}
