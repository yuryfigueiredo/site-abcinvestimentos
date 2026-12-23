import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { currentDateBrt } from '../../src/lib/diario/time';

const HIVE_ENDPOINT = 'https://api-cdn.deploy.com/api/v1/chat/completions';
const HIVE_MODEL = 'deepseek-ai/deepseek-v4.1-flash-1214';

interface SelectionSource {
  id: string;
  sourceId: string;
  kind: string;
  publisher: string;
  title: string;
  canonicalUrl: string;
  publishedAt: string;
  retrievedAt: string;
  topic?: string;
  excerpt?: string;
}

interface SelectionFile {
  date: string;
  generatedAt: string;
  snapshot: unknown;
  decision: {
    status: 'material' | 'morno';
    reasonCodes: string[];
    newsClusterIds?: string[];
    eventId?: string;
    lessonId?: string;
  };
  selectedSources: SelectionSource[];
  event?: unknown;
  lesson?: unknown;
}

function stripJsonFences(raw: string): string {
  const trimmed = raw.trim();
  if (trimmed.startsWith('```')) {
    return trimmed.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '').trim();
  }
  return trimmed;
}

async function callHiveAi(systemPrompt: string, userPrompt: string, apiKey: string): Promise<string> {
  const response = await fetch(HIVE_ENDPOINT, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: HIVE_MODEL,
      temperature: 0.2,
      reasoning_effort: 'low',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
    }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Hive AI API error (${response.status}): ${errorText}`);
  }

  const data = (await response.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
  };
  const content = data.choices?.[0]?.message?.content;
  if (!content) {
    throw new Error('Hive AI API returned empty content.');
  }
  return content;
}

async function main() {
  const date = process.argv[2] ?? currentDateBrt();
  const apiKey = process.env.HIVE_AI_API_KEY;
  if (!apiKey) {
    throw new Error('HIVE_AI_API_KEY environment variable is required.');
  }

  const cacheDir = join(process.cwd(), '.cache/diario', date);
  const selectionPath = join(cacheDir, 'selection.json');
  const briefingPath = join(cacheDir, 'briefing.json');
  const draftPath = join(cacheDir, 'draft.json');

  const selection = JSON.parse(readFileSync(selectionPath, 'utf8')) as SelectionFile;
  const briefing = existsSync(briefingPath)
    ? (JSON.parse(readFileSync(briefingPath, 'utf8')) as unknown)
    : undefined;

  const systemPrompt = [
    'Você é o editor do Diário do Investidor (educacional, sem recomendação de compra, venda ou aplicação).',
    'Regras obrigatórias:',
    '- Responda APENAS com um JSON válido, sem markdown ou texto extra.',
    '- A prosa editorial (title, summary, headline, whyItMatters) NÃO pode conter algarismos (0-9) nem HTML.',
    '- Escreva números por extenso quando necessário (ex.: "doze meses", "dois comunicados").',
    '- Nunca exponha nomes internos de arquivos ou regras (selection.json, diagnostics.json, briefing.json).',
    '- Termine o summary com: "Leitura educacional, sem recomendação de compra, venda ou aplicação."',
  ].join('\n');

  const userPrompt = JSON.stringify({
    date,
    decisionStatus: selection.decision.status,
    selectedSources: selection.selectedSources.slice(0, 3).map((s) => ({
      id: s.id,
      publisher: s.publisher,
      title: s.title,
      topic: s.topic ?? 'mercados',
      excerpt: s.excerpt ?? '',
    })),
    expectedOutputSchema:
      selection.decision.status === 'material'
        ? {
            title: 'string (sem algarismos)',
            summary: 'string (sem algarismos, terminando com a frase educacional)',
            items: [
              {
                id: 'slug-unico',
                topic: 'string (use o topic da fonte)',
                headline: 'string (sem algarismos)',
                summary: 'string (sem algarismos)',
                whyItMatters: 'string (sem algarismos)',
                sourceIds: ['id-da-fonte'],
              },
            ],
          }
        : {
            title: 'string (sem algarismos)',
            summary: 'string (sem algarismos, terminando com a frase educacional)',
          },
  });

  const rawContent = await callHiveAi(systemPrompt, userPrompt, apiKey);
  const editorial = JSON.parse(stripJsonFences(rawContent)) as {
    title: string;
    summary: string;
    items?: unknown[];
  };

  const draft: Record<string, unknown> = {
    schemaVersion: 2,
    id: `diario-${date}`,
    date,
    generatedAt: new Date().toISOString(),
    title: editorial.title,
    summary: editorial.summary,
    snapshot: selection.snapshot,
    decision: selection.decision,
    items: selection.decision.status === 'material' ? (editorial.items ?? []) : [],
    sources: selection.selectedSources.map(({ excerpt: _excerpt, topic: _topic, ...rest }) => rest),
    provenance: {
      generator: 'hive-diario-fallback',
      promptVersion: 'diario-2026-12-14-preflight-v6',
      disclaimerKey: 'educacional-nao-e-recomendacao',
    },
  };

  if (selection.decision.status === 'material' && briefing) {
    draft.briefing = briefing;
  }
  if (selection.event) {
    draft.event = selection.event;
  }
  if (selection.lesson) {
    draft.lesson = selection.lesson;
  }

  writeFileSync(draftPath, `${JSON.stringify(draft, null, 2)}\n`, 'utf8');
  console.log(`Draft gerado via Hive AI (${HIVE_MODEL}): ${draftPath}`);
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : 'Falha ao gerar draft via Hive AI.');
  process.exitCode = 1;
});
