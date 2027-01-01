import 'dotenv/config';
import express from 'express';
import type { Request, Response } from 'express';
import crypto from 'crypto';
import fs from 'fs';
import http from 'http';
import path from 'path';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

// Single module-scope Gemini clients (initialized lazily when GEMINI_API_KEY is available)
let cachedAi: GoogleGenAI | null = null;
let cachedTtsAi: GoogleGenAI | null = null;

function getAiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') return null;
  if (!cachedAi) {
    cachedAi = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return cachedAi;
}

function getTtsAiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') return null;
  if (!cachedTtsAi) {
    cachedTtsAi = new GoogleGenAI({
      apiKey,
      apiVersion: 'v1beta',
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return cachedTtsAi;
}

const LANGUAGE_NAMES: Record<string, string> = {
  tr: 'Turkish',
  en: 'English',
  ar: 'Arabic',
  ru: 'Russian',
  de: 'German',
  fr: 'French',
  id: 'Indonesian',
  ur: 'Urdu',
  az: 'Azerbaijani',
  bs: 'Bosnian',
  es: 'Spanish',
  uz: 'Uzbek',
};

function resolveLangName(code: unknown): string {
  if (typeof code === 'string' && LANGUAGE_NAMES[code]) {
    return LANGUAGE_NAMES[code];
  }
  return 'Turkish';
}

async function withRetry<T>(fn: () => Promise<T>, retries = 1): Promise<T> {
  try {
    return await fn();
  } catch (err) {
    if (retries <= 0) throw err;
    const message = err instanceof Error ? err.message : String(err);
    const isTransient =
      message.includes('503') ||
      message.includes('500') ||
      message.includes('UNAVAILABLE') ||
      message.includes('ECONNRESET') ||
      message.includes('ETIMEDOUT') ||
      message.includes('fetch');
    if (!isTransient) throw err;
    await new Promise((r) => setTimeout(r, 500));
    return withRetry(fn, retries - 1);
  }
}

async function generateJsonWithFallback(
  ai: GoogleGenAI,
  params: {
    contents: string;
    systemInstruction: string;
    responseSchema: Record<string, unknown>;
  }
) {
  try {
    return await withRetry(() =>
      ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: params.contents,
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          systemInstruction: params.systemInstruction,
          responseMimeType: 'application/json',
          responseSchema: params.responseSchema,
        },
      })
    );
  } catch (err) {
    const msg = (err instanceof Error ? err.message : String(err)).toLowerCase();
    if (!msg.includes('503') && !msg.includes('unavailable')) {
      throw err;
    }
    return await withRetry(() =>
      ai.models.generateContent({
        model: 'gemini-3.5-flash-lite',
        contents: params.contents,
        config: {
          systemInstruction: params.systemInstruction,
          responseMimeType: 'application/json',
          responseSchema: params.responseSchema,
        },
      })
    );
  }
}

function formatGeminiError(err: unknown): {
  status: number;
  message: string;
  code: string;
} {
  const raw = err instanceof Error ? err.message : String(err);
  const lower = raw.toLowerCase();

  if (
    lower.includes('api_key_invalid') ||
    lower.includes('permission_denied') ||
    lower.includes('api key not valid') ||
    lower.includes('403')
  ) {
    return {
      status: 403,
      code: 'API_KEY_INVALID',
      message:
        'Gemini API key could not be verified. Please check your key in the Settings > Secrets panel.',
    };
  }

  if (lower.includes('resource_exhausted') || lower.includes('429')) {
    return {
      status: 429,
      code: 'RESOURCE_EXHAUSTED',
      message:
        'Gemini API rate limit reached. Please try again shortly or check quota in Settings > Secrets.',
    };
  }

  if (lower.includes('503') || lower.includes('unavailable')) {
    return {
      status: 503,
      code: 'SERVICE_BUSY',
      message:
        'AI service is temporarily busy. Please wait a few seconds and try again.',
    };
  }

  console.error('[Gemini API error]', raw);
  return {
    status: 500,
    code: 'GEMINI_ERROR',
    message: 'AI request failed. Please try again later.',
  };
}

interface AskRequestBody {
  question?: string;
  lang?: string;
  gender?: 'male' | 'female';
  prayerName?: string;
  unitLabel?: string;
  stepTitle?: string;
  posture?: string;
  ruling?: string;
  level?: 'beginner' | 'intermediate' | 'children';
  history?: Array<{ role: 'user' | 'assistant'; text: string }>;
}

interface CoachRequestBody {
  lang?: string;
  gender?: 'male' | 'female';
  prayerName?: string;
  unitLabel?: string;
  stepTitle?: string;
  posture?: string;
  ruling?: string;
  rakat?: number;
  level?: 'beginner' | 'intermediate' | 'children';
  actionText?: string;
}

interface TtsRequestBody {
  text?: string;
  lang?: string;
  voiceName?: string;
  style?: string;
}

const MALE_VOICES = new Set(['Fenrir', 'Charon', 'Puck']);
const TTS_DISK_CACHE_DIR = path.join('/tmp', 'mihrab_tts_cache');
const ttsMemoryCache = new Map<string, string>();
let liteTtsCooldownUntil = 0;

function readTtsDiskCache(cacheKey: string): string | null {
  try {
    const hash = crypto.createHash('sha256').update(cacheKey).digest('hex');
    const filePath = path.join(TTS_DISK_CACHE_DIR, `${hash}.wav.b64`);
    if (fs.existsSync(filePath)) {
      return fs.readFileSync(filePath, 'utf8');
    }
  } catch {
    // Ignore disk cache read errors
  }
  return null;
}

const MAX_TTS_DISK_CACHE_FILES = 200;

function writeTtsDiskCache(cacheKey: string, base64Audio: string): void {
  try {
    fs.mkdirSync(TTS_DISK_CACHE_DIR, { recursive: true });
    const entries = fs
      .readdirSync(TTS_DISK_CACHE_DIR)
      .filter((name) => name.endsWith('.wav.b64'));
    if (entries.length >= MAX_TTS_DISK_CACHE_FILES) {
      const sorted = entries
        .map((name) => {
          const full = path.join(TTS_DISK_CACHE_DIR, name);
          return { full, mtime: fs.statSync(full).mtimeMs };
        })
        .sort((a, b) => a.mtime - b.mtime);
      for (const old of sorted.slice(0, entries.length - MAX_TTS_DISK_CACHE_FILES + 1)) {
        fs.rmSync(old.full, { force: true });
      }
    }
    const hash = crypto.createHash('sha256').update(cacheKey).digest('hex');
    const filePath = path.join(TTS_DISK_CACHE_DIR, `${hash}.wav.b64`);
    fs.writeFileSync(filePath, base64Audio, 'utf8');
  } catch {
    // Ignore disk cache write errors
  }
}

async function generateMaleSpeechWav(
  ttsAi: GoogleGenAI,
  params: {
    text: string;
    style: string;
    voiceName: string;
    cacheKey: string;
  }
): Promise<{ audioBase64: string; cached: boolean }> {
  const memCached = ttsMemoryCache.get(params.cacheKey);
  if (memCached) {
    return { audioBase64: memCached, cached: true };
  }

  const diskCached = readTtsDiskCache(params.cacheKey);
  if (diskCached) {
    if (ttsMemoryCache.size > 400) {
      const oldest = ttsMemoryCache.keys().next().value;
      if (oldest) ttsMemoryCache.delete(oldest);
    }
    ttsMemoryCache.set(params.cacheKey, diskCached);
    return { audioBase64: diskCached, cached: true };
  }

  const callTtsModel = async (model: string) => {
    const response = await withRetry(() =>
      ttsAi.models.generateContent({
        model,
        contents: [
          {
            role: 'user',
            parts: [
              {
                text: params.text,
                speechMetadata: { style: params.style },
              },
            ],
          },
        ],
        config: {
          responseModalities: ['AUDIO'],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName: params.voiceName },
            },
          },
        },
      })
    );
    return response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data ?? '';
  };

  let base64Audio = '';
  const shouldTryLite = Date.now() > liteTtsCooldownUntil;

  if (shouldTryLite) {
    try {
      base64Audio = await callTtsModel('gemini-3.8-flash-lite-tts');
    } catch (err) {
      const msg = (err instanceof Error ? err.message : String(err)).toLowerCase();
      if (msg.includes('429') || msg.includes('resource_exhausted')) {
        liteTtsCooldownUntil = Date.now() + 15 * 60 * 1000;
      }
      // Fall through to flagship gemini-3.8-flash-tts
    }
  }

  if (!base64Audio) {
    base64Audio = await callTtsModel('gemini-3.8-flash-tts');
  }

  if (!base64Audio) {
    throw new Error('TTS_EMPTY');
  }

  if (ttsMemoryCache.size > 400) {
    const oldest = ttsMemoryCache.keys().next().value;
    if (oldest) ttsMemoryCache.delete(oldest);
  }
  ttsMemoryCache.set(params.cacheKey, base64Audio);
  writeTtsDiskCache(params.cacheKey, base64Audio);

  return { audioBase64: base64Audio, cached: false };
}

async function startServer() {
  const app = express();
  app.disable('x-powered-by');
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  const apiRateBuckets = new Map<string, { count: number; resetAt: number }>();
  const RATE_LIMIT_WINDOW_MS = 60_000;
  const RATE_LIMIT_MAX_REQUESTS = 30;
  app.use('/api', (req, res, next) => {
    if (req.path === '/health') {
      next();
      return;
    }
    const now = Date.now();
    const clientIp = req.ip || req.socket.remoteAddress || 'unknown';
    const current = apiRateBuckets.get(clientIp);
    if (!current || now > current.resetAt) {
      if (apiRateBuckets.size > 1000) {
        for (const [k, v] of apiRateBuckets) {
          if (now > v.resetAt) apiRateBuckets.delete(k);
        }
      }
      apiRateBuckets.set(clientIp, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
      next();
      return;
    }
    if (current.count >= RATE_LIMIT_MAX_REQUESTS) {
      res.status(429).json({
        code: 'RATE_LIMITED',
        error: 'Too many requests. Please wait a minute and try again.',
      });
      return;
    }
    current.count += 1;
    next();
  });

  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({
      ok: true,
      aiConfigured: Boolean(getAiClient()),
    });
  });

  // 1) Interactive AI Prayer Tutor & Fiqh Assistant
  app.post('/api/namaz-ai/ask', async (req: Request, res: Response) => {
    const ai = getAiClient();
    if (!ai) {
      res.status(503).json({
        code: 'API_KEY_MISSING',
        error:
          'Gemini API key is not configured. Please add GEMINI_API_KEY in Settings > Secrets.',
      });
      return;
    }

    const body = (req.body ?? {}) as AskRequestBody;
    const question =
      typeof body.question === 'string' ? body.question.trim().slice(0, 800) : '';
    if (!question) {
      res.status(400).json({
        code: 'INVALID_INPUT',
        error: 'Please enter a question.',
      });
      return;
    }

    const langName = resolveLangName(body.lang);
    const genderLabel = body.gender === 'female' ? 'Female (Kadın)' : 'Male (Erkek)';
    const levelLabel =
      body.level === 'children'
        ? 'Child / Young Learner (gentle, simple, encouraging)'
        : body.level === 'intermediate'
          ? 'Detailed Fiqh Learner (include Hanafi evidence & distinctions)'
          : 'Beginner Adult (clear, practical, step-by-step)';

    const historyLines = Array.isArray(body.history)
      ? body.history
          .slice(-4)
          .map(
            (h) =>
              `${h.role === 'user' ? 'Learner' : 'Tutor'}: ${String(h.text ?? '').slice(0, 350)}`
          )
          .join('\n')
      : '';

    const prompt = [
      `Active Prayer Context:`,
      `- Prayer: ${String(body.prayerName || 'Daily Prayer').slice(0, 120)}`,
      `- Unit: ${String(body.unitLabel || '').slice(0, 120)}`,
      `- Active Step: ${String(body.stepTitle || '').slice(0, 160)}`,
      `- Posture ID: ${String(body.posture || 'kiyam').slice(0, 40)}`,
      `- Step Ruling: ${String(body.ruling || '').slice(0, 40)}`,
      `- Practitioner Gender: ${genderLabel}`,
      `- Learner Mode: ${levelLabel}`,
      historyLines ? `\nRecent Conversation:\n${historyLines}` : '',
      `\nLearner Question: ${question}`,
    ]
      .filter(Boolean)
      .join('\n');

    try {
      const response = await generateJsonWithFallback(ai, {
        contents: prompt,
        systemInstruction: `You are a compassionate, authoritative Islamic Prayer (Salah/Namaz) & Ablution Teacher embedded inside a Prayer Guide simulator.
Follow classical Sunni / Hanafi jurisprudence accurately (and concisely mention when Shafi'i or other schools differ only if helpful for the question).
Respond strictly in ${langName}.
Keep "answer" clear and well-structured in 2-4 helpful sentences. Keep "practicalTip", "commonMistake", and "spiritualNote" concise (1-2 sentences each). Provide 3 short natural follow-up questions in ${langName}.`,
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            answer: { type: Type.STRING },
            practicalTip: { type: Type.STRING },
            commonMistake: { type: Type.STRING },
            spiritualNote: { type: Type.STRING },
            followUps: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
          },
          required: [
            'answer',
            'practicalTip',
            'commonMistake',
            'spiritualNote',
            'followUps',
          ],
        },
      });

      const rawText = (response.text ?? '{}').trim();
      const parsed = JSON.parse(rawText);
      res.json(parsed);
    } catch (err) {
      const mapped = formatGeminiError(err);
      res.status(mapped.status).json({
        code: mapped.code,
        error: mapped.message,
      });
    }
  });

  // 2) Step-by-Step Personalized AI Posture & Khushu Coach
  app.post('/api/namaz-ai/coach-step', async (req: Request, res: Response) => {
    const ai = getAiClient();
    if (!ai) {
      res.status(503).json({
        code: 'API_KEY_MISSING',
        error:
          'Gemini API key is not configured. Please add GEMINI_API_KEY in Settings > Secrets.',
      });
      return;
    }

    const body = (req.body ?? {}) as CoachRequestBody;
    const langName = resolveLangName(body.lang);
    const genderLabel = body.gender === 'female' ? 'Female (Kadın)' : 'Male (Erkek)';
    const levelLabel =
      body.level === 'children'
        ? 'Child / Young Learner (warm, simple words)'
        : body.level === 'intermediate'
          ? 'Detailed Fiqh Learner'
          : 'Beginner Adult';

    const prompt = [
      `Generate a concise live posture coach card for this exact step in Salah:`,
      `- Language: ${langName}`,
      `- Prayer: ${String(body.prayerName || '').slice(0, 120)}`,
      `- Unit: ${String(body.unitLabel || '').slice(0, 120)}`,
      `- Rakat: ${Number(body.rakat ?? 1)}`,
      `- Step Title: ${String(body.stepTitle || '').slice(0, 160)}`,
      `- Posture: ${String(body.posture || '').slice(0, 40)}`,
      `- Ruling: ${String(body.ruling || '').slice(0, 40)}`,
      `- Practitioner Gender: ${genderLabel}`,
      `- Learner Level: ${levelLabel}`,
      `- Base Action Description: ${String(body.actionText || '').slice(0, 400)}`,
    ].join('\n');

    try {
      const response = await generateJsonWithFallback(ai, {
        contents: prompt,
        systemInstruction: `You are a serene, precise Salah posture & khushu coach following Hanafi fiqh.
Respond strictly in ${langName}.
Return:
- headline: short motivating title (max 8 words)
- postureCheckpoints: exactly 3 crisp physical body-alignment checkpoints (hands, back, feet/gaze) tailored for ${genderLabel}
- khushuCue: 1 calm sentence about inner presence / meaning of this posture
- fiqhNote: 1 practical ruling note (e.g., whether omitting/delaying affects validity or requires Sujud as-Sahw)
- spokenScript: 1-2 natural, gentle sentences to be read aloud to guide the user through this exact step.`,
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            headline: { type: Type.STRING },
            postureCheckpoints: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            khushuCue: { type: Type.STRING },
            fiqhNote: { type: Type.STRING },
            spokenScript: { type: Type.STRING },
          },
          required: [
            'headline',
            'postureCheckpoints',
            'khushuCue',
            'fiqhNote',
            'spokenScript',
          ],
        },
      });

      const rawText = (response.text ?? '{}').trim();
      const parsed = JSON.parse(rawText);
      res.json(parsed);
    } catch (err) {
      const mapped = formatGeminiError(err);
      res.status(mapped.status).json({
        code: mapped.code,
        error: mapped.message,
      });
    }
  });

  // 3) Gemini Neural Voice Guidance (TTS) for Namaz Steps & AI Tutor Replies
  app.post('/api/namaz-ai/tts', async (req: Request, res: Response) => {
    const ttsAi = getTtsAiClient();
    if (!ttsAi) {
      res.status(503).json({
        code: 'API_KEY_MISSING',
        error:
          'Gemini API key is not configured. Please add GEMINI_API_KEY in Settings > Secrets.',
      });
      return;
    }

    const body = (req.body ?? {}) as TtsRequestBody;
    const text =
      typeof body.text === 'string' ? body.text.trim().slice(0, 1200) : '';
    if (!text) {
      res.status(400).json({
        code: 'INVALID_INPUT',
        error: 'No speech text provided.',
      });
      return;
    }

    const voiceName =
      typeof body.voiceName === 'string' && MALE_VOICES.has(body.voiceName)
        ? body.voiceName
        : 'Fenrir';
    const langName = resolveLangName(body.lang);
    const style =
      typeof body.style === 'string' && body.style.trim()
        ? body.style.trim().slice(0, 140)
        : `Deep, calm, serene male spiritual teacher speaking clear ${langName}`;

    try {
      const { audioBase64, cached } = await generateMaleSpeechWav(ttsAi, {
        text,
        style,
        voiceName,
        cacheKey: `namaz:${voiceName}:${langName}:${text}`,
      });

      res.json({
        audioBase64,
        mimeType: 'audio/wav',
        cached,
      });
    } catch (err) {
      if (err instanceof Error && err.message === 'TTS_EMPTY') {
        res.status(502).json({
          code: 'TTS_EMPTY',
          error: 'Could not generate voice audio for this text.',
        });
        return;
      }
      const mapped = formatGeminiError(err);
      res.status(mapped.status).json({
        code: mapped.code,
        error: mapped.message,
      });
    }
  });

  // 4) Elif-Bâ & Tajwid Neural Arabic Pronunciation TTS (with memory + disk cache)
  app.post('/api/kuran-ogren/tts', async (req: Request, res: Response) => {
    const ttsAi = getTtsAiClient();
    if (!ttsAi) {
      res.status(503).json({
        code: 'API_KEY_MISSING',
        error:
          'Gemini API key is not configured. Please add GEMINI_API_KEY in Settings > Secrets.',
      });
      return;
    }

    const body = (req.body ?? {}) as {
      arabic?: string;
      readingTr?: string;
      mode?: 'letter' | 'syllable' | 'word' | 'tajwid';
    };

    const arabic =
      typeof body.arabic === 'string' ? body.arabic.trim().slice(0, 400) : '';
    const mode = body.mode ?? 'syllable';

    if (!arabic) {
      res.status(400).json({
        code: 'INVALID_INPUT',
        error: 'No Arabic text provided.',
      });
      return;
    }

    const style =
      mode === 'letter'
        ? 'Deep-voiced classical male Quran and Tajwid teacher pronouncing a single Arabic alphabet letter name distinctly, slowly, and clearly in Arabic makhraj. Say ONLY the letter name.'
        : mode === 'tajwid'
          ? 'Deep-voiced expert male Quran Qari reciting an Arabic Tajwid phrase slowly with clear elongation, ghunnah, and qalqalah. Say ONLY the Arabic phrase.'
          : 'Deep-voiced patient male Quran Elif-Ba teacher pronouncing a single short Arabic vowelized syllable or word slowly and distinctly with accurate harakah. Say ONLY the Arabic sound.';

    try {
      const { audioBase64, cached } = await generateMaleSpeechWav(ttsAi, {
        text: arabic,
        style,
        voiceName: 'Fenrir',
        cacheKey: `elifba:fenrir:${mode}:${arabic}`,
      });

      res.json({
        audioBase64,
        mimeType: 'audio/wav',
        cached,
      });
    } catch (err) {
      if (err instanceof Error && err.message === 'TTS_EMPTY') {
        res.status(502).json({
          code: 'TTS_EMPTY',
          error: 'Could not generate pronunciation audio.',
        });
        return;
      }
      const mapped = formatGeminiError(err);
      res.status(mapped.status).json({
        code: mapped.code,
        error: mapped.message,
      });
    }
  });

  // 5) Interactive AI Quran & Elif-Bâ Pronunciation Coach
  app.post('/api/kuran-ogren/explain', async (req: Request, res: Response) => {
    const ai = getAiClient();
    if (!ai) {
      res.status(503).json({
        code: 'API_KEY_MISSING',
        error:
          'Gemini API key is not configured. Please add GEMINI_API_KEY in Settings > Secrets.',
      });
      return;
    }

    const body = (req.body ?? {}) as {
      lang?: string;
      topic?: string;
      arabic?: string;
      question?: string;
    };

    const topic =
      typeof body.topic === 'string' ? body.topic.trim().slice(0, 200) : '';
    const arabic =
      typeof body.arabic === 'string' ? body.arabic.trim().slice(0, 300) : '';
    const question =
      typeof body.question === 'string' ? body.question.trim().slice(0, 600) : '';

    if (!topic && !question) {
      res.status(400).json({
        code: 'INVALID_INPUT',
        error: 'Please specify a letter, rule, or question.',
      });
      return;
    }

    const langName = resolveLangName(body.lang);

    try {
      const response = await generateJsonWithFallback(ai, {
        contents: [
          `Subject: ${topic || 'Quran & Elif-Ba Learning'}`,
          arabic ? `Arabic Text: ${arabic}` : '',
          `Learner Request: ${question || 'Explain how to pronounce and recognize this clearly.'}`,
        ]
          .filter(Boolean)
          .join('\n'),
        systemInstruction: `You are an expert, patient Quran & Elif-Ba (Tajwid & Makhraj) teacher.
Respond strictly in ${langName}.
Keep "explanation" clear and beginner-friendly (2-3 sentences).
Keep "makhrajTip" (tongue/lips/throat position) concise (1-2 sentences).
Keep "commonMistake" practical (1 sentence).`,
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            explanation: { type: Type.STRING },
            makhrajTip: { type: Type.STRING },
            commonMistake: { type: Type.STRING },
          },
          required: ['explanation', 'makhrajTip', 'commonMistake'],
        },
      });

      const parsed = JSON.parse((response.text ?? '{}').trim());
      res.json(parsed);
    } catch (err) {
      const mapped = formatGeminiError(err);
      res.status(mapped.status).json({
        code: mapped.code,
        error: mapped.message,
      });
    }
  });


  const httpServer = http.createServer(app);

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const disableHmr = process.env.DISABLE_HMR === 'true';
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: disableHmr ? false : { server: httpServer },
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(import.meta.dirname, 'dist');
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get('*', (_req: Request, res: Response) => {
        res.sendFile(path.join(distDir, 'index.html'));
      });
    }
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
