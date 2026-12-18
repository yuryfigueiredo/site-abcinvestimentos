# Guia de Cadastro — Planilha ABC PRO #2 na Kiwify

Produto: **Planilha ABC PRO #2 — Rastreador de Dividendos, FIIs & Apuração de DARF/IRPF**
Data: 2026-12-17

> Os nomes exatos dos botões/campos do painel da Kiwify podem variar com atualizações da plataforma.
> Onde este guia descreve um passo, encontre a seção equivalente no painel — não assuma labels exatos.

## 1. Arquivos do produto (2 módulos de entrega)

Local dos arquivos no repositório (já gerados por `npm run build:planilha-pro-2`):

| Módulo | Arquivo | Papel |
| --- | --- | --- |
| Módulo 1 — Produto principal | `produtos/planilha-pro-2/Planilha-ABC-PRO2-Dividendos-FIIs-IRPF.xlsx` | Template oficial 100% limpo, pronto para usar |
| Módulo 2 — Bônus | `produtos/planilha-pro-2/Planilha-ABC-PRO2-Exemplo-Preenchido.xlsx` | Exemplo didático preenchido (4 FIIs + 4 ações) para consultar como referência |

Regra de comunicação (igual à Planilha #1): o comprador **baixa 2 arquivos separados** — template limpo + exemplo bônus. Nunca vender "a planilha já preenchida" como se fosse o template.

## 2. Criar o produto

1. No painel da Kiwify, crie um novo produto digital (arquivo/entrega digital).
2. Nome sugerido: `Planilha ABC PRO #2 — Dividendos, FIIs & DARF/IRPF`.
3. Subtítulo/descrição curta: `Controle de dividendos, preço médio ponderado, calendário de renda passiva e estimativa auxiliar de DARF — 100% sem macros, roda em Excel, Google Planilhas e LibreOffice.`
4. Faça upload dos dois arquivos como os dois módulos/entregas do produto (tabela acima).
5. Categoria/tema: finanças pessoais / investimentos.

## 3. Preços (decisão de 2026-12-17)

| Modalidade | Valor |
| --- | --- |
| **Venda avulsa da PRO #2** | **R$ 39,90** |
| Ancoragem exibida na página (valor "de") | R$ 87,00 |
| **Order Bump no checkout da Planilha #1 (R$ 29,90)** | **+R$ 19,90** |

- A âncora de R$ 87,00 só pode ser exibida como valor "de" se corresponder ao preço cheio real praticado como avulso antes de promoções — nunca inventar histórico de preço.
- Garantia: mesma política da Planilha #1 (garantia incondicional de 7 dias).

## 4. Order Bump no checkout da Planilha #1

1. Abra a configuração do checkout do produto **Planilha ABC (#1, R$ 29,90)**.
2. Na área de oferta adicional/order bump do checkout, cadastre uma nova oferta vinculada:
   - Título: `Adicione a PRO #2: Dividendos, FIIs & DARF/IRPF`
   - Descrição: `Rastreie dividendos e rendimentos de FIIs, calcule preço médio ponderado e tenha uma estimativa auxiliar de DARF — +R$ 19,90 (pagamento único).`
   - Preço do bump: **R$ 19,90** (o comprador da PRO #2 via bump recebe os 2 arquivos do produto vinculado, conforme a mecânica de order bump da Kiwify).
3. Se a plataforma tratar order bump como produto separado, confirme que a entrega do bump inclui os módulos 1 e 2 da PRO #2.

## 5. Entrega e pós-venda

- Entrega imediata por e-mail/área de membros da Kiwify (padrão da plataforma).
- Mensagem de boas-vindas sugerida (curta): os 2 arquivos, a aba **"Comece Aqui"** como ponto de partida e o aviso de que a planilha é ferramenta auxiliar — não substitui contador nem constitui recomendação de investimento (CVM).

## 6. Depois de publicar (bloqueia a Tarefa 3.4)

1. Copie a **URL de checkout** da PRO #2 (venda avulsa) e a URL/ID do order bump.
2. Envie as URLs para o agente integrar no site:
   - `productPro2` em `src/config/site.ts` (preço avulso R$ 39,90, âncora R$ 87,00, bump R$ 19,90);
   - card/seção da PRO #2 na página `/planilha-abc` e/ou página própria;
   - redirect contextual do `NextStepCard` para as calculadoras `dividendos` e `preco-teto`.
3. Confira no ar: o botão da PRO #2 leva ao checkout correto e o preço exibido bate com a Kiwify.
