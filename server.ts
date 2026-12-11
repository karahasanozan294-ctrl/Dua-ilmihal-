import 'dotenv/config';
import express from 'express';
import type { Request, Response } from 'express';
import fs from 'fs';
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

  return {
    status: 500,
    code: 'GEMINI_ERROR',
    message: raw || 'AI request failed. Please try again.',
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

const ALLOWED_VOICES = new Set(['Kore', 'Charon', 'Zephyr', 'Puck', 'Fenrir']);

async function startServer() {
  const app = express();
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
      typeof body.voiceName === 'string' && ALLOWED_VOICES.has(body.voiceName)
        ? body.voiceName
        : 'Kore';
    const langName = resolveLangName(body.lang);
    const style =
      typeof body.style === 'string' && body.style.trim()
        ? body.style.trim().slice(0, 140)
        : `Calm, serene, respectful spiritual teacher speaking clear ${langName}`;

    try {
      const response = await withRetry(() =>
        ttsAi.models.generateContent({
          model: 'gemini-3.8-flash-lite-tts',
          contents: [
            {
              role: 'user',
              parts: [
                {
                  text,
                  speechMetadata: {
                    style,
                  },
                },
              ],
            },
          ],
          config: {
            responseModalities: ['AUDIO'],
            speechConfig: {
              voiceConfig: {
                prebuiltVoiceConfig: { voiceName },
              },
            },
          },
        })
      );

      const base64Audio =
        response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
      if (!base64Audio) {
        res.status(502).json({
          code: 'TTS_EMPTY',
          error: 'Could not generate voice audio for this text.',
        });
        return;
      }

      res.json({
        audioBase64: base64Audio,
        mimeType: 'audio/wav',
      });
    } catch (err) {
      const mapped = formatGeminiError(err);
      res.status(mapped.status).json({
        code: mapped.code,
        error: mapped.message,
      });
    }
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: process.env.DISABLE_HMR !== 'true',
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

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
