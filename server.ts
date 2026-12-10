import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';
import { PROJECTS } from './src/data/projectData.ts';
import { cosineSimilarity } from './src/film/filmMath.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error(
      'GEMINI_API_KEY is not configured. Add an API key in Settings > Secrets to enable AI search and deep research.',
    );
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

// Cache archive project embeddings in memory so repeated semantic searches stay fast
let cachedProjectEmbeddings: Array<{ id: string; vector: number[] }> | null = null;

function buildProjectDocumentText(project: (typeof PROJECTS)[number]): string {
  return [
    `${project.title} (${project.code})`,
    `Location: ${project.location}, Year: ${project.year}`,
    `Photographer: ${project.photographer}`,
    `Credits: ${project.credits}`,
    `Exposure: ${project.exposure.iso} ${project.exposure.aperture} ${project.exposure.shutter}`,
    `Description: ${project.description}`,
    `Themes: ${project.tags.join(', ')}`,
  ].join('\n');
}

function formatGeminiError(err: unknown): { status: number; message: string } {
  const raw = err instanceof Error ? err.message : String(err);
  if (raw.includes('GEMINI_API_KEY is not configured')) {
    return { status: 503, message: raw };
  }
  if (raw.includes('403') || raw.includes('PERMISSION_DENIED') || raw.includes('API_KEY_INVALID')) {
    return {
      status: 403,
      message:
        'API key permission denied or invalid. Please check or select a valid API key in Settings > Secrets.',
    };
  }
  if (raw.includes('429') || raw.includes('RESOURCE_EXHAUSTED')) {
    return {
      status: 429,
      message:
        'API quota exceeded or paid API key required. Please select a billing-enabled API key in Settings > Secrets.',
    };
  }
  return { status: 500, message: raw || 'Upstream Gemini API request failed.' };
}

interface ParsedStep {
  type: string;
  label: string;
  detail?: string;
}

interface ParsedCitation {
  title: string;
  url: string;
}

/**
 * Extracts live proof-of-work trace steps, combined report text across ALL model_output steps,
 * and deduplicated web citations from a Gemini Interactions API response.
 */
function parseInteractionResponse(interaction: Record<string, unknown>) {
  const stepsArray = Array.isArray(interaction.steps) ? interaction.steps : [];
  const parsedSteps: ParsedStep[] = [];
  const citationMap = new Map<string, ParsedCitation>();
  let fullOutput = '';

  for (const rawStep of stepsArray) {
    const step = rawStep as Record<string, unknown>;
    const stepType = String(step.type || '');

    if (stepType === 'thought') {
      const summaryArr = Array.isArray(step.summary) ? step.summary : [];
      const summaryText = summaryArr
        .map((c) => {
          const item = c as Record<string, unknown>;
          return typeof item.text === 'string' ? item.text : '';
        })
        .join('')
        .trim();
      if (summaryText) {
        parsedSteps.push({
          type: 'thought',
          label: 'REASONING',
          detail: summaryText,
        });
      }
    } else if (stepType === 'google_search_call') {
      const args = (step.arguments || {}) as Record<string, unknown>;
      const queries = Array.isArray(args.queries)
        ? args.queries.map(String).join(' · ')
        : typeof args.query === 'string'
          ? args.query
          : '';
      parsedSteps.push({
        type: 'google_search_call',
        label: 'WEB SEARCH',
        detail: queries || 'Querying sources',
      });
    } else if (stepType === 'google_search_result') {
      const results = Array.isArray(step.result) ? step.result : [];
      for (const r of results) {
        const item = r as Record<string, unknown>;
        const url = typeof item.url === 'string' ? item.url : typeof item.uri === 'string' ? item.uri : '';
        const title = typeof item.title === 'string' ? item.title : url;
        if (url && !citationMap.has(url)) {
          citationMap.set(url, { title, url });
        }
      }
      if (results.length > 0) {
        parsedSteps.push({
          type: 'google_search_result',
          label: 'SOURCES INDEXED',
          detail: `${results.length} references inspected`,
        });
      }
    } else if (stepType === 'url_context_call') {
      const args = (step.arguments || {}) as Record<string, unknown>;
      const urls = Array.isArray(args.urls) ? args.urls.map(String).join(', ') : '';
      parsedSteps.push({
        type: 'url_context_call',
        label: 'READING SOURCE',
        detail: urls || 'Inspecting document',
      });
    } else if (stepType === 'code_execution_call') {
      parsedSteps.push({
        type: 'code_execution_call',
        label: 'ANALYSIS',
        detail: 'Running structured synthesis',
      });
    } else if (stepType === 'model_output') {
      const contentArr = Array.isArray(step.content) ? step.content : [];
      for (const c of contentArr) {
        const item = c as Record<string, unknown>;
        if (item.type === 'text' && typeof item.text === 'string') {
          fullOutput += item.text;
        }
      }
    }
  }

  return {
    id: String(interaction.id || ''),
    status: String(interaction.status || 'unknown'),
    steps: parsedSteps,
    reportText: fullOutput,
    citations: Array.from(citationMap.values()),
    error: interaction.error ? String(interaction.error) : undefined,
  };
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '12mb' }));

  // 1. Smart Search & Match Endpoint using gemini-embedding-2
  app.post('/api/search', async (req, res) => {
    try {
      const { query, media } = (req.body || {}) as {
        query?: string;
        media?: { mimeType: string; data: string };
      };

      const trimmedQuery = typeof query === 'string' ? query.trim() : '';
      if (!trimmedQuery && !media?.data) {
        res.status(400).json({ error: 'Provide a search query or reference media file.' });
        return;
      }

      const ai = getGeminiClient();

      // Embed the 13 archive project documents once and cache in memory
      if (!cachedProjectEmbeddings) {
        const docs = PROJECTS.map(buildProjectDocumentText);
        const docEmbedRes = await ai.models.embedContent({
          model: 'gemini-embedding-2',
          contents: docs,
        });
        const vectors = docEmbedRes.embeddings || [];
        if (vectors.length !== PROJECTS.length) {
          throw new Error('Unexpected embedding vector count returned for archive index.');
        }
        cachedProjectEmbeddings = PROJECTS.map((proj, idx) => ({
          id: proj.id,
          vector: vectors[idx]?.values || [],
        }));
      }

      // Build multimodal or text query parts for gemini-embedding-2
      const queryContents: Array<
        string | { inlineData: { data: string; mimeType: string } }
      > = [];
      if (trimmedQuery) {
        queryContents.push(trimmedQuery);
      }
      if (media?.data && media?.mimeType) {
        queryContents.push({
          inlineData: {
            data: media.data,
            mimeType: media.mimeType,
          },
        });
      }

      const queryEmbedRes = await ai.models.embedContent({
        model: 'gemini-embedding-2',
        contents: queryContents.length === 1 ? queryContents[0] : queryContents,
      });

      const queryVectors = (queryEmbedRes.embeddings || [])
        .map((e) => e.values || [])
        .filter((v) => v.length > 0);

      if (queryVectors.length === 0) {
        throw new Error('Failed to compute query embedding vector.');
      }

      // Average multiple modality vectors if both text & media were supplied
      const dim = queryVectors[0].length;
      const mergedQueryVec = new Array<number>(dim).fill(0);
      for (const vec of queryVectors) {
        for (let i = 0; i < dim; i++) {
          mergedQueryVec[i] += vec[i] / queryVectors.length;
        }
      }

      const ranked = cachedProjectEmbeddings
        .map((entry) => ({
          id: entry.id,
          score: cosineSimilarity(mergedQueryVec, entry.vector),
        }))
        .sort((a, b) => b.score - a.score);

      res.json({ results: ranked });
    } catch (err) {
      const formatted = formatGeminiError(err);
      res.status(formatted.status).json({ error: formatted.message });
    }
  });

  // 2. Deep Research Agent Endpoints using deep-research-preview-04-2026 via Interactions API
  app.post('/api/research', async (req, res) => {
    try {
      const { prompt, collaborativePlanning, previousInteractionId } = (req.body || {}) as {
        prompt?: string;
        collaborativePlanning?: boolean;
        previousInteractionId?: string;
      };

      const trimmedPrompt = typeof prompt === 'string' ? prompt.trim() : '';
      if (!trimmedPrompt) {
        res.status(400).json({ error: 'Provide a research topic prompt.' });
        return;
      }

      const ai = getGeminiClient();

      const createPayload: Record<string, unknown> = {
        agent: 'deep-research-preview-04-2026',
        input: trimmedPrompt,
        background: true,
        agent_config: {
          type: 'deep-research',
          thinking_summaries: 'auto',
          ...(collaborativePlanning !== undefined
            ? { collaborative_planning: Boolean(collaborativePlanning) }
            : {}),
        },
      };

      if (previousInteractionId) {
        createPayload.previous_interaction_id = previousInteractionId;
      }

      const interaction = (await ai.interactions.create(
        createPayload as Parameters<typeof ai.interactions.create>[0],
      )) as { id?: string; status?: string };

      res.json({
        interactionId: interaction.id,
        status: interaction.status,
      });
    } catch (err) {
      const formatted = formatGeminiError(err);
      res.status(formatted.status).json({ error: formatted.message });
    }
  });

  app.get('/api/research/:id', async (req, res) => {
    try {
      const interactionId = req.params.id;
      if (!interactionId) {
        res.status(400).json({ error: 'Interaction ID is required.' });
        return;
      }

      const ai = getGeminiClient();
      const result = await ai.interactions.get(interactionId);
      const parsed = parseInteractionResponse(result as unknown as Record<string, unknown>);
      res.json(parsed);
    } catch (err) {
      const formatted = formatGeminiError(err);
      res.status(formatted.status).json({ error: formatted.message });
    }
  });

  // Explicit static PDF delivery route (prevents SPA HTML fallback and guarantees valid PDF headers)
  app.get('/documents/2251145_Paloma_Alexandra_Jones_Manuel_DB_D02.pdf', async (_req, res) => {
    const fs = await import('fs');
    const filename = '2251145_Paloma_Alexandra_Jones_Manuel_DB_D02.pdf';
    const candidates = [
      path.resolve(__dirname, 'dist', 'documents', filename),
      path.resolve(__dirname, 'public', 'documents', filename),
    ];
    const resolvedPath = candidates.find((p) => fs.existsSync(p));
    if (!resolvedPath) {
      res.status(404).json({ error: 'Academic PDF document not found.' });
      return;
    }
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Cache-Control', 'public, max-age=3600');
    res.sendFile(resolvedPath);
  });

  // Explicit static serving for companion HTML edition, animated GIFs, and compatibility frames
  app.get('/documents/2251145_Paloma_Alexandra_Jones_Manuel_DB_D02.html', async (_req, res) => {
    const fs = await import('fs');
    const filename = '2251145_Paloma_Alexandra_Jones_Manuel_DB_D02.html';
    const candidates = [
      path.resolve(__dirname, 'dist', 'documents', filename),
      path.resolve(__dirname, 'public', 'documents', filename),
    ];
    const resolvedPath = candidates.find((p) => fs.existsSync(p));
    if (!resolvedPath) {
      res.status(404).send('Companion HTML document not found.');
      return;
    }
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=3600');
    res.sendFile(resolvedPath);
  });

  app.use('/documents/gifs', express.static(path.resolve(__dirname, 'public', 'documents', 'gifs')));
  app.use('/documents/frames', express.static(path.resolve(__dirname, 'public', 'documents', 'frames')));

  // Vite dev middleware in development; static dist in production
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`HOLMCHROME server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
