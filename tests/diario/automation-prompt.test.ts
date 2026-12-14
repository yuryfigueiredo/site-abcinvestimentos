import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

function promptSource(): string {
  const path = join(process.cwd(), 'docs/diario/automation-prompt.md');
  return existsSync(path) ? readFileSync(path, 'utf8') : '';
}

const prompt = promptSource();
const normalized = prompt.replace(/\s+/gu, ' ');

function expectInOrder(...fragments: string[]): void {
  let previous = -1;
  for (const fragment of fragments) {
    const index = normalized.indexOf(fragment);
    expect(index, `Missing or out-of-order prompt fragment: ${fragment}`).toBeGreaterThan(previous);
    previous = index;
  }
}

describe('Prompt da automação do Diário', () => {
  it('fixa a versão exata e a operação no Mac às 02:00 BRT', () => {
    const expectedVersion = 'diario-2026-12-14-preflight-v6';
    const versionTokens = prompt.match(/diario-\d{4}-\d{2}-\d{2}-preflight-v\d+/gu) ?? [];
    expect(new Set(versionTokens)).toEqual(new Set([expectedVersion]));
    expect(normalized).toContain(`Versão obrigatória: \`${expectedVersion}\``);
    expect(normalized).toContain(`\`provenance.promptVersion\` como \`${expectedVersion}\``);
    expect(normalized).toContain('02:00 BRT');
    expect(normalized).toContain('America/Sao_Paulo');
    expect(normalized).toContain('Mac');
  });

  it('prova o checkout canônico, adquire o lock e só então cria o clone limpo', () => {
    expectInOrder(
      'test "$(pwd -P)" = "/home/yury/Documentos/Projeto/abcinvestimentos"',
      'automation.lock',
      'git clone',
      'npm run diario:preflight -- --root',
      'npm run diario:collect',
    );
    expect(normalized).toMatch(/preflight.*(?:falha|divergência)/iu);
    expect(normalized).toMatch(/não procure outra pasta/iu);
    expect(normalized).toMatch(/não tente corrigir (?:a )?(?:pasta|branch|remote)/iu);
    expect(normalized.match(/npm run diario:preflight/gu)).toHaveLength(1);
    expect(normalized).toContain('.cache/diario/runs/<date>-<token>');
    expect(normalized).toMatch(/clone limpo/iu);
    expect(normalized).toMatch(/não (?:use|rode) `git status --porcelain`.*checkout canônico/iu);
  });

  it('adquire o lock antes do clone e preserva o estado canônico sem tocá-lo', () => {
    expectInOrder('automation.lock', 'trap', 'git clone', 'npm run diario:collect');
    expect(normalized).toContain('mkdir');
    expect(normalized).toContain('token');
    expect(normalized).toMatch(/árvore canônica suja/iu);
    expect(normalized).toMatch(/não (?:interrompe|bloqueia).*clone/iu);
    expect(normalized).toMatch(/arquivos alheios/iu);
    expect(normalized).toMatch(/lock (?:existente|stale)/iu);
    expect(normalized).toMatch(/revisão do operador/iu);
    expect(normalized).toMatch(/nunca (?:remove|remova|apaga|apague) lock (?:alheio|stale) automaticamente/iu);
    expect(normalized).toMatch(/rmdir/u);
    expect(normalized).not.toMatch(/rm\s+-rf/iu);
    expect(normalized).toContain('git rev-parse HEAD');
    expect(normalized).toContain('git rev-parse refs/remotes/origin/main');
    expect(normalized).toMatch(/hashes.*diferentes.*interrompe/iu);
  });

  it('coleta no clone, mantém o lock até a publicação e verifica a página no ar', () => {
    expectInOrder(
      'git clone',
      'npm run diario:collect',
      'npm run diario:curate',
      'npm run diario:validate -- --publish',
      'npm test',
      'npm run build',
      'npm run diario:verify-build',
      'git diff --check',
      'git commit',
      'git push origin main',
      'curl',
    );
    expect(normalized.lastIndexOf('trap')).toBeGreaterThan(normalized.indexOf('curl'));
    expect(normalized).toMatch(/lock (?:permanece|mantido).*(?:validação|build).*(?:push)/iu);
    expect(normalized).toMatch(/cleanup .*finally-style/iu);
    expect(normalized).toContain('npm run diario:verify-build -- --online');
    expect(normalized).toContain('https://www.abcinvestimentos.com.br/diario-do-investidor/<date>/');
    expect(normalized).toMatch(/HTTP 200/iu);
    expect(normalized).toMatch(/retry/iu);
  });

  it('exige diagnostics.json como auditoria interna sem excerpts públicos', () => {
    expect(normalized).toContain('.cache/diario/<date>/diagnostics.json');
    expect(normalized).toMatch(/diagnostics\.json.*auditoria/iu);
    expect(normalized).toMatch(/diagnostics\.json.*sem excerpts/iu);
    expect(normalized).toMatch(/nunca.*diagnostics\.json.*(?:rascunho|edi[cç][aã]o p[uú]blica)/iu);
  });

  it('escreve título e resumo específicos e usa apenas selection.json nas notícias', () => {
    expect(normalized).toMatch(/t[íi]tulo e resumo espec[íi]ficos/iu);
    expect(normalized).toContain('.cache/diario/<date>/selection.json');
    expect(normalized).toMatch(/leitura exclusiva de `selection\.json`/u);
    expect(normalized).toMatch(/somente os IDs selecionados/u);
    expect(normalized).toMatch(/no m[áa]ximo tr[êe]s not[íi]cias/u);
    expect(normalized).toContain('no máximo quatro acompanhamentos');
    expect(normalized).toMatch(/t[íi]tulo e resumo quiet espec[íi]ficos/iu);
  });

  it('copia briefing.json validado em material sem notícias e nunca improvisa o fallback', () => {
    expect(normalized).toContain('.cache/diario/<date>/briefing.json');
    expect(normalized).toMatch(/material sem not[íi]cias/u);
    expect(normalized).toMatch(/cop(?:ia|ie) o briefing determin[íi]stico validado do cache/iu);
    expect(normalized).toMatch(/n[ãa]o (?:reescreva|improvise)/u);
    expect(normalized).toMatch(/briefing\.json.*(?:stale|obsoleto)|(?:stale|obsoleto).*briefing\.json/iu);
  });

  it('exige schema 2, briefing apenas em material e metadados factuais separados', () => {
    expect(normalized).toContain('schemaVersion: 2');
    expect(normalized).toMatch(/`briefing` (?:é )?obrigat[óo]rio em (?:edi[çc][ãa]o )?material/u);
    expect(normalized).toMatch(/`briefing` (?:é )?proibido em (?:edi[çc][ãa]o )?morna/u);
    expect(normalized).toContain('O que aconteceu');
    expect(normalized).toContain('Por que importa');
    expect(normalized).toContain('O que observar');
    expect(normalized).toMatch(/t[íi]tulo, data e link .*metadados factuais/iu);
    expect(normalized).toMatch(/painel factual/iu);
    expect(normalized).toMatch(/prosa.*sem algarismos.*sem HTML/iu);
  });

  it('descarta fonte sem lastro e só fica morno quando a camada determinística não acha razão material', () => {
    expect(normalized).toMatch(/descarte a fonte sem lastro/u);
    expect(normalized).toMatch(/recalcule a sele[çc][ãa]o determin[íi]stica/u);
    expect(normalized).toMatch(/queda para morno somente se a camada determin[íi]stica n[ãa]o encontrar raz[ãa]o material/u);
    expect(normalized).toMatch(/nunca decide materialidade/u);
  });

  it('forbids schema drift, status rewriting and vault edits', () => {
    expect(normalized).toMatch(/nunca use `git add -A`/iu);
    expect(normalized).toMatch(/nunca edite o cofre/iu);
    expect(normalized).toContain('src/data/diario/curadoria/');
    expect(normalized).toMatch(/nunca altere `decision\.status`/iu);
    expect(normalized).toMatch(/nunca rebaixe material inv[áa]lido/iu);
    expect(normalized).toMatch(/sobrescrita do mesmo dia/iu);
    expect(normalized).toMatch(/rascunho material inv[áa]lido.*interrompe/iu);
  });

  it('proíbe corpo, paywall, paráfrase CC BY-ND, números inventados, recomendação e cripto', () => {
    expect(normalized).toMatch(/n[ãa]o cop(?:ie|ar) corpo de mat[ée]ria/iu);
    expect(normalized).toMatch(/n[ãa]o acesse paywall/iu);
    expect(normalized).toContain('The Conversation Brasil');
    expect(normalized).toContain('CC BY-ND');
    expect(normalized).toMatch(/cita[çc][ãa]o literal/iu);
    expect(normalized).toMatch(/nunca (?:use|parafraseie).*excerpt.*par[áa]frase/iu);
    expect(normalized).toMatch(/n[ãa]o invente n[úu]meros/iu);
    expect(normalized).toMatch(/n[ãa]o publique recomenda[çc][ãa]o/iu);
    expect(normalized).toMatch(/n[ãa]o inclua cripto/iu);
    expect(normalized).toMatch(/n[úu]meros editoriais.*snapshot/iu);
  });

  it('commita caminhos explícitos e publica automaticamente somente após todos os portões', () => {
    expect(normalized).toMatch(/git add src\/data\/diario\/edicoes\/<date>\.json/u);
    expect(normalized).toContain('git diff --cached --check');
    expect(normalized).toMatch(/git commit/u);
    expect(normalized).toMatch(/git push origin main/u);
    expect(normalized).toMatch(/publicação automática.*todos os portões/iu);
    expect(normalized).not.toMatch(/push.*aprova[çc][ãa]o expl[íi]cita/iu);
    expectInOrder(
      'npm run diario:validate -- --publish',
      'npm test',
      'npm run build',
      'npm run diario:verify-build',
      'git diff --check',
      'git add src/data/diario/edicoes/<date>.json',
      'git diff --cached --check',
      'git commit',
      'git push origin main',
    );
  });

  it('cria o clone pela URL real do remoto e confere a identidade Git do clone', () => {
    expect(normalized).toContain('git clone --branch main --single-branch "$(git remote get-url origin)"');
    expect(normalized).toMatch(/nunca use o nome do remoto como URL/iu);
    expect(normalized).toContain('git config user.name');
    expect(normalized).toContain('git config user.email');
    expect(normalized).toContain('Identidade ausente ou divergente interrompe o run');
  });

  it('exige npm test literal, sem invocação alternativa', () => {
    expect(normalized).toContain('É proibido substituir `npm test`');
    expect(normalized).toMatch(/npx vitest/iu);
    expect(normalized).toMatch(/se `npm test` falhar, o run para/iu);
  });

  it('amplia a retentativa da verificação no ar para cobrir o rebuild da Vercel', () => {
    expect(normalized).toContain('--retry 40 --retry-delay 15');
    expect(normalized).toMatch(/rebuild/iu);
  });

  it('proíbe processo em segundo plano e define o ciclo de vida do lock', () => {
    expect(normalized).toMatch(/é proibido manter processo em segundo plano/iu);
    expect(normalized).toMatch(/keeper/iu);
    expect(normalized).toMatch(/lock.*artefato de estado em disco/iu);
    expect(normalized).toMatch(/segunda execução em paralelo/iu);
  });

  it('exige título e resumo editoriais sem mecânica interna da curadoria', () => {
    expect(normalized).toMatch(/título e resumo são redação editorial/iu);
    expect(normalized).toMatch(/mecânica interna da curadoria/iu);
    expect(normalized).toMatch(/nunca exponha.*(?:motivo|código|regra)/iu);
    expect(normalized).toContain('nem motivo determinístico, código de motivo, nome de regra');
    expect(normalized).toMatch(/briefing determinístico copiado do cache é a única exceção/iu);
  });

  it('descreve a cobertura governada atual sem autorizar ampliação', () => {
    expect(normalized).toMatch(/orçamento público e política fiscal/iu);
    expect(normalized).toContain('InfoMoney, Money Times e Seu Dinheiro');
    expect(normalized).toMatch(/não amplie fontes ou limites por conta própria/iu);
    expect(normalized).toMatch(/filtro determinístico já descarta candidato com linguagem de recomendação/iu);
  });
});
