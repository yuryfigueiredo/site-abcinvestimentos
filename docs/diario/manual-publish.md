# Publicação manual do Diário do Investidor (PC Windows)

Runbook operacional para publicar a edição diária do **Diário do Investidor** a partir do PC Windows enquanto o servidor Mac estiver fora do ar.

Este procedimento preserva integralmente o contrato editorial e técnico **`diario-2026-12-14-preflight-v6`** definido em [automation-prompt.md](automation-prompt.md), adaptando apenas os pontos exclusivos de sistema operacional.

- **Publicação direta autorizada pelo dono:** após todos os portões locais passarem verdes, o agente está autorizado a commitar e executar `git push origin main` diretamente, sem pedir aprovação extra antes do push.
- **Imutabilidade do contrato:** nunca edite `docs/diario/automation-prompt.md`, `src/lib/diario/preflight.ts` ou o cofre em `src/data/diario/curadoria/` durante uma publicação diária.

---

## Janela de horário (`America/Sao_Paulo`)

- **Horário recomendado:** **após a meia-noite** (ex.: entre `00:05` e `02:00` BRT) para publicar a edição do dia que acabou de começar.
- **Atenção antes da meia-noite:** os scripts `diario:collect`, `diario:curate` e `diario:validate` usam `currentDateBrt()` (`America/Sao_Paulo`). Se rodar às `23:45` BRT, a data editorial gerada será a do dia que está terminando — se a edição daquele dia já existir em `src/data/diario/edicoes/<date>.json`, a validação bloqueará a gravação (sobrescrita é proibida).
- Caso seja necessário rodar antes da meia-noite por ausência de edição daquele dia civil, confirme antes que `src/data/diario/edicoes/<date>.json` ainda não existe.

---

## Cuidados específicos do Windows

1. **Preservar LF no cofre (`core.autocrlf false`):**
   - `verifyGovernance()` valida o SHA-256 exato dos 6 arquivos de `src/data/diario/curadoria/` contra `approval.json`. Se o Git converter LF para CRLF no checkout, o hash quebra.
   - Mantenha sempre `git config --local core.autocrlf false` neste repositório antes de dar `git pull`.
2. **PowerShell e `npm.cmd` / `npx.cmd`:**
   - Se a ExecutionPolicy do Windows bloquear `npm.ps1`, use `npm.cmd` e `npx.cmd`.
   - No Windows PowerShell 5.1, não use `&&` nem `||`; encadeie comandos com `;` checando `$LASTEXITCODE` (`if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }`).
3. **Sem `diario:preflight`:**
   - `npm run diario:preflight` é exclusivo do caminho canônico do Mac e falhará no Windows. Substitua-o pelas checagens manuais do Passo 1 (branch `main`, árvore limpa, `HEAD == refs/remotes/origin/main`, arquivo do dia inexistente).
4. **Identidade Git sem alterar configuração global:**
   - Se `git config user.name` ou `git config user.email` estiverem vazios no Windows, passe a identidade apenas no comando de commit com `-c`:
     `git -c user.name="yuryfigueiredo" -c user.email="yuryfigueiredo@hotmail.com" commit -m "..."`
5. **Independência de máquina (`tests/pc-independence.test.ts`):**
   - Nunca registre caminhos absolutos locais, nomes de unidade do Windows, caminhos UNC, variáveis `%USERPROFILE%` ou IPs locais em arquivos rastreados do repositório.

---

## Contrato editorial e técnico (`diario-2026-12-14-preflight-v6`)

- **Versão de schema e proveniência:**
  - `schemaVersion: 2`
  - `provenance`:
    - `generator`: `"qoder-diario"`
    - `promptVersion`: `"diario-2026-12-14-preflight-v6"`
    - `disclaimerKey`: `"educacional-nao-e-recomendacao"`
- **Prosa editorial rigorosamente limpa:**
  - Zero algarismos (`0`–`9`), zero HTML (`<...>`, entidades) e zero caracteres de controle em `title`, `summary`, `items[*]` (`headline`, `summary`, `whyItMatters`) e `briefing` (`whatHappened`, `whyItMatters`, `whatToWatch[*]`).
  - Números editoriais vêm exclusivamente do snapshot BCB da edição e ficam no painel factual; título, data e link de evento são metadados factuais separados.
  - Nunca exponha mecânica interna da curadoria em `title`, `summary` ou qualquer prosa pública (não cite `reasonCodes`, nomes de regras, `selection.json`, `diagnostics.json`, `briefing.json` nem frases como *"a curadoria determinística não selecionou fonte"*). A única exceção é o `briefing` determinístico copiado byte a byte do cache em dias materiais sem notícias.
- **Regras por tipo de decisão (`decision.status`):**
  1. **Material com notícias (`decision.newsClusterIds.length > 0`):**
     - Leia exclusivamente `.cache/diario/<date>/selection.json` para notícias; no máximo `3` itens, usando somente `clusterId`, `topic` e `sourceIds` daquele cluster, preservando todos os metadados factuais de `sources`.
     - Redija `briefing` original: `whatHappened` (`240` a `1600` caracteres), `whyItMatters` (`200` a `1200` caracteres) e `whatToWatch` (`2` a `4` itens, cada um com `60` a `320` caracteres), sem causalidade sem lastro nem previsões.
  2. **Material sem notícias (`decision.status === "material"` e `newsClusterIds.length === 0`):**
     - Copie `.cache/diario/<date>/briefing.json` para `draft.json` byte a byte, sem reescrever, resumir ou ajustar.
     - Redija `title` e `summary` específicos para o leitor sem contradizer decisão, snapshot, evento ou lição. `items: []`, `sources: []`.
  3. **Edição morna (`decision.status === "morno"`):**
     - Redija `title` e `summary` quiet específicos a partir da decisão e dos fatos aprovados.
     - `items: []`, `sources: []`; **omita** `briefing`, `event` e `lesson`. Edição morna não gera URL datada.
- **Evento e lição:**
  - Inclua `event` (cópia exata de `src/data/diario/curadoria/calendario.json`) **somente** quando `decision.eventId` existir.
  - Inclua `lesson` (cópia exata de `src/data/diario/curadoria/licoes.json`) **somente** quando `decision.lessonId` existir.
- **Proibições absolutas:**
  - Nunca altere `decision.status`, nunca rebaixe rascunho material inválido para contornar o validador e nunca edite o cofre em `src/data/diario/curadoria/`.
  - Nunca copie corpo de matéria, não acesse paywall e não persista `excerpt` no rascunho ou na edição.
  - Nunca parafraseie, resuma ou traduza fonte sob **CC BY-ND** (The Conversation Brasil); se ela for a única base de uma notícia sem superfície de citação literal aprovada ou se uma fonte não tiver lastro suficiente, remova apenas essa fonte do `.cache/diario/<date>/inputs.json` e recalcule com `npm.cmd run diario:curate`.
  - Nunca invente fatos, números, fontes ou eventos; nunca publique recomendação de compra, venda ou aplicação; nunca inclua cripto.
  - Nunca use `git add -A`.

---

## Passo a passo da publicação manual

### 1. Sincronizar e checar pré-condições locais

```powershell
git config --local core.autocrlf false
git status --short
git branch --show-current
git pull --ff-only origin main
git rev-parse HEAD
git rev-parse refs/remotes/origin/main
```

Confirme antes de avançar:
- `core.autocrlf` local está `false` e a árvore de trabalho está limpa (ou sem alterações conflitantes no cofre e nas rotas do Diário).
- Branch atual é `main` e `HEAD` é igual a `refs/remotes/origin/main`.
- Confira a data corrente em Brasília (`America/Sao_Paulo`) e confirme que `src/data/diario/edicoes/<date>.json` **ainda não existe**.
- Se `package-lock.json` tiver mudado no `git pull`, execute `npm.cmd ci`.

### 2. Coletar e curar

```powershell
npm.cmd run diario:collect; if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
npm.cmd run diario:curate
```

Inspecione em `.cache/diario/<date>/`:
- `inputs.json` — `retrievedAt` exato e evidências coletadas.
- `selection.json` — `decision`, clusters, fontes selecionadas, `eventId`, `lessonId`.
- `briefing.json` — presente apenas em edição material sem notícias.
- `diagnostics.json` — auditoria interna somente (nunca copie para `draft.json` nem para a edição pública).

Calcule `snapshot` e `policy` exatamente como o validador espera (via `buildBcbSnapshot` e `publicPolicy` ou conferindo em `src/lib/diario/curate.ts` + cofre) para evitar qualquer divergência.

### 3. Redigir e validar o rascunho (dry-run)

Grave `.cache/diario/<date>/draft.json` e rode a validação sem publicar:

```powershell
npm.cmd run diario:validate
```

Só siga para o Passo 4 quando o dry-run sair com código `0`.

### 4. Publicar localmente e passar todos os portões (ordem obrigatória)

```powershell
npm.cmd run diario:validate -- --publish; if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
npm.cmd test; if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
npm.cmd run build; if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
npm.cmd run diario:verify-build -- --online; if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
git diff --check
```

- É proibido substituir `npm.cmd test` por execução filtrada ou invocação parcial do Vitest.
- Se qualquer portão falhar, interrompa antes de commitar ou enviar.

### 5. Commitar apenas a edição e publicar na `main`

```powershell
git add src/data/diario/edicoes/<date>.json; if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
git diff --cached --check; if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
git -c user.name="yuryfigueiredo" -c user.email="yuryfigueiredo@hotmail.com" commit -m "docs(diario): publica edição <date>"; if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
git push origin main
```

### 6. Confirmar a publicação no ar (Vercel)

- **Se a edição for `material`:** aguarde o rebuild da Vercel com retentativas e confirme HTTP `200` + presença do `title` no HTML e no endpoint JSON:

```powershell
curl.exe --fail --silent --show-error --retry 40 --retry-delay 15 --retry-all-errors "https://www.abcinvestimentos.com.br/diario-do-investidor/<date>/" --output .cache/diario/<date>/live.html
```

- **Se a edição for `morno`:** edições mornas não ganham URL datada; confirme no endpoint JSON:

```powershell
curl.exe --fail --silent --show-error --retry 40 --retry-delay 15 --retry-all-errors "https://www.abcinvestimentos.com.br/api/diario/edicao.json"
```

Exija `"id":"diario-<date>"` e `"status":"morno"` na resposta.

---

## Critérios de parada obrigatória

Interrompa a rodada e reporte ao operador (sem publicar nem forçar) se:
1. A edição `src/data/diario/edicoes/<date>.json` já existir para a data BRT corrente.
2. O `git pull --ff-only origin main` falhar ou `HEAD` divergir de `refs/remotes/origin/main` após o pull.
3. `verifyGovernance()` falhar por divergência de hash/versão no cofre.
4. `diario:collect`, `diario:curate` ou `diario:validate` falhar, ou se um rascunho material continuar inválido após ajuste (nunca rebaixe `decision.status`).
5. `npm.cmd test`, `npm.cmd run build`, `npm.cmd run diario:verify-build -- --online` ou `git diff --check` falhar.
6. `git push origin main` falhar ou a verificação HTTP no ar falhar depois do push (neste caso, não crie outro commit nem repita o push).

---

## Prompt rápido para iniciar a rodada noturna

Quando quiser publicar a edição do dia neste PC após a meia-noite (BRT), basta enviar no chat:

> `Siga docs/diario/manual-publish.md e publique o Diário do Investidor de hoje.`
