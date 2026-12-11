import 'dotenv/config';
import express from 'express';
import type { Request, Response } from 'express';
import fs from 'fs/promises';
import http from 'node:http';
import path from 'path';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';

interface Signatory {
  id: string;
  name: string;
  role: string;
  github: string;
  signedAt: string;
}

interface GateResult {
  gate: string;
  status: 'PASS' | 'NEEDS_REVIEW';
  note: string;
}

interface CompiledSpecOutput {
  implementation: string;
  tests: string;
  securityAudit: string;
  summary: string;
  gatesChecked: GateResult[];
}

const PORT = Number(process.env.PORT) || 3000;
const DATA_DIR = path.resolve(process.cwd(), 'data');
const SIGNATORIES_PATH = path.join(DATA_DIR, 'signatories.json');

const SEED_SIGNATORIES: Signatory[] = [
  {
    id: 'sig-000',
    name: 'Aniket Kumar',
    role: 'Creator & Lead Author',
    github: 'aniketkumar',
    signedAt: '2026-11-15T10:00:00.000Z',
  },
  {
    id: 'sig-001',
    name: 'Elena Rostova',
    role: 'Principal Systems Architect',
    github: 'erostova',
    signedAt: '2026-11-18T14:22:00.000Z',
  },
  {
    id: 'sig-002',
    name: 'Marcus Vance',
    role: 'VP of Platform Engineering',
    github: 'mvance-dev',
    signedAt: '2026-11-19T09:15:00.000Z',
  },
  {
    id: 'sig-003',
    name: 'Kenji Takahashi',
    role: 'Staff Security Engineer',
    github: 'ktakahashi',
    signedAt: '2026-11-21T18:40:00.000Z',
  },
  {
    id: 'sig-004',
    name: 'Priya Nair',
    role: 'Founder & Lead Maintainer',
    github: 'priyanair',
    signedAt: '2026-11-24T11:05:00.000Z',
  },
  {
    id: 'sig-005',
    name: 'Henrik Lindqvist',
    role: 'Distributed Infrastructure Lead',
    github: 'hlindqvist',
    signedAt: '2026-11-28T16:52:00.000Z',
  },
  {
    id: 'sig-006',
    name: 'Camila Morales',
    role: 'Head of Developer Experience',
    github: 'cmorales-io',
    signedAt: '2026-12-02T08:30:00.000Z',
  },
  {
    id: 'sig-007',
    name: 'Devon Brooks',
    role: 'Verification Tooling Engineer',
    github: 'dbrooks-sys',
    signedAt: '2026-12-05T20:14:00.000Z',
  },
  {
    id: 'sig-008',
    name: 'Soraia Al-Mansoor',
    role: 'Staff Product Engineer',
    github: 'soraia-m',
    signedAt: '2026-12-08T13:47:00.000Z',
  },
];

let signatoryWriteLock: Promise<void> = Promise.resolve();
let memorySignatories: Signatory[] | null = null;

function normalizeGithubHandle(input: string): string {
  return input
    .trim()
    .replace(/^https?:\/\/(?:www\.)?github\.com\//i, '')
    .replace(/^github\.com\//i, '')
    .replace(/^@+/, '')
    .replace(/\/.*$/, '')
    .trim();
}

async function ensureSignatoriesStore(): Promise<Signatory[]> {
  if (memorySignatories && memorySignatories.length > 0) {
    return memorySignatories;
  }

  try {
    await fs.mkdir(DATA_DIR, { recursive: true });
    const raw = await fs.readFile(SIGNATORIES_PATH, 'utf-8');
    const parsed = JSON.parse(raw) as Signatory[];
    if (Array.isArray(parsed) && parsed.length > 0) {
      memorySignatories = parsed;
      return memorySignatories;
    }
  } catch {
    // Initialize with seed pioneers on first boot or read-only filesystem
  }

  memorySignatories = [...SEED_SIGNATORIES];
  try {
    await fs.mkdir(DATA_DIR, { recursive: true });
    await fs.writeFile(SIGNATORIES_PATH, JSON.stringify(memorySignatories, null, 2), 'utf-8');
  } catch (err) {
    console.warn('Signatories file initialization skipped (using in-memory store):', err);
  }
  return memorySignatories;
}

async function saveSignatories(signatories: Signatory[]): Promise<void> {
  memorySignatories = signatories;
  try {
    await fs.mkdir(DATA_DIR, { recursive: true });
    const tempPath = `${SIGNATORIES_PATH}.${Date.now()}.tmp`;
    await fs.writeFile(tempPath, JSON.stringify(signatories, null, 2), 'utf-8');
    await fs.rename(tempPath, SIGNATORIES_PATH);
  } catch (err) {
    console.warn('Signatories disk write failed (persisted in memory):', err);
  }
}

function enqueueSignatoryWrite<T>(task: () => Promise<T>): Promise<T> {
  const next = signatoryWriteLock.then(task, task);
  signatoryWriteLock = next.then(
    () => undefined,
    () => undefined,
  );
  return next;
}

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    throw new Error('MISSING_GEMINI_API_KEY');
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

function isTransientGeminiError(err: unknown): boolean {
  const message = err instanceof Error ? err.message : String(err);
  return (
    message.includes('503') ||
    message.includes('UNAVAILABLE') ||
    message.includes('500') ||
    message.includes('INTERNAL') ||
    message.includes('429') ||
    message.includes('TIMEOUT') ||
    message.includes('ECONNRESET') ||
    message.includes('ETIMEDOUT') ||
    message.includes('fetch failed')
  );
}

function extractReadableGeminiError(err: unknown): { status: number; message: string } {
  const raw = err instanceof Error ? err.message : String(err);

  if (raw.includes('API_KEY_INVALID') || raw.includes('PERMISSION_DENIED') || raw.includes('403')) {
    return {
      status: 403,
      message: 'Gemini API key was rejected. Please verify GEMINI_API_KEY in Settings > Secrets.',
    };
  }
  if (raw.includes('RESOURCE_EXHAUSTED') || raw.includes('429')) {
    return {
      status: 429,
      message: 'Gemini API rate limit or quota reached. Please wait a moment and try again.',
    };
  }
  if (raw.includes('503') || raw.includes('UNAVAILABLE')) {
    return {
      status: 503,
      message: 'Gemini is temporarily experiencing high demand. Please click Compile with Gemini again in a moment.',
    };
  }

  try {
    const jsonStart = raw.indexOf('{');
    if (jsonStart !== -1) {
      const parsed = JSON.parse(raw.slice(jsonStart)) as { error?: { message?: string } };
      if (parsed?.error?.message) {
        return { status: 502, message: parsed.error.message };
      }
    }
  } catch {
    // Fall back to raw message below
  }

  return { status: 502, message: raw || 'Compilation failed.' };
}

function parseCompiledOutput(rawText: string): CompiledSpecOutput {
  const cleaned = rawText
    .trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
  const parsed = JSON.parse(cleaned) as Partial<CompiledSpecOutput>;
  if (
    typeof parsed.implementation !== 'string' ||
    typeof parsed.tests !== 'string' ||
    typeof parsed.securityAudit !== 'string'
  ) {
    throw new Error('Compiler returned an incomplete structured payload.');
  }
  return {
    implementation: parsed.implementation,
    tests: parsed.tests,
    securityAudit: parsed.securityAudit,
    summary: typeof parsed.summary === 'string' ? parsed.summary : 'Compiled specification successfully.',
    gatesChecked: Array.isArray(parsed.gatesChecked) ? parsed.gatesChecked : [],
  };
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function startServer(): Promise<void> {
  const app = express();
  const httpServer = http.createServer(app);
  app.use(express.json({ limit: '256kb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true });
  });

  app.get('/api/signatories', async (_req: Request, res: Response) => {
    try {
      const signatories = await ensureSignatoriesStore();
      res.json({ signatories, total: signatories.length });
    } catch (err) {
      console.error('Failed to read signatories:', err);
      res.status(500).json({ error: 'Unable to load manifesto signatories.' });
    }
  });

  app.post('/api/signatories', async (req: Request, res: Response) => {
    try {
      const rawName = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
      const rawRole = typeof req.body?.role === 'string' ? req.body.role.trim() : '';
      const rawGithub =
        typeof req.body?.github === 'string' ? normalizeGithubHandle(req.body.github) : '';

      if (rawName.length < 2 || rawName.length > 80) {
        res.status(400).json({ error: 'Please enter a valid name (2 to 80 characters).' });
        return;
      }
      if (rawRole.length < 2 || rawRole.length > 80) {
        res.status(400).json({ error: 'Please enter your engineering role (2 to 80 characters).' });
        return;
      }
      if (!/^[a-zA-Z0-9_](?:[a-zA-Z0-9_-]{0,37}[a-zA-Z0-9_])?$/.test(rawGithub)) {
        res.status(400).json({
          error: 'Please enter a valid GitHub handle (e.g. octocat or @octocat).',
        });
        return;
      }

      const result = await enqueueSignatoryWrite(async () => {
        const existing = await ensureSignatoriesStore();
        const duplicate = existing.find(
          (entry) => entry.github.toLowerCase() === rawGithub.toLowerCase(),
        );
        if (duplicate) {
          return { duplicate };
        }

        const newSignatory: Signatory = {
          id: `sig-${Date.now().toString(36)}`,
          name: rawName,
          role: rawRole,
          github: rawGithub,
          signedAt: new Date().toISOString(),
        };

        const updated = [newSignatory, ...existing];
        await saveSignatories(updated);
        return { newSignatory, total: updated.length };
      });

      if ('duplicate' in result && result.duplicate) {
        res.status(409).json({
          error: `@${result.duplicate.github} has already signed the Intent-First Manifesto.`,
        });
        return;
      }

      res.status(201).json({
        signatory: result.newSignatory,
        total: result.total,
      });
    } catch (err) {
      console.error('Failed to record signatory:', err);
      res.status(500).json({ error: 'Unable to record signature right now. Please try again.' });
    }
  });

  app.post('/api/compile', async (req: Request, res: Response) => {
    const spec = typeof req.body?.spec === 'string' ? req.body.spec.trim() : '';
    if (!spec || spec.length < 20) {
      res.status(400).json({ error: 'Please provide a valid .intent.yaml specification (at least 20 characters).' });
      return;
    }
    if (spec.length > 20000) {
      res.status(400).json({ error: 'Specification exceeds the 20,000-character playground limit.' });
      return;
    }

    let ai: GoogleGenAI;
    try {
      ai = getGeminiClient();
    } catch {
      res.status(500).json({
        error: 'GEMINI_API_KEY is not configured on the server. Add it in Settings > Secrets to run the compiler.',
      });
      return;
    }

    const systemInstruction = [
      'You are the Intent-First Reference Compiler (intentc).',
      'Your task is to compile a declarative .intent.yaml specification into concise, crisp artifacts:',
      '1. implementation: Clean, idiomatic, production-ready TypeScript (~60-90 lines, no placeholder comments or TODOs) enforcing every invariant, idempotency lock, error boundary, and security guardrail in the spec.',
      '2. tests: Focused Vitest edge-case test suite (import { describe, it, expect, vi } from "vitest", ~50-75 lines) verifying malformed inputs, replay attacks, signature verification failures, concurrency/idempotency bounds, and every verification_gate.',
      '3. securityAudit: Concise adversarial security audit (~180-250 words in clean Markdown sections) covering attack vectors (timing side-channels, replay windows, payload tampering, over-refund/exhaustion, PII leakage), guardrail coverage, and operational notes.',
      '4. summary: A concise 1-2 sentence technical summary of the compiled module and verification coverage.',
      '5. gatesChecked: Each verification_gate from the spec mapped to PASS or NEEDS_REVIEW with a concrete 1-sentence justification.',
      'Keep all output crisp, accurate, and strictly aligned with the fields in the user specification.',
    ].join(' ');

    const attempts: Array<{ model: string; timeoutMs: number; useThinkingLow: boolean }> = [
      { model: 'gemini-4-hydrogen', timeoutMs: 16000, useThinkingLow: true },
      { model: 'gemini-3.5-flash-lite', timeoutMs: 25000, useThinkingLow: false },
      { model: 'gemini-3.5-flash-lite', timeoutMs: 25000, useThinkingLow: false },
    ];

    let lastError: unknown = null;

    for (let i = 0; i < attempts.length; i += 1) {
      const target = attempts[i];
      let timer: ReturnType<typeof setTimeout> | undefined;

      try {
        const generatePromise = ai.models.generateContent({
          model: target.model,
          contents: `Compile the following .intent.yaml specification:\n\n\`\`\`yaml\n${spec}\n\`\`\``,
          config: {
            systemInstruction,
            ...(target.useThinkingLow
              ? { thinkingConfig: { thinkingLevel: ThinkingLevel.LOW } }
              : {}),
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              required: ['implementation', 'tests', 'securityAudit', 'summary', 'gatesChecked'],
              properties: {
                implementation: {
                  type: Type.STRING,
                  description: 'Production-ready TypeScript implementation satisfying the .intent.yaml spec.',
                },
                tests: {
                  type: Type.STRING,
                  description: 'Comprehensive Vitest edge-case test suite covering all verification gates and failure modes.',
                },
                securityAudit: {
                  type: Type.STRING,
                  description: 'Adversarial security audit detailing threat vectors, invariant verification, and hardening recommendations.',
                },
                summary: {
                  type: Type.STRING,
                  description: 'Concise 1-2 sentence architectural summary of compiled output.',
                },
                gatesChecked: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    required: ['gate', 'status', 'note'],
                    properties: {
                      gate: { type: Type.STRING },
                      status: { type: Type.STRING },
                      note: { type: Type.STRING },
                    },
                  },
                },
              },
            },
          },
        });

        const timeoutPromise = new Promise<never>((_, reject) => {
          timer = setTimeout(() => {
            reject(new Error(`TIMEOUT: ${target.model} exceeded ${target.timeoutMs}ms`));
          }, target.timeoutMs);
        });

        const response = await Promise.race([generatePromise, timeoutPromise]);
        const rawText = (response.text ?? '').trim();
        if (!rawText) {
          throw new Error('Gemini returned an empty compilation response.');
        }

        const parsed = parseCompiledOutput(rawText);
        res.json({
          ...parsed,
          compiledAt: new Date().toISOString(),
          model: target.model,
        });
        return;
      } catch (err: unknown) {
        lastError = err;
        console.error(
          `Gemini compile attempt ${i + 1}/${attempts.length} (${target.model}) failed:`,
          err,
        );
        if (i < attempts.length - 1 && isTransientGeminiError(err)) {
          await sleep(400);
          continue;
        }
        break;
      } finally {
        if (timer) {
          clearTimeout(timer);
        }
      }
    }

    const mapped = extractReadableGeminiError(lastError);
    res.status(mapped.status).json({ error: mapped.message });
  });

  app.use('/api', (err: unknown, _req: Request, res: Response, _next: express.NextFunction) => {
    const message = err instanceof Error ? err.message : 'Invalid API request.';
    res.status(400).json({ error: message });
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: false,
        ws: { server: httpServer },
        watch: null,
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`Intent-First server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Fatal server startup error:', err);
  process.exit(1);
});
