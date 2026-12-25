# Conferência final do frame editorial — 2026-12-24

Capturas de tela não foram possíveis nesta sessão (o painel do Browser in-app
precisa estar visível para o screenshot; o erro retornado foi
`NATIVE_BROWSER_VIEWPORT_UNAVAILABLE`). No lugar da foto, a conferência foi
feita por sondas DOM no preview estático (`dist` servido em localhost:4399),
com o site real renderizado — paper, tipografia e larguras medidas, não o
código-fonte.

## Matriz de larguras (scrollWidth do documento ≤ viewport)

| Tela | 375 | 768 | 1024 | 1440 |
|---|---|---|---|---|
| / (home) | 361 | 754 | 1010 | 1426 |
| /diario-do-investidor/ | 361 | 754 | 1010 | 1426 |
| /diario-do-investidor/2026-12-24/ | 361 | 754 | 1010 | 1426 |
| /calculadoras/ | 361 | 754 | 1010 | 1426 |
| /calculadoras/juros-compostos/ | 361 | 754 | 1010 | 1426 |
| /planilha-abc/ | 361 | 754 | 1010 | 1426 |
| /calculadoras/alugar-vs-financiar/ | — | — | 1010 | — |
| /calculadoras/divida-cartao/ | — | — | 1010 | — |
| /calculadoras/dividendos/ | — | — | 1010 | — |
| /calculadoras/preco-teto-acoes-fiis/ | — | — | 1010 | — |
| /calculadoras/renda-fixa/ | — | 754 | 1010 | 1426 |
| /calculadoras/reserva-emergencia/ | — | — | 1010 | — |
| /guia/como-investir-do-zero-guia-completo/ | — | — | 1010 | — |
| /sobre/ | — | — | — | 1426 |
| /quanto-rende/cdb-100-cdi/5000-reais/ | — | — | — | 1440→1426 |

Nenhuma tela com rolagem horizontal (números = scrollWidth medido no iframe
mesmo-origem; viewport efetivo 361/754/1010/1426 pelo scrollbar do iframe).

## Pele editorial confirmada ao vivo

- `body` das 9 telas-chave: `rgb(251, 247, 239)` = `--paper`.
- `h1` com `font-family` iniciando em `Spectral` em todas as sondadas.
- Edição do Diário: kicker na tinta `--azul`, corpo 68ch, variação com
  seta+sinal (`▼ -0,22%`) em `--baixa` — não só cor.
- Planilha: CTAs PRO `rgb(169, 133, 47)` (`--dourado`) com texto `--ink`.

## Corrigido durante esta conferência (estouro achado em 1024/1440)

1. `.calc-workspace` das 7 rotas: trilha `380px 1fr` → `380px minmax(0, 1fr)`
   (o card de resultados forçava a track além do container).
2. `.kpi-grid` / `.rates-mini-grid`: `repeat(3, 1fr)` →
   `repeat(auto-fit, minmax(min(100%, 210px), 1fr))` (números tabulares
   gigantes não cabiam 3-colunas na coluna de resultados de ~540px).
3. `NextStepCard.astro`: a grade 2-colunas dependia de `@media (min-width: 820px)`
   do VIEWPORT, mas o card vive dentro de colunas de ~540px → virou
   container-query (`container-type: inline-size`, `@container (min-width: 780px)`)
   com fallback `@media (min-width: 1100px)` para motores sem container query.

Testes-fonte de guarda: `tests/redesign-calculadoras.test.ts` ganhou
"trilha minmax" e "kpi dobra" (RED→GREEN); NextStepCard é coberto pela
re-medição ao vivo (guarda-fonte da classe já existe em
`tests/redesign-institucional.test.ts`).

## Reduced motion

Sem emulador no painel, a checagem foi estrutural: blocos
`@media (prefers-reduced-motion: reduce)` presentes em `HeroIA.astro`,
`Ticker.astro`, `diario-do-investidor/index.astro` e `global.css` — as
superfícies animadas do frame.

## Portões da task 16

- `npx vitest run`: 753 testes passando (inclui as 2 guardas novas).
- `npm run build`: 112 páginas.
- `npm run diario:verify-build -- --online`: exit 0 (22 materiais, 5 mornas).
- `node scripts/audit-seo-lengths.mjs`: exit 0, "fora do limite: 22" (baseline).
- Mutação do `tests/redesign-tokens.test.ts`: trocar `#0A6690` por `#0A6691`
  derrubou 1 teste; revertido.
