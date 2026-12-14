# Mutation ledger — Diário do Investidor

Data: 2026-11-23. Task 3.

Comando de execução:

```bash
node .superpowers/sdd/2026-11-23-diario-do-investidor/run-task-3-mutations.mjs
```

Cada mutação foi aplicada isoladamente, o arquivo de teste indicado foi executado e o arquivo original foi restaurado em `finally`. Nenhuma mutação permaneceu no código. A primeira execução ampliada abortou por um alvo sintático incorreto no runner; após corrigir o alvo, uma lacuna de teste foi identificada e fechada antes da execução final.

| Mutação deliberada | Teste que falhou | Resultado observado |
|---|---|---|
| Remover a rejeição de dígitos na prosa | `validateEdition > rejects digits and HTML in editorial prose` | 1 falha / 33 passes |
| Remover a rejeição de HTML na prosa | `validateEdition > rejects digits and HTML in editorial prose` | 1 falha / 33 passes |
| Ignorar a reconstrução do snapshot | Três testes de snapshot, futuro e stale em `validate.test.ts` | 3 falhas / 31 passes |
| Aceitar mídia sem publishers independentes | Dois testes de publishers em `validate.test.ts` | 2 falhas / 32 passes |
| Aceitar CC BY-ND como única base autoral | `validateEdition > rejects a rewritten NewsItem based only on a CC BY-ND source` | 1 falha / 33 passes |
| Ignorar a recomputação de material/morno | Status adulterado e fonte repetida em `validate.test.ts` | 2 falhas / 32 passes |
| Desvincular evidência da coleta | `validateEdition > rejects evidence that differs from the collected source` | 1 falha / 33 passes |
| Desligar o delta substantivo do payload | `validateEdition > rejects a materially similar editorial payload` | 1 falha / 33 passes |
| Permitir reutilização de lição | `decideEdition > does not repeat a lesson already used in an earlier week` | 1 falha / 36 passes |
| Ignorar o hash do cofre | Dois testes de hash em `governance.test.ts` | 2 falhas / 35 passes |
| Ignorar lacuna no histórico diário | `validateAndPublish > marks history unavailable when a daily edition is missing instead of proving novelty` | 1 falha / 33 passes |
| Excluir observação da data da edição | Quatro testes de threshold/snapshot em `curate.test.ts` | 4 falhas / 33 passes |
| Rotular stale como medição atual | Cinco testes de stale em `curate.test.ts` | 5 falhas / 32 passes |
| Ignorar policy divergente | `validateEdition > rejects policy versions or source sets that diverge from the approved vault` | 1 falha / 33 passes |
| Reconstruir a seleção sem histórico | `decideEdition > keeps selected IDs aligned when a repeated source precedes a new cluster` | 1 falha / 36 passes |
| Aceitar observação anterior ambígua do dólar | `buildBcbSnapshot > does not calculate dollar change from conflicting observations on the prior date` | 1 falha / 36 passes |
| Aceitar edição de notícia sem evidência | `validateEdition > rejects a news edition that drops all selected evidence` | 1 falha / 33 passes |
| Desvincular data da edição da data BRT da coleta | `validateEdition > rejects a collection date that differs from the BRT retrieval date` | 1 falha / 33 passes |
| Contar aliases do mesmo publisher como mídia independente na curadoria | `decideEdition > does not count two allowlist IDs from one publisher as independent media` | 1 falha / 36 passes |
| Contar aliases do mesmo publisher como mídia independente na validação | `validateEdition > rejects two allowlist IDs that belong to the same media publisher` | 1 falha / 33 passes |
| Reabrir evento com excerpt copiado de título anterior | `decideEdition > does not treat an excerpt copied from a prior event source title as new evidence` | 1 falha / 36 passes |
| Calcular variação sobre valor stale publicado | `buildBcbSnapshot > does not calculate a dollar change when the published value remains stale` | 1 falha / 36 passes |
| Ignorar host da allowlist | `decideEdition > rejects an allowlisted source ID when the article host is not approved` | 1 falha / 36 passes |
| Aceitar item sem fonte | `validateEdition > rejects an item with no source` | 1 falha / 33 passes |
| Aceitar URL canônica repetida | `decideEdition > rejects repeated canonical URL` | 1 falha / 36 passes |
| Aceitar título normalizado repetido | `decideEdition > rejects repeated normalized title` | 1 falha / 36 passes |

Resultado: **26 de 26 mutações detectadas**.

## Achados da revisão focal

A revisão independente do diff não commitado contra `750937d` encontrou quatro achados altos/médios e um achado baixo. Os achados de código foram reproduzidos com testes antes da correção:

- **Alto:** edição com clusters de notícia podia descartar todos os itens e fontes. O validador agora exige evidência selecionada quando `newsClusterIds` não está vazio.
- **Alto:** `dollarChangePct` podia descrever observações diferentes do `measured.dolar` publicado. O cálculo agora exige que o valor publicado seja a observação atual `bcb-sgs` correspondente.
- **Médio:** a data da edição não era confrontada com a data BRT da coleta. `parseCollectedInputs` agora exige correspondência entre `inputs.date` e `inputs.retrievedAt`.
- **Médio:** dois IDs de allowlist do mesmo publisher contavam como independência. Curadoria e validação agora contam o publisher normalizado.
- **Médio:** evento anterior podia ser reaberto por excerpt copiado do título de uma fonte anterior. A comparação agora inclui títulos das fontes do evento; uma fonte oficial nova continua podendo justificar `official-news` por motivo independente.
- **Baixo, diferido:** o parser de `scripts/diario/curate.ts` aceita `--root` antes da data e ignora posicionais extras. O caminho usado pela automação não passa argumentos posicionais; a correção fica registrada para uma task futura sem ampliar este commit.

A execução final de mutações também expôs uma lacuna no teste de valor stale: o gate de decisão já bloqueava o gatilho, mas o snapshot ainda precisava de asserção direta de `dollarChangePct === null`. O teste novo falhou com a mutação (`expected 25 to be null`) e passou após restaurar o código original.

## Seed real

- Data: `2026-11-23`.
- Coleta: 54 candidatos, somente feeds allowlisted; nenhum corpo de matéria.
- Decisão: `material`, motivo `dollar-trigger`.
- Snapshot: dólar e demais campos exclusivamente do cache BCB; Selic futura foi omitida.
- Validação sem publicação: aprovada.
- Publicação exclusiva: `src/data/diario/edicoes/2026-11-23.json`.
- Nenhum push realizado.

## Task 6 — briefing, superfícies e prompt da automação

Data de execução: 2026-11-24. BASE: `35d85f0bd2a61167ae4f65490e62850f2aad16ca`.

Comando de execução:

```bash
node .superpowers/sdd/2026-11-23-diario-briefing-completo/run-task-6-mutations.mjs
```

As 14 mutações foram aplicadas isoladamente com substituição textual exata e única. Cada teste direcionado falhou com o código mutado; o conteúdo original foi restaurado em `finally`, com SHA-256 igual antes/depois e `git diff --exit-code -- <arquivo>` com código zero. O runner não usa `checkout`, `restore`, `reset`, `clean` ou `stash`.

| Mutação deliberada | Teste que falhou | Resultado observado |
|---|---|---|
| Remover a seção “O que aconteceu” | `surface.test.ts > renders the complete briefing only in the article variant` | Ausência de `briefing.whatHappened`; 1 falha / 18 skips |
| Remover a seção “Por que importa” | `surface.test.ts > renders the complete briefing only in the article variant` | Ausência de `briefing.whyItMatters`; 1 falha / 18 skips |
| Remover a seção “O que observar” | `surface.test.ts > renders the complete briefing only in the article variant` | Ausência de `briefing.whatToWatch`; 1 falha / 18 skips |
| Desligar a rejeição de dígitos na prosa | `schema.test.ts > rejects digits and HTML in every briefing prose field` | Parser não lançou erro; 1 falha / 72 skips |
| Desligar a rejeição de HTML na prosa | `schema.test.ts > rejects digits and HTML in every briefing prose field` | Parser não lançou erro; 1 falha / 72 skips |
| Aceitar apenas um item em “O que observar” | `schema.test.ts > rejects fewer than two or more than four watch items` | Parser não lançou erro; 1 falha / 72 skips |
| Aceitar briefing em edição morna | `schema.test.ts > rejects a briefing in a quiet edition` | Parser não lançou erro; 1 falha / 72 skips |
| Ignorar a reconstrução do briefing determinístico | `validate.test.ts > rejects a deterministic briefing that differs from the approved facts` | Validador não lançou erro; 1 falha / 39 skips |
| Aceitar seção de briefing copiada de edição material recente | `validate.test.ts > rejects a news briefing copied from a recent material edition` | Validador não lançou erro; 1 falha / 39 skips |
| Aceitar evento divergente do calendário aprovado | `validate.test.ts > rejects an event that does not match the approved calendar` | Validador não lançou erro; 1 falha / 39 skips |
| Ocultar indicador indisponível | `surface.test.ts > renders all four indicators including unavailable values without inventing freshness` | Sumiu o tratamento de valor nulo; 1 falha / 18 skips |
| Ocultar variação arquivada do dólar | `surface.test.ts > passes the archived dollar change and enables the BCB series note only in the archive` | Sumiu o bloco de `dollarChangePct`; 1 falha / 18 skips |
| Permitir reescrita de status e downgrade no prompt | `automation-prompt.test.ts > forbids schema drift, status rewriting and vault edits` | Sumiu a proibição de alterar `decision.status`; 1 falha / 9 skips |
| Rebaixar o schema do prompt para a versão 1 | `automation-prompt.test.ts > exige schema 2, briefing apenas em material e metadados factuais separados` | Prompt deixou de conter `schemaVersion: 2`; 1 falha / 9 skips |

Resultado: **14 de 14 mutações detectadas e 14 de 14 restauradas**, sem diff residual nos arquivos mutados. Verificação focal após a restauração: **4 arquivos / 142 testes aprovados**. Evidência: `task-6-mutation-results.json`, `task-6-mutations-run.log` e os 14 logs `task-6-mutation-<id>.log` em `.superpowers/sdd/2026-11-23-diario-briefing-completo/`.

A inspeção dos frames encontrou um defeito adicional: o mapa do arquivo material omitia `key` nas linhas medidas e no fallback indisponível, removendo os nomes das quatro séries. O teste de superfície foi reforçado, o RED foi observado e o mapa passou a devolver `{ key, ...(measured[key] ?? fallback) }`. GREEN: 19/19 na superfície e 534/534 na suíte serial; build de 90 páginas e `diario:verify-build` aprovados. Os nove frames foram recapturados e o HTML final confirmou os rótulos Selic, CDI, IPCA acumulado e Dólar / PTAX.

## Revisão final, mutações adicionais e dry-run real

A revisão final da branch contra `dfe117986e8cde1a199aa18f3d07ca3d11e2520c` foi executada em dois eixos independentes. Standards aprovou sem achados críticos/importantes e recomendou quatro endurecimentos menores; Spec apontou dois minors iniciais. O primeiro RED da correção focalizada produziu 3 falhas / 26 passes: ausência de `git diff --cached --check`, de `role="list"` e de balanceamento em “Fontes”. A segunda rodada encontrou o título do painel sem balanceamento e uma regra global que poderia alterar o hub; ambas foram movidas para o escopo do artigo. Revisão final: **Standards PASS e Spec PASS, sem achados restantes**.

Duas mutações adicionais comprovaram os testes reforçados:

| Mutação deliberada | Teste que falhou | Resultado observado |
|---|---|---|
| Trocar a série do dólar de `1 (Dólar / PTAX)` para `2 (Dólar / PTAX)` | `surface.test.ts > enables the exact BCB series note only in the archive` | A frase exata não foi encontrada; falha focal esperada |
| Trocar `diario-2026-11-23-briefing-v2` por `diario-2026-11-24-briefing-v2` | `automation-prompt.test.ts > fixa a versão exata e a operação no Mac às 19:00 BRT` | Dois tokens de versão distintos detectados; falha focal esperada |

Ambas foram restauradas byte a byte. As correções finais preservaram a semântica da lista com `role="list"`, tornaram os balanceamentos de títulos article-scoped, fixaram a versão exata do prompt e incluíram `git diff --cached --check` depois do staging explícito. Verificação fresca: TypeScript limpo, **534/534 testes**, build de **90 páginas**, `diario:verify-build` e `git diff --check` aprovados. Nove frames desktop/mobile foram recapturados e inspecionados: hub, seed sem notícias, metodologia, artigo rico sintético e menu mobile; **zero erros de console** e fixture temporária removida.

### Dry-run real de 2026-11-24, sem publicação

- Coleta: 54 candidatos allowlisted — 29 do BCB e 25 da The Conversation Brasil; somente feeds e metadados/excerpts limitados.
- Janela de 24 horas: sete candidatos. A única notícia oficial recente do BCB tratava de cooperação entre bancos centrais e não casou com os tópicos editoriais atuais; os seis itens recentes da The Conversation são CC BY-ND e não podem ser parafraseados pela IA.
- Decisão real: `material` por `dollar-trigger`; zero clusters e zero fontes de notícia selecionadas.
- Snapshot bruto: dólar `5.8573` em 2026-11-24 contra `5.9708` em 2026-11-23, variação de **-1,9009178%**; CDI `13,65%`; IPCA-12m `4,63%`; Selic com data futura e portanto não publicada como medição atual.
- Briefing: os três blocos determinísticos foram gerados em cache, coerentes com a queda do dólar e sem dígitos ou recomendação.
- Limite editorial: o dry-run prova o caminho conservador e factual, mas **não prova a qualidade de um briefing rico escrito por IA com notícias**, pois a configuração atual não selecionou notícia financeira utilizável. Nenhuma edição foi publicada, nenhum arquivo do cofre mudou e nenhum push foi realizado.

## Expansão mínima das fontes — 2026-11-24

Commit do cofre: `ea48609ca196a7b6f9393cc8d2909cf3ebcf0595`. A expansão adicionou somente notas técnicas do BCB e o feed econômico da Câmara; Senado, atos e comunicados do BCB, CVM, IBGE, Tesouro, governo federal e mídia adicional continuam desabilitados e sem feeds.

O GREEN encontrou um acoplamento não previsto no plano: `parseApproval` fixava o caminho do plano anterior. A correção foi limitada a `APPROVED_INSTRUCTION_REF`, com teste novo do caminho aprovado e rejeição do caminho anterior; RED observado antes da correção e GREEN depois. A forma do schema, o parser, os thresholds, o coletor e a UI não mudaram.

| Mutação deliberada | Teste que falhou | Resultado observado |
|---|---|---|
| Trocar o URL da Câmara de `ECONOMIA` para `OUTRA` | Hash do cofre e seed exato da Câmara em `governance.test.ts` | 4 falhas / 34 passes |

O arquivo mutado foi restaurado em `finally`; o SHA-256 de `allowlist.json` foi `97fabd47176e7328cad8dab0bd9530b0d8cf837d2bc248120336fb549968d087` antes e depois. Governança focal: **38/38 testes** após a restauração e após o commit.

### Coleta e curadoria reais, sem publicação

- `npm run diario:collect -- 2026-11-24`: **73 candidatos** — 38 do BCB, 10 da Câmara e 25 da The Conversation Brasil. Os caminhos canônicos confirmaram **9 candidatos de notas técnicas do BCB**; nenhum corpo de artigo foi requisitado.
- `npm run diario:curate -- 2026-11-24`: decisão `material`, motivos `dollar-trigger` e `official-news`, um cluster de `juros` e uma fonte oficial selecionada.
- Fonte selecionada: Câmara dos Deputados, “Motta vê ajuste fiscal como essencial para avançar com investimentos em 2027”, publicada em 2026-11-24; excerpt limitado “Presidente cobrou, porém, mais medidas para conter juros e dólar”.
- A seleção prova que o novo feed produz notícia econômica utilizável. O briefing rico ainda não foi escrito ou validado por IA nesta etapa; a curadoria não publicou uma edição datada nova.
- Verificações: `npx tsc --noEmit` limpo; suíte serial **535/535 testes**; build de **90 páginas**; `diario:verify-build` aprovado com hub, um arquivo material e zero edições mornas sem URL; `git diff --check` aprovado.
- `src/data/diario/edicoes/2026-11-23.json` permaneceu byte-idêntico à base `0e1993e`. Nenhum push foi realizado.

## Verificação end-to-end — 2026-11-25

Comandos e resultados, todos no worktree `feat/diario-do-investidor`:

| Verificação | Resultado |
|---|---|
| `npx tsc --noEmit` | limpo |
| `npx vitest run` | **534/534 testes**, 23 arquivos |
| `npm run build` | **90 páginas** em `dist/` |
| `npm run diario:verify-build` | hub, 1 arquivo material, 0 edição morna sem URL, endpoint alinhado |
| `git diff --check` | limpo |

Rotas no preview local (`astro preview`): hub **200**, arquivo material `2026-11-23` **200**, data quiet `2026-11-22` **404**, metodologia **200**, `/api/diario/edicao.json` **200**. O sitemap local traz hub, arquivo material e metodologia; a data quiet não vira URL. O HTML arquivado preserva o snapshot da edição (`13,65`, `4,63`, `5,9708`) em vez dos valores vivos.

Navegador por CDP (Chromium headless, desktop 1440 e mobile 390): hub, arquivo e metodologia **sem erro de console**. O menu mobile alterna `aria-expanded` de `false` para `true` e a navegação fica visível. O único 404 é `/_vercel/insights/script.js`, presente também nas páginas já publicadas — é artefato do preview local, não regressão.

Comparação com o site no ar: as 86 URLs já publicadas permanecem idênticas no sitemap local; as 3 URLs novas são só do Diário. A home conserva canonical, título e os três blocos de JSON-LD (`WebSite`, `Organization`, `Person`); a diferença no HTML é a navegação e os cards do Diário. Nenhum push foi realizado.

## Task 6 do plano — rebuild diário de garantia

Data de execução: 2026-11-25. BASE: `762ac8d`.

Comando de execução:

```bash
node .superpowers/sdd/2026-11-23-diario-do-investidor/run-task-6-cron-mutations.mjs
```

As mutações foram aplicadas isoladamente com substituição textual exata e única; cada teste focal falhou com o código mutado e o arquivo original foi restaurado em seguida, com SHA-256 igual antes e depois.

| Mutação deliberada | Teste que falhou | Resultado observado |
|---|---|---|
| Reintroduzir a comparação com `/api/indicadores.json` e o skip `sem-dados-novos` | `rebuilda de garantia sempre que o BCB responde, sem comparar com o publicado` | 1 falha / 6 passes |
| Remover a guarda que interrompe o rebuild quando o BCB não responde | `não rebuilda quando uma das séries do BCB falha, para não publicar referência como medição` | 1 falha / 6 passes |
| Aceitar falha parcial do BCB | `não rebuilda com o BCB fora, para não publicar os defaults hardcoded` e `não rebuilda quando uma das séries do BCB falha, para não publicar referência como medição` | 2 falhas / 5 passes |

Resultado: **3 de 3 mutações detectadas**, com o arquivo restaurado byte a byte.

### Revisão em dois eixos do commit do cron

Standards: nenhuma violação dura de `AGENTS.md`; os achados foram de evidência e de legibilidade. Spec: o comportamento pedido foi cumprido, com um achado médio sobre a falha parcial do BCB.

Rulings:

- **Falha parcial interrompe o rebuild.** O código anterior reconstruía com uma série do BCB fora e o build publicava a referência de configuração sob uma data fresca, sem rótulo. O cron agora exige as quatro séries, e o skip passa a reportar `failedSeries` para o operador distinguir queda total de série única.
- **Nomenclatura `freshDate`/`updatedAt` mantida.** `updatedAt` é o nome de contrato do payload publicado em `/api/indicadores.json` e do ticker; renomear a chave só dentro da resposta do cron mudaria o nome sem mudar o que o consumidor vê.
- **Teste duplicado removido.** O caso “rebuilda mesmo sem observação nova do BCB” exercitava o mesmo caminho do caso base depois que o double deixou de modelar a data publicada. A cobertura distintiva ficou em um caso só, com `skipped` indefinido e nenhuma chamada fora do BCB e do Deploy Hook.
- **Host de produção fora do teste.** O stub agora registra qualquer destino fora do BCB e do Deploy Hook como inesperado, o que é mais forte do que fixar o domínio do site no teste.
- **Ponteiro de duplicação corrigido.** A lógica de data duplicada pelo cron está em `src/lib/bcb.ts`, não em `src/lib/indicators.ts`.

### Achado aberto, fora do escopo deste commit

- O ticker global (`src/components/Ticker.astro`) mostra os valores do `/api/indicadores.json` e a data de `updatedAt`, mas não lê `origins`. Se uma série do BCB cair durante o build, o ticker exibe a referência de configuração ao lado de uma data fresca, sem rótulo. As superfícies do Diário rotulam a origem (`Referência de configuração` em `src/components/diario/IndicatorGrid.astro`). A janela é do build, que busca o BCB de forma independente; o rebuild diário de garantia apenas aumenta o número de builds. Fica registrado para task dedicada de rotulagem no ticker.
- Meta Selic com data futura: o build publica a observação datada para o próximo período do Copom como Selic corrente, enquanto o snapshot curado do Diário descarta datas futuras. Alinhamento pendente e já conhecido.

## Revisão final da expansão

- **Standards:** nenhuma violação dura de `AGENTS.md`. Um achado Minor de duplicação: a lista exata de fontes habilitadas é afirmada tanto no snapshot verificado quanto na seed bruta em `governance.test.ts`. Fica diferido porque ambas as asserções protegem contratos distintos e a repetição não altera comportamento.
- **Spec:** PASS, sem achados Critical, Important ou Minor. A revisão independente confirmou os dois feeds novos, as fontes excluídas, as versões, o hash canônico, a referência do plano, a coleta somente de feeds e a edição anterior intacta.
- Não houve achados Critical ou Important; nenhuma rodada adicional de correção foi necessária. Nenhum push foi realizado.

## Conserto de 2026-11-26 — item sem corpo e corrente de continuidade

Dois portões novos, cada um escrito como teste RED antes da mudança de código e executado
isoladamente com restauração em seguida.

| Mutação deliberada | Teste que falhou | Resultado observado |
|---|---|---|
| `if (!title \|\| !url) continue` (portão novo removido) | `discards an RSS item with an empty description / no description at all` e os cinco testes de corpo rejeitado | 7 falhas / 170 passes |
| Conferir `primaryExcerpt` em vez de `excerpt` (mata o fallback Atom) | Seis testes de fallback de conteúdo Atom em `ingest.test.ts` | 6 falhas / 171 passes |
| Corrente voltando a começar no arquivo mais antigo | `ignores a gap older than the most recent edition when proving the chain` | 1 falha / 41 passes |
| Exigir a véspera, sem perdoar noite perdida | `forgives the single night the automation itself missed` | 1 falha / 41 passes |
| Remover o portão de continuidade | `marks history unavailable when two nights are missing after the most recent edition` | 1 falha / 41 passes |

Rulings:

- **Quatro testes reescritos, não enfraquecidos.** `rejects unknown Atom content types`, `rejects Atom XHTML content`,
  `rejects inherited object names used as HTML entities` e `does not treat RSS content:encoded as an Atom content fallback`
  afirmavam `excerpt: ''` — exatamente o estado que o schema recusa e que derrubou a rodada de 25/11. Passaram a afirmar que
  o item não chega ao cache, mantendo a asserção do sentinela ausente no JSON persistido.
- **Teste renomeado.** `marks history unavailable when a daily edition is missing instead of proving novelty` virou
  `... when two nights are missing after the most recent edition`; a linha antiga deste ledger aponta para o nome anterior.
- **Onze fixtures em sete testes ganharam corpo.** Itens de parsing de título e URL em `ingest.test.ts` não tinham
  `description` e, sem corpo, deixaram de ser candidato; a asserção original sobre título e URL permaneceu.
- **Evidência real, fora da árvore canônica:** coleta de 2026-11-26 reproduzida em cópia do repo — 73 fontes no cache,
  zero `excerpt` vazio, curadoria concluiu e decidiu `morno` por `history-unavailable` (última edição 2026-11-23, três noites
  perdidas, além do perdão de uma). Câmara dos Deputados seguiu contribuindo 9 itens.
- Suíte completa: 544 testes em 23 arquivos; `npm run build` e `npm run diario:verify-build` verdes. Nenhum push foi realizado.

## Preflight da automação — 2026-11-26

Prompt versionado: `diario-2026-11-26-preflight-v3`. O portão foi escrito com RED antes da
implementação e cobre raiz física, worktree, branch, HEAD destacado, remotes de pull e push e os
onze arquivos obrigatórios entre cofre e superfície pública.

| Mutação deliberada | Teste que falhou | Resultado observado |
|---|---|---|
| Desligar a comparação da raiz física | `rejects a different physical root before reading Git metadata` | 1 falha / 17 skips |
| Desligar a rejeição de worktree | `rejects a linked worktree even when its path and remote look valid` | 1 falha / 17 skips |
| Desligar a exigência de `main` | `rejects a non-main branch` e `rejects detached HEAD` | 2 falhas / 16 skips |
| Desligar a comparação do remote de pull | `rejects a different fetch remote` | 1 falha / 17 skips |
| Desligar a comparação do remote de push | `rejects a different push remote` | 1 falha / 17 skips |
| Desligar a exigência dos arquivos obrigatórios | Os onze casos `rejects a missing required file` | 11 falhas / 7 skips |

Resultado: **6 de 6 mutações detectadas e restauradas**, sem `false &&` residual. O prompt também
teve RED observado para versão, preflight antes do lock, `verify-build`, publicação condicionada,
igualdade entre `HEAD` e `refs/remotes/origin/main` e segunda execução do preflight depois do pull.

A leitura direta do checkout canônico ainda encontrou as rotas antigas, porque ele estava atrás de
`origin/main`. Por isso o prompt repete o preflight depois do pull: se o pull retirar a superfície,
a execução para antes da coleta. Nenhuma configuração do Qoder foi alterada.

Verificação final: TypeScript limpo; **549/549 testes em 24 arquivos**; build de **87 páginas**;
`diario:verify-build` confirmou o Diário offline; `git diff --check` limpo. Nenhum commit ou push foi
realizado.

### Correções da revisão do preflight — 2026-11-26

A revisão independente encontrou quatro achados: portões finais incompatíveis entre offline e online,
URLs adicionais de push, ref `origin/main` ambígua e worktree de teste em HEAD destacado. Todos foram
corrigidos sem restaurar o Diário nem configurar o Qoder.

| Mutação deliberada | Teste que falhou | Resultado observado |
|---|---|---|
| Aceitar a primeira URL de pull mesmo com URL adicional | `rejects an additional fetch URL` | 1 falha / 19 skips |
| Aceitar a primeira URL de push mesmo com URL adicional | `rejects an additional push URL` | 1 falha / 19 skips |
| Desligar o modo `--online` do verificador | `aceita hub, arquivo material e endpoint alinhados no modo online` | 1 falha / 17 skips |
| Ignorar a igualdade entre endpoint e última edição | `rejeita endpoint divergente no modo online` | 1 falha / 17 skips |
| Voltar a usar `origin/main` no prompt | `adquire o lock antes do pull...` | 1 falha / 10 skips |
| Remover `--online` do comando no prompt | `coleta, recura e deixa o lock...` | 1 falha / 10 skips |

Resultado: **6 de 6 novas mutações detectadas e restauradas**. O teste de superfície agora acompanha o
modo real do checkout e o verificador tem padrão offline explícito; o prompt usa o modo online somente
quando a superfície pública estiver restaurada. O fixture de worktree usa `main`, com branch e remote
aparentemente válidos, provando que a rejeição vem do vínculo de worktree.

A revisão independente encontrou um achado Important no fixture online: ele copiava todas as edições
do repositório, mas montava página e endpoint apenas para a edição fixa. Com uma edição posterior
temporária, o teste `aceita hub, arquivo material e endpoint alinhados no modo online` falhou com
`Arquivo material ausente: 2026-11-24`. O fixture passou a copiar somente a edição fixa para um diretório
isolado; o mesmo teste ficou GREEN mesmo com a edição posterior presente. A edição temporária foi
removida e não entrou no diff.

### Conserto de 2026-12-09 — relógio congelado no portão de proveniência

A rodada das 02:00 de 09/12 coletou, curou e escreveu a edição morna do dia, mas parou no `npm test`
(1 falho / 652 passando) e não commitou nada. Causa: `tests/indicator-provenance.test.ts` entregava ao
BCB simulado uma observação datada de `09/12/2026` e exigia que ela fosse recusada como ainda não
realizada. O filtro de `src/lib/bcb.ts` (`fetchBcbLastValue` e `latestRealizedDate`) é `data <= hoje`,
então a partir de 09/12/2026 a constante deixou de ser futuro e o portão ficou **vermelho para sempre** —
toda rodada futura morreria no mesmo passo. O arquivo não congelava relógio nenhum; o irmão
`tests/api-cron-indicadores.test.ts` já usava `vi.useFakeTimers({ toFake: ['Date'] })` + `setSystemTime`.

Conserto: `beforeEach` congela só o `Date` em `2026-11-26T12:00:00Z` (dia em que o arquivo foi escrito) e
o `afterEach` devolve o relógio real. **Nenhuma linha de código de produto mudou** — `src/lib/bcb.ts`
voltou byte-idêntico ao HEAD depois das mutações. A promessa continua a mesma: observação não realizada
não recebe origem `bcb-sgs` nem data de outra série.

| Mutação deliberada | Teste que falhou | Resultado observado |
|---|---|---|
| `fetchBcbLastValue` devolve `observations[0]`, ignorando `data <= hoje` | `serie sem observacao realizada nao recebe data de outra serie` | 1 falha / 22 passando |
| Remover o `setSystemTime` (relógio volta a seguir a parede) | idem | 1 falha / 22 passando |
| Congelar em `2027-01-15`, depois da data literal | idem | 1 falha / 22 passando |

Resultado: **3 de 3 mutações detectadas e restauradas**. A terceira é a prova de independência do
calendário: com o relógio congelado em 2027 o único teste que falha é o da observação futura, ou seja, o
resultado do arquivo é governado pelo instante congelado e não pela data real da execução.

Verificação final: **653/653 testes em 26 arquivos**; build de **96 páginas**;
`diario:verify-build -- --online` confirmou hub, metodologia, home, sitemap, 7 arquivos materiais,
5 edições mornas sem URL e endpoint alinhado; `git diff --check` limpo. A edição morna de 09/12
(`history-unavailable`, 84 candidatos, três noites perdidas 06-08/12 sem internet) foi revalidada em
modo somente leitura antes do commit.

### Régua de 2026-12-09 — janela de uma semana na corrente de continuidade

A queda de internet de 06-08/12 deixou três noites sem edição. A régua antiga media o intervalo a
partir do arquivo mais antigo e perdoava uma única noite, então qualquer alvo posterior a 05/12 caía em
`history-unavailable` e a rodada só podia escrever edição morna — sem URL pública. O dono aprovou em
09/12 trocar a régua: a novidade é provada contra as últimas dez edições materiais, e uma queda de rede
de até uma semana não invalida essa comparação.

Conserto em `src/lib/diario/validate.ts`: `MAX_HISTORY_GAP_DAYS = 7`, intervalo medido da edição **mais
recente** até a data pedida, e o helper `nextDate()` (agora sem uso) removido. O portão que rejeita
arquivo datado de hoje ou do futuro continua intacto. Nada foi backfillado: 06, 07 e 08/12 seguem sem
edição, porque nunca rodaram.

| Mutação deliberada | Teste que falhou | Resultado observado |
|---|---|---|
| `MAX_HISTORY_GAP_DAYS = 70` | `marks history unavailable when the most recent edition is more than a week old` | 1 falha / 43 passando |
| Trocar `elapsedDays > 7` por `>= 7` | `still proves novelty on the seventh day without an edition` | 1 falha / 43 passando |
| Medir do arquivo mais antigo (`.at(0)`) em vez do mais recente | `ignores a gap older than the most recent edition when proving the chain` | 1 falha / 43 passando |

Resultado: **3 de 3 mutações detectadas e restauradas**. RED conferido antes do GREEN: só os dois testes
novos falharam, com a mensagem de histórico indisponível esperada.

Verificação final: **655/655 testes em 26 arquivos**; `npx tsc --noEmit` sem erro; build de **97 páginas**;
`diario:verify-build -- --online` confirmou hub, metodologia, home, sitemap, 8 arquivos materiais,
4 edições mornas sem URL e endpoint alinhado; `git diff --check` limpo. A edição morna de 09/12 foi
substituída pela material do mesmo dia por ordem expressa do dono, com o arquivo removido antes da
recoleta (o portão de histórico rejeita arquivo datado do alvo).

### Classificador de 10/12 — o excerto não pode votar mais que o título

A rodada das 02:00 de 10/12 fechou o dia como morno com 62 candidatos e nenhum selecionado, e a página
pública explicou o dia com o recuo do câmbio. O motivo real estava no diagnóstico: o comunicado do
Copom da noite anterior, que anuncia a decisão sobre a taxa Selic, foi recusado como `topic-not-allowed`
com tópico `inflacao`. A contagem de termos era feita sobre título e excerto somados, e o excerto de um
comunicado do Copom é longo e fala muito de preços — então `inflacao` pontuava mais que `juros` e o item
caía numa janela de feed (`comunicadoscopom`) que só admite `renda-fixa` e `juros`. A notícia mais
importante do dia era classificada como assunto que a própria janela não aceita.

Conserto em `src/lib/diario/curate.ts` (`classifyTopic`): o título é a síntese do próprio editor e passa
a valer o dobro do excerto na pontuação (`TITLE_WEIGHT = 2`). O excerto continua decidindo quando o
título não nomeia tópico aprovado, e a exclusão de cripto continua avaliando o texto inteiro.

| Mutação deliberada | Teste que falhou | Resultado observado |
|---|---|---|
| `TITLE_WEIGHT = 1` (volta à soma simples) | `classifies a Copom statement as juros when the title names the decision and the excerpt dwells on prices` | 1 falha / 59 passando |
| Título decide, excerto ignorado | `still classifies by the excerpt when the title names no approved topic` | 1 falha / 59 passando |
| Peso aplicado ao excerto em vez do título | `classifies a Copom statement as juros ...` | 1 falha / 59 passando |

Resultado: **3 de 3 mutações detectadas e restauradas**, cada uma morta por exatamente um teste nomeado.
RED conferido antes do GREEN: o teste novo falhou com `topic-not-allowed` / `inflacao`, exatamente o
diagnóstico da rodada real de 10/12.

Verificação final: **657/657 testes em 26 arquivos**; `npx tsc --noEmit` sem erro; build de **98 páginas**;
`diario:verify-build -- --online` confirmou hub, metodologia, home, sitemap, 9 arquivos materiais,
4 edições mornas sem URL e endpoint alinhado; `git diff --check` limpo. A edição morna de 10/12 foi
substituída pela material do mesmo dia por ordem expressa do dono, com o arquivo removido antes da
recoleta. Efeito medido sobre as noites com cache: o classificador novo não rebaixa nenhum dia e devolve
o comunicado do Copom de 10/12 como selecionável.

## Rodada isolada em clone limpo — 2026-12-11

Prompt versionado: `diario-2026-12-11-preflight-v5`. A rodada mantém o lock no checkout canônico,
mas cria um clone limpo de `origin/main` e executa coleta, curadoria, rascunho, validação, testes,
build, commit, push e verificação HTTP dentro desse clone. O CLI de preflight passou a aceitar
`--root` para validar a raiz física do clone sem afrouxar a exigência de árvore limpa, branch `main`,
remotos e arquivos obrigatórios.

| Mutação deliberada | Teste que falhou | Resultado observado |
|---|---|---|
| Ignorar a raiz explícita e validar o clone contra a raiz canônica | `cli.test.ts > accepts an explicit clone root in the preflight CLI` | 1 falha / 9 skips; o clone foi rejeitado como pasta incorreta |
| Trocar o clone limpo por pull no checkout canônico | `automation-prompt.test.ts > prova o checkout canônico, adquire o lock e só então cria o clone limpo` | 1 falha / 11 skips; o fragmento `git clone` desapareceu |

Resultado: **2 de 2 mutações detectadas e restauradas**. O contrato externo lido pela tarefa agendada
foi sincronizado byte a byte com `docs/diario/automation-prompt.md`. A verificação focal após a
restauração aprovou **22 testes em 2 arquivos**.

## Cobertura fiscal, mídia verificada e contrato v6 — 2026-12-14

Ordem expressa do dono em 2026-12-14, depois de a edição do dia sair sem notícia selecionada. Branch
`fix/diario-cobertura-2026-12-14`, commits `f621f01`, `1aca94e` e `1ee2fac`. Cofre `1.0.5`, allowlist
`1.4.0`, thresholds `1.2.0`, com `approval.json` reemitido para o novo `bundleSha256`.

Causa medida: só dois feeds úteis estavam habilitados (Banco Central e Câmara), a The Conversation
Brasil é 100% bloqueada por CC BY-ND, e o classificador não conhecia `poupanca`, `cambial` nem
qualquer assunto fiscal. Dos 82 candidatos da rodada, 30 caíram fora da janela, 27 fora de assunto e
25 em CC BY-ND.

### Mutações do filtro de recomendação e do vocabulário

Executadas em `src/lib/diario/curate.ts`, cada uma isolada e restaurada em seguida, contra
`tests/diario/curate.test.ts` e `tests/diario/briefing.test.ts` (103 testes).

| Mutação deliberada | Resultado observado |
|---|---|
| Desligar a frase de recomendação | 5 falhas / 98 passes |
| Desligar o par verbo de ordem + ticker | 1 falha / 102 passes |
| Desligar o imperativo no título | 1 falha / 102 passes |
| Remover o portão `recommendation-excluded` inteiro | 10 falhas / 93 passes |
| Remover `cambial` do vocabulário de câmbio | 1 falha / 102 passes |
| Remover `poupanca` do vocabulário de renda fixa | 1 falha / 102 passes |
| Voltar `compras` para `compras?` | 1 falha / 102 passes |
| Remover o assunto `fiscal` do classificador | 2 falhas / 101 passes |

Resultado: **8 de 8 mutações detectadas e restauradas**, arquivo byte-idêntico ao original.

### Mutações do contrato `diario-2026-12-14-preflight-v6`

O prompt v6 corrige o clone que usava o nome do remoto como URL, exige identidade Git conferida no
clone, proíbe substituir `npm test` por invocação alternativa, amplia a retentativa da verificação no
ar para `--retry 40 --retry-delay 15`, proíbe processo em segundo plano sustentando o lock e exige
título e resumo editoriais sem mecânica interna da curadoria.

| Mutação deliberada | Resultado observado |
|---|---|
| Clone pelo nome do remoto | Detectada |
| Remover a regra de identidade do clone | Detectada |
| Trocar “é proibido” por “é permitido” na substituição de `npm test` | Detectada |
| Reduzir a retentativa para `--retry 12 --retry-delay 5` | Detectada |
| Remover a proibição de processo em segundo plano | Detectada |
| Remover a regra de redação editorial do título e do resumo | Detectada |
| Remover a lista de mecânica interna proibida | Detectada |
| Rebaixar a versão para `diario-2026-12-11-preflight-v5` | Detectada |

Resultado: **8 de 8 mutações detectadas e restauradas**. A primeira rodada deixou escapar a mutação
de identidade: o teste usava um regex com `.*` guloso sobre o documento inteiro e casava com outra
frase. O teste foi fechado com a frase exata e a mutação passou a ser detectada.

### Efeito medido em simulação

`npm run diario:simulate -- 2026-12-15 --as-of 2026-12-15T05:00:00Z`: 111 candidatos (BCB 49, Câmara
8, InfoMoney 9, Money Times 10, Seu Dinheiro 10, The Conversation 25) e decisão **material** por
`official-news`, com a notícia fiscal da Câmara sobre o relatório da Receita do Orçamento de 2027. O
filtro de recomendação descartou exatamente três itens de recomendação dos feeds de mídia, sem falso
positivo observado. A história de aquisição societária que o classificador rotulava como `consumo`
deixou de ser selecionada depois do ajuste de `compras?` para `compras`.

## Horário da rotina em 02:00 BRT — 2026-12-14

Ordem explícita do dono: a edição precisa estar no ar de manhã, para o time conferir o site ao chegar
ao trabalho. O cofre e a página pública afirmavam dezenove horas, enquanto a tarefa agendada e o
contrato v6 já rodavam às 02:00 BRT; a página anunciava um horário que a automação não pratica.
`thresholds.json` passou para 1.3.0 com `runLocal: "02:00"`, a carta e o changelog para 1.0.6, e a
aprovação passou a referenciar `docs/superpowers/plans/2026-12-14-diario-horario-02h.md`.

### Mutações do portão de horário

| Mutação deliberada | Resultado observado |
|---|---|
| `parseThresholds` volta a aceitar `19:00` | 5 falhas / 77 passes em `tests/diario/schema.test.ts` |
| `PINNED_THRESHOLDS.runLocal` volta para `19:00` | 3 falhas / 40 passes em `tests/diario/governance.test.ts` |
| Carta volta a declarar `19:00` | 1 falha no teste de coerência carta × thresholds |
| Metodologia volta a dizer “dezenove horas” | 1 falha no teste de coerência página × cofre |
| Aprovação volta ao plano superado | 15 falhas / 28 passes em `tests/diario/governance.test.ts` |

Resultado: **5 de 5 mutações detectadas e restauradas**, com arquivos byte-idênticos ao original.

Os dois testes de coerência são novos: a carta precisa conter o `runLocal` do `thresholds.json` e a
página pública precisa conter o mesmo valor, lido do cofre. Sem eles, a divergência que originou esta
ordem poderia voltar sem falhar nenhum portão.
