import { afterEach, describe, expect, it, vi } from 'vitest';
import { extractCalculatorSlug, isAnalyticsExcluded, resolveKiwifyProduct, trackEvent } from '../src/lib/analytics';

interface FakeWindow {
  __ABC_ANALYTICS_EXCLUDED__?: boolean;
  gtag?: (...args: unknown[]) => void;
  va?: (...args: unknown[]) => void;
  localStorage?: { getItem: (key: string) => string | null };
}

function makeWindow(overrides: Partial<FakeWindow> = {}): FakeWindow {
  return {
    localStorage: { getItem: () => null },
    ...overrides,
  };
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('analytics helper', () => {
  it('dispatches gtag("event", ...) and va("event", { name, data }) when not excluded', () => {
    const gtag = vi.fn();
    const va = vi.fn();
    const win = makeWindow({ gtag, va });
    vi.stubGlobal('window', win);
    vi.stubGlobal('document', { cookie: '' });

    trackEvent('cta_planilha_clicked', { location: '/planilha-abc' });

    expect(gtag).toHaveBeenCalledWith('event', 'cta_planilha_clicked', {
      location: '/planilha-abc',
    });
    expect(va).toHaveBeenCalledWith('event', {
      name: 'cta_planilha_clicked',
      data: { location: '/planilha-abc' },
    });
  });

  it('is excluded on the server (window undefined)', () => {
    vi.stubGlobal('window', undefined);
    vi.stubGlobal('document', { cookie: '' });
    expect(isAnalyticsExcluded()).toBe(true);
  });

  it('dispatches nothing when window.__ABC_ANALYTICS_EXCLUDED__ === true', () => {
    const gtag = vi.fn();
    const va = vi.fn();
    vi.stubGlobal('window', makeWindow({ gtag, va, __ABC_ANALYTICS_EXCLUDED__: true }));
    vi.stubGlobal('document', { cookie: '' });

    trackEvent('lead_submitted', { source: 'hero_ia' });

    expect(gtag).not.toHaveBeenCalled();
    expect(va).not.toHaveBeenCalled();
  });

  it('dispatches nothing when localStorage has abc_ignore_analytics=true', () => {
    const gtag = vi.fn();
    const va = vi.fn();
    const win = makeWindow({
      gtag,
      va,
      localStorage: { getItem: (key) => (key === 'abc_ignore_analytics' ? 'true' : null) },
    });
    vi.stubGlobal('window', win);
    vi.stubGlobal('document', { cookie: '' });

    trackEvent('checkout_kiwify_clicked', { product_id: 'planilha-abc' });

    expect(gtag).not.toHaveBeenCalled();
    expect(va).not.toHaveBeenCalled();
  });

  it('dispatches nothing when document.cookie contains va-disable=true', () => {
    const gtag = vi.fn();
    const va = vi.fn();
    vi.stubGlobal('window', makeWindow({ gtag, va }));
    vi.stubGlobal('document', { cookie: 'theme=dark; va-disable=true' });

    trackEvent('ai_question_submitted', { engine: 'local' });

    expect(gtag).not.toHaveBeenCalled();
    expect(va).not.toHaveBeenCalled();
  });

  it('does not throw when gtag or va are not defined', () => {
    vi.stubGlobal('window', makeWindow());
    vi.stubGlobal('document', { cookie: '' });

    expect(() => trackEvent('affiliate_book_clicked', { label: 'livro' })).not.toThrow();
    expect(isAnalyticsExcluded()).toBe(false);
  });

  it('survives gtag throwing at dispatch time', () => {
    const win = makeWindow({
      gtag: () => {
        throw new Error('consent blocked');
      },
    });
    vi.stubGlobal('window', win);
    vi.stubGlobal('document', { cookie: '' });

    expect(() => trackEvent('calculator_used', { tool: 'quanto-rende' })).not.toThrow();
  });
});

describe('extractCalculatorSlug', () => {
  it('extracts a single-segment calculator slug', () => {
    expect(extractCalculatorSlug('/calculadoras/renda-fixa')).toBe('renda-fixa');
  });

  it('returns null for the bare /calculadoras/ index', () => {
    expect(extractCalculatorSlug('/calculadoras/')).toBeNull();
  });

  it('returns null outside the calculators section', () => {
    expect(extractCalculatorSlug('/planilha-abc')).toBeNull();
  });

  it('returns null for nested segments', () => {
    expect(extractCalculatorSlug('/calculadoras/renda-fixa/extra')).toBeNull();
  });
});

describe('resolveKiwifyProduct', () => {
  it('identifies PRO #2 by the NspsBTI checkout slug', () => {
    expect(resolveKiwifyProduct('https://pay.kiwify.com.br/NspsBTI')).toEqual({
      product_id: 'planilha-pro-2',
      price: 39.9,
    });
  });

  it('identifies PRO #2 by the data-product-id attribute', () => {
    expect(resolveKiwifyProduct('https://pay.kiwify.com.br/qualquer', 'planilha-pro-2')).toEqual({
      product_id: 'planilha-pro-2',
      price: 39.9,
    });
  });

  it('keeps the Planilha #1 default for other Kiwify links', () => {
    expect(resolveKiwifyProduct('https://pay.kiwify.com.br/GrHxxXx')).toEqual({
      product_id: 'planilha-abc',
      price: 29.9,
    });
    expect(resolveKiwifyProduct('https://pay.kiwify.com.br/GrHxxXx', 'planilha-abc')).toEqual({
      product_id: 'planilha-abc',
      price: 29.9,
    });
  });
});
