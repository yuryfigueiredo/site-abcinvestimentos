import { describe, expect, it } from 'vitest';
import { readEditions } from '../src/lib/diario/store';
import { buildEditionCover } from '../src/lib/diario/cover';

const edition = readEditions().find((item) => item.date === '2026-12-24')!;

describe('capa editorial consumida pelo Diário', () => {
  it('usa os quatro indicadores medidos na edição, com data e procedência', () => {
    const cover = buildEditionCover(edition);

    expect(cover.indicators).toEqual([
      { key: 'selic', label: 'Selic', value: '13,75%', observedOn: '09/12', stale: true },
      { key: 'cdi', label: 'CDI', value: '13,65%', observedOn: '22/12', stale: false },
      { key: 'ipca12m', label: 'IPCA 12m', value: '4,82%', observedOn: '01/11', stale: true },
      { key: 'dolar', label: 'Dólar', value: 'R$ 5,66', observedOn: '23/12', stale: false },
    ]);
    expect(cover.dollarChangePct).toBe(-0.12);
  });

  it('usa a manchete, o resumo e os itens da edição mais recente', () => {
    const cover = buildEditionCover(edition);

    expect(cover.dateLong).toBe('quinta-feira, 24 de dezembro de 2026');
    expect(cover.title).toBe(edition.title);
    expect(cover.summary).toBe(edition.summary);
    expect(cover.items).toHaveLength(3);
    expect(cover.items[0]?.headline).toBe(
      'Retrospectiva da Câmara destaca ajuste fiscal, acordo Mercosul e União Europeia e Desenrola',
    );
  });

  it('resolve a calculadora indicada pela própria edição', () => {
    const cover = buildEditionCover(edition);

    expect(cover.calculator).toMatchObject({
      slug: 'renda-fixa',
      title: 'Simulador CDI & Comparador de Renda Fixa',
      shortTitle: 'Simulador CDI & Renda Fixa',
    });
  });

  it('cria sugestões de IA a partir dos assuntos da edição', () => {
    const suggestions = buildEditionCover(edition).suggestions;

    expect(suggestions).toHaveLength(3);
    expect(suggestions[0]).toBe('O que a edição de hoje muda para o meu dinheiro?');
    expect(suggestions[1]).toContain('Retrospectiva da Câmara');
    expect(suggestions[2]).toBe('Qual calculadora devo usar para simular o impacto de hoje?');
  });

  it('omite indicadores sem medição disponível', () => {
    const cover = buildEditionCover({
      ...edition,
      snapshot: {
        ...edition.snapshot,
        measured: {
          ...edition.snapshot.measured,
          cdi: { value: 0, observedOn: edition.date, origin: 'unavailable' },
        },
      },
    });

    expect(cover.indicators.map((indicator) => indicator.key)).toEqual(['selic', 'ipca12m', 'dolar']);
  });
});
