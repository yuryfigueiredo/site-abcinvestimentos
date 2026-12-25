import { CALCULATORS, type CalculatorMeta } from '../../data/calculators';
import type { Edition, MeasuredKey } from './types';

export interface CoverIndicator {
  key: MeasuredKey;
  label: string;
  value: string;
  observedOn: string;
  stale: boolean;
}

export interface EditionCover {
  dateLong: string;
  title: string;
  summary: string;
  indicators: CoverIndicator[];
  dollarChangePct: number | null;
  items: Edition['items'];
  calculator: CalculatorMeta;
  suggestions: string[];
}

const INDICATOR_META: Record<MeasuredKey, { label: string; format: (value: number) => string }> = {
  selic: {
    label: 'Selic',
    format: (value) => `${formatNumber(value, 2)}%`,
  },
  cdi: {
    label: 'CDI',
    format: (value) => `${formatNumber(value, 2)}%`,
  },
  ipca12m: {
    label: 'IPCA 12m',
    format: (value) => `${formatNumber(value, 2)}%`,
  },
  dolar: {
    label: 'Dólar',
    format: (value) => `R$ ${formatNumber(value, 2)}`,
  },
};

function formatNumber(value: number, digits: number): string {
  return value.toLocaleString('pt-BR', {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });
}

function formatObservedOn(date: string): string {
  const [, month, day] = date.split('-');
  return `${day}/${month}`;
}

export function buildEditionCover(edition: Edition): EditionCover {
  const indicators = (Object.keys(INDICATOR_META) as MeasuredKey[])
    .flatMap((key) => {
      const measured = edition.snapshot.measured[key];
      if (!measured || measured.origin === 'unavailable') return [];

      return [{
        key,
        label: INDICATOR_META[key].label,
        value: INDICATOR_META[key].format(measured.value),
        observedOn: formatObservedOn(measured.observedOn),
        stale: edition.snapshot.staleFields.includes(key) || measured.origin === 'stale',
      }];
    });

  const firstHeadline = edition.items[0]?.headline;

  return {
    dateLong: new Date(`${edition.date}T12:00:00Z`).toLocaleDateString('pt-BR', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      timeZone: 'UTC',
    }),
    title: edition.title,
    summary: edition.summary,
    indicators,
    dollarChangePct: edition.snapshot.dollarChangePct === null
      ? null
      : Math.round(edition.snapshot.dollarChangePct * 100) / 100,
    items: edition.items,
    calculator: CALCULATORS.find((calculator) => calculator.slug === edition.relatedCalculatorSlug) ?? CALCULATORS[0]!,
    suggestions: [
      'O que a edição de hoje muda para o meu dinheiro?',
      firstHeadline ? `${firstHeadline}: o que isso muda para mim?` : 'O que aconteceu hoje e por que isso importa?',
      'Qual calculadora devo usar para simular o impacto de hoje?',
    ],
  };
}
