import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

// Portão do Lote A1: o sistema editorial em tokens deve existir com os valores
// canônicos da spec (2026-12-24-redesign-editorial-design.md) e o tema padrão do
// site deve ser papel — html, meta color-scheme e anti-FOUC viram juntos.

const tokens = readFileSync('src/styles/tokens.css', 'utf8');
const globalCss = readFileSync('src/styles/global.css', 'utf8');
const baseLayout = readFileSync('src/layouts/BaseLayout.astro', 'utf8');

const PALETA_CANONICA: Record<string, string> = {
  '--paper': '#FBF7EF',
  '--paper-trama': '#F3EBDD',
  '--ink': '#1C1917',
  '--ink-60': '#57534E',
  '--regua': '#E3DAC8',
  '--azul': '#0A6690',
  '--azul-noite': '#084E6F',
  '--alta': '#1F7A4C',
  '--baixa': '#B3261E',
  '--dourado': '#A9852F',
};

describe('tokens editoriais (Lote A1)', () => {
  it('tokens.css declara a paleta canônica com os hex exatos da spec', () => {
    for (const [token, hex] of Object.entries(PALETA_CANONICA)) {
      expect(tokens, token).toContain(`${token}: ${hex}`);
    }
  });

  it('tokens.css define as famílias tipográficas do sistema editorial', () => {
    expect(tokens).toContain("--font-display: 'Spectral'");
    expect(tokens).toContain("--font-sans: 'IBM Plex Sans'");
    expect(tokens).toContain('--font-mono:');
  });

  it('global.css importa os tokens e mapeia as variáveis legadas para o papel', () => {
    expect(globalCss).toContain("@import './tokens.css'");
    expect(globalCss).toContain('--bg-canvas: var(--paper)');
    expect(globalCss).toContain('--text-primary: var(--ink)');
    expect(globalCss).toContain('--text-muted: var(--ink-60)');
    expect(globalCss).toContain('--brand-primary: var(--azul)');
  });

  it('o bloco dark institucional continua intacto para quem o escolheu', () => {
    expect(globalCss).toContain('--bg-canvas: #0a0f1d');
  });
});

describe('tema padrão papel (BaseLayout)', () => {
  it('html, meta color-scheme e anti-FOUC resolvem papel por padrão', () => {
    expect(baseLayout).toContain('data-theme="light"');
    expect(baseLayout).toContain('<meta name="color-scheme" content="light" />');
    expect(baseLayout).toContain("savedScheme === 'dark' ? 'dark' : 'light'");
  });

  it('carrega Spectral e IBM Plex Sans com display=swap', () => {
    expect(baseLayout).toContain('family=Spectral');
    expect(baseLayout).toContain('family=IBM+Plex+Sans');
    expect(baseLayout).toContain('display=swap');
  });
});
