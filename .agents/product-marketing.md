# Product Marketing Context

**Document version:** v1
**Last updated:** 2026-12-17

## Product Overview
**One-liner:** Portal independente de calculadoras financeiras gratuitas, Diário do Investidor com fontes verificadas, Guia A-Z e Consultor IA com taxas oficiais do Banco Central.
**What it does:** O `abcinvestimentos.com.br` ajuda o investidor brasileiro a responder dúvidas numéricas reais ("quanto rende", CDB vs. LCI/LCA, Reserva de Emergência, Dividendos, Preço-Teto, Alugar vs. Financiar e 1º Milhão) sem economês, usando taxas oficiais do BCB. Monetiza esse tráfego orgânico de alta intenção com produtos digitais próprios (planilhas sem macros na Kiwify) e afiliados contextualizados.
**Product category:** Educação financeira e simuladores de investimentos (Brasil).
**Product type:** Portal editorial + ferramentas web gratuitas (SEO programático e conteúdo YMYL) com infoprodutos digitais e afiliados.
**Business model:**
- Ferramentas gratuitas e sem cadastro para atração orgânica (Google / AI assistants).
- Produto de entrada (Front-end): **Planilha ABC — Controle Financeiro 50/30/20 & Rumo ao 1º Milhão** (R$ 29,90 pagamento único via PIX/cartão na Kiwify, 7 dias de garantia).
- Esteira planejada: **Planilha PRO #2 — Rastreador de Dividendos, FIIs & Apuração de DARF/IRPF** (Order Bump +R$ 19,90 / avulsa R$ 39,90–47,00).
- Afiliados: Amazon Associados (`abcinvestimen-20`) para livros clássicos e futuro CPA/CPL com instituições financeiras dentro das regras CVM.

## Target Audience
**Target companies:** B2C — Pessoa física no Brasil.
**Decision-makers:** Trabalhadores CLT, autônomos/PJ, servidores públicos e investidores iniciantes ou intermediários buscando organizar orçamento, sair da poupança e construir renda passiva.
**Primary use case:** Tomar uma decisão prática com o próprio dinheiro (comparar CDB vs. LCI/LCA, calcular quanto guardar na reserva de emergência, simular quanto precisa investir para viver de dividendos ou atingir o 1º milhão).
**Jobs to be done:**
- Descobrir rapidamente quanto meu dinheiro rende líquido (já descontando IR e comparando com a poupança) usando as taxas atuais do Banco Central.
- Organizar meu orçamento mensal (50/30/20), reserva e metas em um só lugar sem precisar aprender planilhas complexas nem pagar mensalidade de app.
- Entender conceitos financeiros e regras atuais sem linguagem técnica intimidadora e sem conflito de interesse de vendedor de produto bancário.
**Use cases:**
- Visitante pesquisa no Google "quanto rende 10 mil no CDB" → cai em `/quanto-rende/...` → vê cálculo líquido e decide organizar seus aportes.
- Visitante acessa a home ou `/calculadoras/*` para comparar renda fixa, juros compostos, reserva ou alugar vs. financiar.
- Leitor acompanha indicadores oficiais e fatos relevantes no `/diario-do-investidor/`.

## Personas
| Persona | Cares about | Challenge | Value we promise |
|---------|-------------|-----------|------------------|
| **Iniciante saindo da Poupança** | Segurança (FGC/Tesouro), liquidez e entender quanto ganha a mais sem risco desnecessário | Medo de errar, preguiça de contas de IR e desconfiança de bancos | Resposta líquida exata com taxas do BCB + passo a passo simples (Reserva + 50/30/20) |
| **Organizador de Orçamento & Metas** | Controle prático de gastos e clareza de quando chega no 1º milhão | Abandona planilhas genéricas na 2ª semana porque quebram fórmulas ou pedem 45 categorias | Planilha 50/30/20 limpa, zero macros, pronta em 5 min/semana e com inflação real |
| **Construtor de Renda Passiva (FIIs/Dividendos)** | Quanto precisa investir para gerar R$ X/mês e preço justo para não pagar caro | Cálculo de preço-teto, vacância/risco e medo de errar DARF/IRPF | Simuladores de Dividendos e Preço-Teto (Bazin/Graham) + futura Planilha PRO #2 |

## Problems & Pain Points
**Core problem:** O investidor pessoa física perde dinheiro na poupança ou adia investimentos por não ter números claros e uma rotina simples que conecte orçamento mensal, reserva de segurança e longo prazo.
**Why alternatives fall short:**
- Portais grandes têm calculadoras poluídas com anúncios, popups e foco em empurrar assessoria/corretora.
- Planilhas gratuitas da internet têm fórmulas quebradas (`#REF!`), macros VBA bloqueadas no Mac/celular/Sheets ou não consideram inflação real (IPCA).
- Apps de controle financeiro cobram assinatura mensal recorrente e exigem cadastro bancário sensível.
**What it costs them:** Rendimento perdido todo mês na poupança, descontrole no cartão/estilo de vida e falta de constância nos aportes.
**Emotional tension:** Medo de perder dinheiro, insegurança por não saber se está fazendo a conta certa de IR/inflação e frustração ao tentar manter controle financeiro.

## Competitive Landscape
**Direct:** Mais Retorno, Mobills, calculadoras do InfoMoney e Investidor10 — fortes em SEO e volume, mas com poluição visual, excesso de anúncios ou viés comercial de corretora.
**Secondary:** Planilhas gratuitas genéricas da web e apps pagos por mensalidade — falham na integração 50/30/20 → Reserva → 1º Milhão com inflação real e compatibilidade universal sem VBA.
**Indirect:** Deixar o dinheiro parado na poupança ou controlar gastos de cabeça / no bloco de notas.

## Differentiation
**Key differentiators:**
- Indicadores oficiais do Banco Central (Selic, CDI, IPCA, Dólar) com proveniência transparente por campo (`/api/indicadores.json`).
- Motor matemático determinístico auditado nas calculadoras e nas simulações numéricas da IA (o LLM nunca inventa taxas).
- Planilha Oficial 100% sem macros (VBA): funciona no Excel (Windows/Mac), Google Sheets (navegador/celular) e LibreOffice.
- Conteúdo YMYL com compliance CVM explícito e zero recomendação de compra/venda.
**How we do it differently:** Unimos resposta matemática imediata + educação direta sem economês + ferramenta prática de execução (planilha) por pagamento único acessível (R$ 29,90).
**Why that's better:** O usuário resolve a dúvida em segundos sem cadastro e, quando quer levar o método para a vida real, paga menos que um mês de app para ter o sistema completo para sempre.
**Why customers choose us:** Clareza numérica imediata, visual limpo sem poluição de anúncios e ausência de promessas irreais.

## Objections
| Objection | Response |
|-----------|----------|
| "Preciso ter Microsoft Excel pago no PC?" | Não. O arquivo `.xlsx` funciona sem macros tanto no Excel quanto gratuitamente no Google Planilhas (navegador/celular) e LibreOffice. |
| "Vou acabar apagando alguma fórmula sem querer?" | Todas as células de cálculo vêm protegidas contra edição acidental — e sem senha, caso você queira auditar ou personalizar depois. |
| "A regra 50/30/20 serve para a minha renda?" | Sim. Na aba Configuração você ajusta livremente os percentuais (ex.: 60/20/20 ou 40/20/40) e todas as abas recalculam sozinhas. |
| "E se eu comprar e não me adaptar?" | Garantia incondicional de 7 dias processada diretamente pela Kiwify. |

**Anti-persona:** Day traders, especuladores de curto prazo, quem procura "dica quente" ou sinal de compra/venda de ativos, e quem busca consultoria individualizada regulada pela CVM.

## Switching Dynamics
**Push:** Cansaço de contas de cabeça, perda real para a inflação na poupança e frustração com planilhas complexas que quebram.
**Pull:** Simulação instantânea com dados oficiais do BCB + planilha organizada em 8 abas por pagamento único de R$ 29,90.
**Habit:** Continuar "empurrando com a barriga" ou usar o extrato do banco como único controle.
**Anxiety:** Medo de comprar mais um arquivo que não vai usar na segunda semana (mitigado pelo arquivo exemplo bônus + 5 min/semana + zero macros + garantia de 7 dias).

## Customer Language
**How they describe the problem:**
- "quanto rende 10 mil no CDB"
- "vale mais a pena CDB ou LCI"
- "como montar minha reserva de emergência"
- "quanto preciso ter investido para ganhar 3 mil por mês"
- "sair da poupança"
**How they describe us:**
- "calculadoras financeiras gratuitas com taxas do Banco Central"
- "sem economês"
**Words to use:** líquido (já com IR), taxa oficial do Banco Central, poder de compra real (pós-IPCA), sem economês, zero macros, pagamento único, passo a passo prático.
**Words to avoid:** "fórmula secreta", "revolucionário", "10x", "enriqueça rápido", "recomendação de compra", "garantia de rentabilidade", "sem risco nenhum".
**Glossary:**
| Term | Meaning |
|------|---------|
| **Motor Determinístico** | Cálculo matemático auditado em código com taxas oficiais do BCB (nunca gerado por chute de IA). |
| **Patrimônio Real** | Valor projetado descontando a inflação (IPCA) para mostrar o poder de compra equivalente a hoje. |
| **Planilha Oficial ABC** | Template `.xlsx` limpo de 8 abas (R$ 29,90 na Kiwify), acompanhado do arquivo bônus de exemplo preenchido. |

## Brand Values
**1. Número auditável antes de opinião**
Matemática financeira usa taxas oficiais verificáveis e fórmulas explícitas, nunca números inventados para parecer bonito.
*Costs us:* Recusamos deixar o LLM responder simulações numéricas por conta própria e evitamos promessas genéricas de ganho.

**2. Independência editorial sem conflito**
Educamos e simulamos cenários sem recomendar compra ou venda de valores mobiliários e sem poluir a tela com anúncios agressivos antes da hora.
*Costs us:* Deixamos o AdSense desligado na fase inicial e recusamos monetização que empurre produtos ruins para o leitor.

**3. Utilidade que roda em qualquer lugar**
Ferramentas e planilhas precisam abrir rápido no celular, Mac, Windows ou Google Sheets sem exigir software pago ou macros perigosas.
*Costs us:* Abrimos mão de automações VBA vistosas na planilha para garantir compatibilidade universal e zero alertas de segurança.

**Where each one is enforced:**
1. `src/lib/ai-assistant.ts` (`isDeterministicScenario`), `api/ia.ts`, e `src/pages/api/indicadores.json.ts` (proveniência por campo).
2. `src/config/site.ts` (`adsense.enabled: false`, `legalDisclaimer`) e `src/pages/diario-do-investidor/metodologia.astro`.
3. `scripts/build-planilha-abc.mjs` (fórmulas nativas 100% sem VBA) e `tests/planilha.test.ts`.

## Brand Voice
| Attribute | Means | Doesn't mean | Example line |
|-----------|-------|--------------|--------------|
| **Direto e claro** | Vai ao número e à conclusão prática logo no início | Falar seco ou frio | "A Reserva de Emergência não foi feita para dar lucro, mas sim para dar paz." |
| **Sem economês** | Traduz siglas (CDI, IPCA, LCI, FGC) para o impacto real no bolso | Infantilizar o leitor | "Calculadoras gratuitas, inteligência com dados oficiais do Banco Central e sem economês." |
| **Honesto nos limites** | Deixa claro riscos, liquidez, IR e o que é regra vs. medição | Criar medo ou prometer retorno | "LCI/LCA exige carência de 9 a 12 meses; se houver chance de resgate antes, prefira liquidez diária." |

**Tone by context:**
- Support: Paciente, prático e resolutivo (explica em passos simples).
- Launch: Claro sobre o que o produto entrega hoje e o que está em desenvolvimento.
- Errors: Transparente e sem inventar desculpas técnicas; oferece rota alternativa (ex.: ir direto ao simulador).
- Sales: Focado em utilidade prática, compatibilidade e redução de atrito (zero estética "course-bro").
- Social: Educativo, com exemplos numéricos reais usando Selic/CDI atuais.
**Terms we own:** ABC do Investidor, Planilha Oficial ABC 50/30/20, Diário do Investidor, sem economês.
**Never use (and why):** "dica quente" / "compre agora ação X" (violação CVM), "10x" / "segredo" (baixa credibilidade / AI slop), "fórmula mágica" (anti-ético).

## Proof Points
**Metrics:** [preencher com eventos reais após instrumentação de analytics e primeiras vendas]
**Customers:** [preencher com primeiros compradores reais autorizados]
**Testimonials:** [nenhum inventado — coletar após as primeiras vendas na Kiwify]
**Value themes:**
| Theme | Proof |
|-------|-------|
| Transparência de taxas | Indicadores consultados diretamente do Banco Central (SGS) com origem declarada por campo. |
| Qualidade técnica da planilha | Suíte automatizada (`tests/planilha.test.ts`) auditando 8 abas, 1.000 linhas de lançamento, fórmulas `SUMIFS` e ausência de erros `#REF!`/`#DIV/0!`. |

## Goals
**Business goal:** Transformar tráfego orgânico inicial (~20+ acessos únicos/dia) em base mensurável de leads próprios (Turso + Google Sheets) e vendas recorrentes da Planilha ABC (R$ 29,90), preparando o terreno para a Planilha PRO #2.
**Conversion action:**
- Primária: Clique no checkout Kiwify / compra da Planilha ABC (`checkout_kiwify_clicked`) e captura de lead (`lead_submitted`).
- Secundária: Uso das calculadoras (`calculator_used`), uso da IA (`ai_question_submitted`), cliques para `/planilha-abc` (`cta_planilha_clicked`) e cliques nos livros Amazon (`affiliate_book_clicked`).
**Current metrics:** Em `2026-12-17`: ~20 acessos únicos/dia reportados no painel; 0 leads no Turso; 4 registros em `ai_conversations` (3 testes internos + 1 consulta real); 0 eventos customizados de conversão configurados até o pacote P0.

## Learnings
*Decisions and tested lessons. Newest first. Keep it to about 20 active entries.*
| Date | Learning | Evidence | Applies to | Status |
|------|----------|----------|------------|--------|
| | | | | |

## Changelog
*Newest first. One line per revision: what changed and why.*
- v1 (2026-12-17) — Contexto inicial auto-rascunhado a partir do repositório e auditoria do Turso/código.
