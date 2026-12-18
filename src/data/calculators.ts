export interface CalculatorMeta {
  slug: string;
  id: string;
  title: string;
  shortTitle: string;
  badge: string;
  isTopFour: boolean;
  icon: 'trending-up' | 'percent' | 'coins' | 'shield-check' | 'home' | 'target';
  subtitle: string;
  seoDescription: string;
  nextStepTitle: string;
  nextStepDescription: string;
  nextStepCtaLabel: string;
  nextStepCtaUrl: string;
  recommendedBookId: string;
  recommendedProduct?: 'main' | 'pro2';
  faqs: { question: string; answer: string }[];
}

export const CALCULATORS: CalculatorMeta[] = [
  {
    slug: 'juros-compostos',
    id: 'juros-compostos',
    title: 'Calculadora de Juros Compostos e 1º Milhão',
    shortTitle: 'Juros Compostos & 1º Milhão',
    badge: 'Popular',
    isTopFour: true,
    icon: 'trending-up',
    subtitle: 'Veja seu dinheiro se multiplicar mês a mês e descubra quando você chega ao primeiro milhão.',
    seoDescription:
      'Simule gratuitamente o efeito dos juros compostos com aportes mensais, desconto de inflação e cálculo exato de quantos anos faltam para o seu primeiro milhão.',
    nextStepTitle: 'Quer transformar essa simulação em um plano mensal real?',
    nextStepDescription:
      'De nada adianta simular juros compostos se no fim do mês não sobra dinheiro para aportar. A Planilha Oficial ABC organiza seu orçamento na regra 50/30/20 e acompanha sua evolução rumo ao 1º milhão.',
    nextStepCtaLabel: 'Conhecer a Planilha Oficial ABC (R$ 29,90)',
    nextStepCtaUrl: '/planilha-abc',
    recommendedBookId: 'psicologia-financeira',
    faqs: [
      {
        question: 'Como funciona a fórmula de juros compostos com aportes mensais?',
        answer:
          'A cada mês, o saldo acumulado rende a taxa mensal equivalente — calculada como (1 + taxa anual)^(1/12) - 1 — e recebe o novo aporte mensal. Com o passar dos anos, os juros sobre juros superam o valor que saiu do seu bolso.',
      },
      {
        question: 'Por que devo considerar a inflação (IPCA) ao planejar meu 1º milhão?',
        answer:
          'Porque R$ 1 milhão daqui a 15 ou 20 anos terá um poder de compra menor que hoje. Nosso simulador mostra tanto o Valor Nominal quanto o Valor Real (descontando a inflação projetada).',
      },
    ],
  },
  {
    slug: 'renda-fixa',
    id: 'renda-fixa',
    title: 'Simulador CDI & Comparador de Renda Fixa',
    shortTitle: 'Simulador CDI & Renda Fixa',
    badge: 'Comparador',
    isTopFour: true,
    icon: 'percent',
    subtitle: 'Compare quanto seu dinheiro rende líquido (já descontando Imposto de Renda) vs. Poupança.',
    seoDescription:
      'Compare em tempo real CDB, LCI/LCA isenta de IR, Tesouro Selic e Poupança. Calcule a tabela regressiva de Imposto de Renda e a taxa equivalente.',
    nextStepTitle: 'Descobriu onde rende mais? Organize seus aportes mensais',
    nextStepDescription:
      'Use a Planilha Oficial ABC para separar automaticamente os 20% do seu salário destinados à Renda Fixa e acompanhar o crescimento líquido do seu patrimônio.',
    nextStepCtaLabel: 'Ver Planilha de Controle & Patrimônio ABC',
    nextStepCtaUrl: '/planilha-abc',
    recommendedBookId: 'investidor-bom-senso',
    faqs: [
      {
        question: 'LCI e LCA continuam isentas de Imposto de Renda após a Lei 15.588/2026?',
        answer:
          'Depende da data de emissão! Pela Lei nº 15.588/2026 (sancionada em dez/2026), todas as LCIs, LCAs, CRIs e CRAs emitidos e integralizados até 31/12/2026 continuam 100% isentos de IR até o vencimento. Já os novos títulos emitidos a partir de 01/01/2027 passam a ter retenção definitiva de 5% de IR na fonte (debêntures incentivadas seguem com 0%).',
      },
      {
        question: 'Como saber se uma LCI de 90% do CDI ganha de um CDB de 105% do CDI?',
        answer:
          'Basta dividir a taxa da LCI por (1 - alíquota de IR do prazo). Para prazos acima de 2 anos (IR de 15%), 90% / 0,85 = 105,88% do CDI. Ou seja, a LCI de 90% ganha do CDB de 105%!',
      },
    ],
  },
  {
    slug: 'dividendos',
    id: 'dividendos',
    title: 'Calculadora de Dividendos & Viver de Renda Passiva',
    shortTitle: 'Dividendos & Viver de Renda',
    badge: 'Renda Passiva',
    isTopFour: true,
    icon: 'coins',
    subtitle: 'Descubra quanto patrimônio você precisa para receber a renda mensal dos seus sonhos.',
    seoDescription:
      'Calcule o patrimônio para viver de dividendos de Ações e FIIs, simule o efeito bola de neve reinvestindo proventos e veja as regras da Lei 15.270/2025.',
    nextStepTitle: 'Automatize o acompanhamento dos seus proventos na Planilha PRO #2',
    nextStepDescription:
      'Registre compras, dividendos e JCP, acompanhe o Preço Médio Ponderado, o Yield on Cost e a renda passiva mês a mês — sem macros, no Excel ou Google Planilhas.',
    nextStepCtaLabel: 'Conhecer a Planilha PRO #2 (R$ 39,90)',
    nextStepCtaUrl: '/planilha-abc#planilha-pro-2',
    recommendedBookId: 'rei-dos-dividendos',
    recommendedProduct: 'pro2',
    faqs: [
      {
        question: 'Os dividendos de FIIs e Ações pagam imposto em 2026?',
        answer:
          'Pela Lei nº 15.270/2025 (em vigor desde jan/2026), os rendimentos de Fundos Imobiliários (FIIs) continuam 100% isentos para Pessoa Física. Já os dividendos de empresas (Ações) só sofrem retenção de 10% na fonte caso passem de R$ 50.000 no mesmo mês pagos por uma única empresa.',
      },
      {
        question: 'Por que reinvestir os dividendos faz tanta diferença no prazo?',
        answer:
          'Quando você reinveste os dividendos recebidos todo mês, você compra novas cotas/ações sem tirar dinheiro extra do bolso, gerando dividendos sobre dividendos (o verdadeiro efeito bola de neve).',
      },
    ],
  },
  {
    slug: 'reserva-emergencia',
    id: 'reserva-emergencia',
    title: 'Calculadora de Reserva de Emergência',
    shortTitle: 'Reserva de Emergência',
    badge: 'Essencial',
    isTopFour: true,
    icon: 'shield-check',
    subtitle: 'Calcule em 30 segundos o valor exato da sua segurança financeira (CLT, Autônomo ou PJ).',
    seoDescription:
      'Descubra quantos meses de custo de vida acumular na Reserva de Emergência conforme sua profissão e quanto rende no Tesouro Selic ou CDB 100% CDI.',
    nextStepTitle: 'Acompanhamento visual da sua Reserva já pronto no Excel/Sheets',
    nextStepDescription:
      'A Planilha Oficial ABC já traz uma aba exclusiva de Reserva de Emergência com barra de progresso automática e separação de gastos essenciais vs. estilo de vida.',
    nextStepCtaLabel: 'Baixar a Planilha Oficial ABC',
    nextStepCtaUrl: '/planilha-abc',
    recommendedBookId: 'homem-mais-rico-babilonia',
    faqs: [
      {
        question: 'Onde devo guardar minha Reserva de Emergência?',
        answer:
          'Exclusivamente em investimentos com liquidez diária imediata e baixíssimo risco, como o Tesouro Selic ou CDB de grandes bancos sólidos que rendam ao menos 100% do CDI e contem com cobertura do FGC.',
      },
      {
        question: 'Devo calcular a reserva sobre minha renda ou sobre meus custos essenciais?',
        answer:
          'Sobre os seus custos essenciais mensais (moradia, alimentação, saúde, transporte, educação). Se você ganha R$ 6.000 mas vive com R$ 3.500 de custos básicos, sua reserva de 6 meses (CLT) será de R$ 21.000.',
      },
    ],
  },
  {
    slug: 'alugar-vs-financiar',
    id: 'alugar-vs-financiar',
    title: 'Simulador Alugar vs. Financiar Imóvel (Tabela SAC)',
    shortTitle: 'Alugar vs. Financiar Imóvel',
    badge: 'Decisão',
    isTopFour: false,
    icon: 'home',
    subtitle: 'Coloque na ponta do lápis se vale mais financiar pela Tabela SAC ou alugar e investir a diferença.',
    seoDescription:
      'Compare financiamento imobiliário (SAC) contra alugar e investir a entrada e diferença das parcelas em Renda Fixa.',
    nextStepTitle: 'Planejando dar entrada no seu imóvel ou investir a diferença?',
    nextStepDescription:
      'Use a aba de Metas Financeiras da Planilha Oficial ABC para planejar sua entrada imobiliária sem comprometer o orçamento da família.',
    nextStepCtaLabel: 'Ver Planilha Oficial ABC',
    nextStepCtaUrl: '/planilha-abc',
    recommendedBookId: 'psicologia-financeira',
    faqs: [
      {
        question: 'Por que em épocas de juros altos alugar e investir costuma ganhar matematicamente?',
        answer:
          'Porque quando a Selic está elevada, o custo efetivo do financiamento sobe enquanto o valor da entrada aplicado em Renda Fixa rende mais de 1% ao mês líquido, muitas vezes pagando boa parte do aluguel só com os rendimentos.',
      },
    ],
  },
  {
    slug: 'preco-teto-acoes-fiis',
    id: 'preco-teto-acoes-fiis',
    title: 'Calculadora de Preço-Teto & Número Mágico de FIIs',
    shortTitle: 'Preço-Teto & Magic Number',
    badge: 'Valuation',
    isTopFour: false,
    icon: 'target',
    subtitle: 'Calcule o Preço-Teto de Décio Bazin (6%), o Valor Intrínseco de Graham e o Magic Number de FIIs.',
    seoDescription:
      'Calcule o Preço-Teto de Décio Bazin, o Valor Intrínseco de Graham e o Número Mágico de FIIs (quantas cotas compram +1 cota todo mês).',
    nextStepTitle: 'Calcule o preço médio real da sua carteira de dividendos',
    nextStepDescription:
      'Lance cada compra e venda e deixe a Planilha PRO #2 calcular o Preço Médio Ponderado, o calendário de proventos e o auxiliar de DARF e Bens e Direitos.',
    nextStepCtaLabel: 'Conhecer a Planilha PRO #2 (R$ 39,90)',
    nextStepCtaUrl: '/planilha-abc#planilha-pro-2',
    recommendedBookId: 'faca-fortuna-acoes',
    recommendedProduct: 'pro2',
    faqs: [
      {
        question: 'O que é o Número Mágico (Magic Number) nos Fundos Imobiliários?',
        answer:
          'É a quantidade exata de cotas de um FII necessária para que a soma dos dividendos recebidos naquele mês seja suficiente para comprar +1 nova cota inteira sem você tirar nenhum centavo do bolso.',
      },
      {
        question: 'Como funciona a fórmula de Preço-Teto de Décio Bazin?',
        answer:
          'Bazin estabeleceu que uma ação pagadora de dividendos só deveria ser comprada se entregasse no mínimo 6% ao ano em dividendos (em dólar/moeda forte). Logo, Preço-Teto = Dividendo Anual por Ação ÷ 0,06.',
      },
    ],
  },
  {
    slug: 'divida-cartao',
    id: 'divida-cartao',
    title: 'Simulador de Dívida de Cartão de Crédito',
    shortTitle: 'Dívida Cartão de Crédito',
    badge: 'Novo',
    isTopFour: false,
    icon: 'percent',
    subtitle: 'Descubra quanto você paga de juros ao quitar apenas o mínimo da fatura do cartão.',
    seoDescription: 'Simule o custo real de pagar o mínimo do cartão: juros rotativos, tempo de quitação e quanto economiza quitando a fatura integral.',
    nextStepTitle: 'Elimine suas dívidas com o método 50/30/20',
    nextStepDescription: 'A Planilha Oficial ABC ajuda você a reorganizar seu orçamento e destinar recursos para quitar dívidas caras como o rotativo do cartão.',
    nextStepCtaLabel: 'Conhecer a Planilha Oficial ABC',
    nextStepCtaUrl: '/planilha-abc',
    recommendedBookId: 'psicologia-financeira',
    faqs: [
      { question: 'Qual é a taxa média de juros do rotativo do cartão em 2026?', answer: 'Segundo o Banco Central, a taxa média do rotativo do cartão de crédito no Brasil gira em torno de 12% ao mês (mais de 280% ao ano). É a modalidade de crédito mais cara disponível para pessoa física.' },
      { question: 'O que acontece se eu pagar apenas o mínimo da fatura por muitos meses?', answer: 'O saldo restante entra no rotativo e passa a render juros compostos. Se o pagamento mínimo for menor do que os juros do mês, a dívida cresce em vez de diminuir: R$ 3.000 com mínimo de 10% a 12% ao mês não é quitada em 12 meses e ainda termina o ano devendo cerca de R$ 2.100. Por isso o mínimo deve ser sempre um plano de saída, nunca o pagamento padrão.' },
      { question: 'Existe limite para quanto os bancos podem cobrar de juros do rotativo?', answer: 'Sim. Desde 3 de janeiro de 2024, a Lei nº 14.690/2023 e a Resolução CMN nº 5.112/2023 limitam o total de juros e encargos do rotativo e do parcelamento da fatura a 100% do valor original da dívida. Uma dívida de R$ 1.000, portanto, não pode passar de R$ 2.000 em principal mais encargos, por mais tempo que leve para ser renegociada.' },
      { question: 'Posso negociar a dívida do cartão com o banco?', answer: 'Sim. A maioria dos bancos oferece parcelamento da fatura ou renegociação com taxas menores que o rotativo. Porém, mesmo essas taxas são altas comparadas a um empréstimo pessoal ou crédito consignado.' },
    ],
  },
];
