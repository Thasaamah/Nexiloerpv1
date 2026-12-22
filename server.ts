import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProduction = process.env.NODE_ENV === 'production';

function getAiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

function formatUpstreamError(err: unknown): { status: number; message: string } {
  const raw = err instanceof Error ? err.message : String(err);
  if (raw.includes('API_KEY_INVALID') || raw.includes('403') || raw.includes('PERMISSION_DENIED')) {
    return {
      status: 403,
      message: 'Please check your Gemini API key in Settings > Secrets and try again.',
    };
  }
  if (raw.includes('429') || raw.includes('RESOURCE_EXHAUSTED')) {
    return {
      status: 429,
      message: 'Rate limit or quota reached. Please wait briefly or check your key in Settings > Secrets.',
    };
  }
  return {
    status: 500,
    message: raw || 'Unable to reach AI service right now.',
  };
}

interface ChatTurn {
  role: 'user' | 'assistant';
  text: string;
}

const INSIGHTS_SCHEMA = {
  type: 'array',
  items: {
    type: 'object',
    properties: {
      title: { type: 'string', description: 'Short 3-6 word insight headline.' },
      category: {
        type: 'string',
        enum: ['Cashflow', 'Sales', 'Inventory', 'Risk', 'Profitability'],
      },
      severity: {
        type: 'string',
        enum: ['positive', 'warning', 'critical', 'info'],
      },
      summary: {
        type: 'string',
        description: 'Crisp single-sentence insight referencing concrete figures from the data.',
      },
      action: {
        type: 'string',
        description: 'Short actionable next step for leadership (under 10 words).',
      },
    },
    required: ['title', 'category', 'severity', 'summary', 'action'],
  },
} as const;

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  // Azure Entra ID SSO configuration status endpoint
  app.get('/api/auth/entra/status', (_req: Request, res: Response) => {
    const tenantId = process.env.AZURE_TENANT_ID?.trim();
    const clientId = process.env.AZURE_CLIENT_ID?.trim();
    const configured = Boolean(tenantId && clientId);
    res.json({
      configured,
      tenantHint: configured && tenantId ? `${tenantId.slice(0, 8)}...` : null,
      authority: configured ? `https://login.microsoftonline.com/${tenantId}` : null,
    });
  });

  // Generate structured executive ERP insights from live dashboard snapshot
  app.post('/api/ai/insights', async (req: Request, res: Response) => {
    const ai = getAiClient();
    if (!ai) {
      res.status(503).json({
        error: 'AI service key is not configured yet. Please add GEMINI_API_KEY in Settings > Secrets.',
      });
      return;
    }

    try {
      const snapshot = req.body?.context ?? {};
      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        store: false,
        system_instruction:
          'You are an executive ERP financial and operations analyst for Nexilo ERP. ' +
          'Analyze the supplied live metrics JSON and produce exactly 4 concise, high-impact executive insights. ' +
          'Ground every figure strictly in the provided data. No filler text.',
        input: `Analyze this live ERP dashboard snapshot and return 4 insights:\n${JSON.stringify(snapshot)}`,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: INSIGHTS_SCHEMA,
        },
      });

      const rawText = interaction.output_text?.trim() || '[]';
      let insights: unknown[] = [];
      try {
        const parsed = JSON.parse(rawText);
        insights = Array.isArray(parsed) ? parsed.slice(0, 4) : [];
      } catch {
        res.status(502).json({ error: 'Received an unexpected format from the AI service.' });
        return;
      }

      res.json({
        insights,
        generatedAt: new Date().toISOString(),
      });
    } catch (err) {
      const mapped = formatUpstreamError(err);
      res.status(mapped.status).json({ error: mapped.message });
    }
  });

  // Multi-turn executive ERP analyst chat
  app.post('/api/ai/chat', async (req: Request, res: Response) => {
    const ai = getAiClient();
    if (!ai) {
      res.status(503).json({
        error: 'AI service key is not configured yet. Please add GEMINI_API_KEY in Settings > Secrets.',
      });
      return;
    }

    const message = typeof req.body?.message === 'string' ? req.body.message.trim() : '';
    if (!message) {
      res.status(400).json({ error: 'Please enter a question.' });
      return;
    }

    const history: ChatTurn[] = Array.isArray(req.body?.history)
      ? req.body.history
          .filter(
            (m: unknown): m is ChatTurn =>
              typeof m === 'object' &&
              m !== null &&
              ((m as ChatTurn).role === 'user' || (m as ChatTurn).role === 'assistant') &&
              typeof (m as ChatTurn).text === 'string'
          )
          .slice(-10)
      : [];

    const context = req.body?.context ?? {};

    try {
      const transcript = history.length
        ? `\n\nRecent conversation:\n${history
            .map((t) => `${t.role === 'user' ? 'User' : 'Analyst'}: ${t.text}`)
            .join('\n')}`
        : '';

      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        store: false,
        system_instruction:
          'You are Nexilo AI, a sharp, concise executive ERP analyst embedded inside the Nexilo ERP dashboard. ' +
          'Answer questions using the live ERP snapshot provided below. Keep replies clear, scannable, and under 150 words ' +
          'with exact numbers and practical recommendations. Use plain bullet lines when comparing items. ' +
          'Never invent figures absent from the snapshot.',
        input: `Live ERP Snapshot:\n${JSON.stringify(context)}${transcript}\n\nUser Question: ${message}`,
      });

      const reply = interaction.output_text?.trim();
      if (!reply) {
        res.status(502).json({ error: 'No response text was returned by the AI service.' });
        return;
      }

      res.json({ reply });
    } catch (err) {
      const mapped = formatUpstreamError(err);
      res.status(mapped.status).json({ error: mapped.message });
    }
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      const indexHtml = path.join(distDir, 'index.html');
      if (fs.existsSync(indexHtml)) {
        res.sendFile(indexHtml);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Nexilo ERP server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
