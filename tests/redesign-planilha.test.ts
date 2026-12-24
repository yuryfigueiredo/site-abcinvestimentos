import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

// Portão do Lote C (Task 14): quanto-rende herda o padrão das calculadoras (raio token,
// números tabulares) e a planilha-abc fecha o funil — CTAs pagos em --dourado (só aqui),
// oferta em papel-trama, LeadCaptureBox sem hex fora do token.

const css = readFileSync('src/styles/global.css', 'utf8');
const planilha = readFileSync('src/pages/planilha-abc.astro', 'utf8');
const lead = readFileSync('src/components/LeadCaptureBox.astro', 'utf8');
const valor = readFileSync('src/pages/quanto-rende/[produto]/[valor].astro', 'utf8');

describe('quanto-rende e planilha editoriais (Lote C)', () => {
  it('existe botão PRO dourado com raio editorial e tinta legível', () => {
    const btnPro = css.match(/\.btn-pro \{[^}]*\}/)?.[0] ?? '';
    expect(btnPro).toContain('background: var(--dourado)');
    expect(btnPro).toContain('color: var(--ink)');
    expect(btnPro).toContain('border-radius: var(--radius-sm)');
  });

  it('as duas ofertas pagas da planilha usam o CTA dourado', () => {
    expect((planilha.match(/btn btn-pro/g) || []).length).toBeGreaterThanOrEqual(2);
    expect(planilha).not.toContain('var(--glass-elevated)');
    expect(planilha).not.toContain('border-radius: 12px');
    expect(planilha).toContain('background: var(--paper-trama)');
  });

  it('LeadCaptureBox vive só de tokens', () => {
    expect(lead).not.toMatch(/#[0-9a-fA-F]{3,6}/);
    expect(lead).toContain('var(--alta)');
    expect(lead).toContain('var(--baixa)');
  });

  it('raio utilitário e números de resultado seguem o padrão', () => {
    expect(css).toMatch(/\.abc-rounded-lg \{ border-radius: var\(--radius-md\); \}/);
    expect(valor).toMatch(/#selic-rate[\s\S]*tabular-nums/);
    expect(valor).toMatch(/#difference-12m[\s\S]*tabular-nums/);
  });
});
