# Horário da rotina do Diário — 02:00 BRT

Data: 2026-12-14. Ordem explícita do dono nesta data: a edição precisa estar no ar de manhã, para o time
conferir o site ao chegar ao trabalho.

## Diagnóstico que originou a ordem

- O cofre (`thresholds.json` e `carta.md`) e a página pública de metodologia afirmavam dezenove horas.
- A tarefa agendada do Qoder já roda às 02:00 BRT (`0 2 * * *`, `America/Sao_Paulo`) e o contrato da
  automação já declarava 02:00 BRT.
- A página pública, portanto, anunciava um horário que a automação não pratica.

## Mudança aprovada

1. `thresholds.runLocal` passa para `02:00`, com o pino de `src/lib/diario/governance.ts`, o tipo literal de
   `src/lib/diario/types.ts` e a validação de `src/lib/diario/schema.ts` acompanhando.
2. A carta passa a declarar 02:00 no fuso `America/Sao_Paulo`, com a razão editorial: a edição no ar no
   início da manhã.
3. A página de metodologia passa a declarar o mesmo horário do cofre.
4. Testes novos impedem nova divergência: a carta precisa conter o `runLocal` do `thresholds.json`, a
   página pública precisa conter o mesmo valor, e `parseThresholds` rejeita qualquer outro horário.

## Fora do escopo desta ordem

- Reagendar a tarefa do Qoder: o cron já roda às 02:00 BRT e o dono optou por mantê-lo.
- Alterar a janela de notícias de trinta e setenta e duas horas, fontes, limites ou taxonomia.
- Alterar a edição publicada de 2026-12-14, que permanece como está.

## Procedimento de mudança do cofre

Ordem explícita → editar os arquivos do cofre → append no changelog → recomputar `bundleSha256` → atualizar
`approval.json` com `charterVersion` e `instructionRef` → rodar os testes.

## Portões

`npm run diario:preflight`, `npm run diario:validate`, `npm test`, `npm run build`,
`npm run diario:verify-build -- --online` e `git diff --check`.
