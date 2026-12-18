export type AnalyticsEventName =
  | 'cta_planilha_clicked'
  | 'checkout_kiwify_clicked'
  | 'affiliate_book_clicked'
  | 'ai_question_submitted'
  | 'lead_modal_shown'
  | 'lead_submitted'
  | 'calculator_used';

export type AnalyticsProps = Record<string, string | number | boolean>;

export function isAnalyticsExcluded(): boolean {
  if (typeof window === 'undefined') return true;
  const win = window as unknown as Record<string, unknown>;
  if (win.__ABC_ANALYTICS_EXCLUDED__ === true) return true;
  try {
    if (
      window.localStorage?.getItem('abc_ignore_analytics') === 'true' ||
      window.localStorage?.getItem('va-disable') === 'true'
    ) {
      return true;
    }
    if (
      document.cookie.includes('abc_ignore_analytics=true') ||
      document.cookie.includes('va-disable=true')
    ) {
      return true;
    }
  } catch {
    // ignore storage errors
  }
  return false;
}

export function extractCalculatorSlug(pathname: string): string | null {
  if (!pathname.startsWith('/calculadoras/')) return null;
  const slug = pathname.replace(/^\/calculadoras\/|\/$/g, '');
  return slug && !slug.includes('/') ? slug : null;
}

// Identifica qual produto Kiwify o clique iniciou (PRO #2 ou Planilha #1) sem enviar nada além de id/preço
export function resolveKiwifyProduct(
  href: string,
  productId?: string | null,
): { product_id: 'planilha-abc' | 'planilha-pro-2'; price: number } {
  if (productId === 'planilha-pro-2' || href.includes('NspsBTI')) {
    return { product_id: 'planilha-pro-2', price: 39.9 };
  }
  return { product_id: 'planilha-abc', price: 29.9 };
}

export function trackEvent(eventName: AnalyticsEventName, props: AnalyticsProps = {}): void {
  if (isAnalyticsExcluded()) return;
  const win = window as unknown as {
    gtag?: (cmd: string, event: string, params?: AnalyticsProps) => void;
    va?: (cmd: string, payload?: { name: string; data?: AnalyticsProps }) => void;
  };
  if (typeof win.gtag === 'function') {
    try {
      win.gtag('event', eventName, props);
    } catch {}
  }
  if (typeof win.va === 'function') {
    try {
      win.va('event', { name: eventName, data: props });
    } catch {}
  }
}
