/**
 * Shared pure logic for the WinterLens AI Weather Assistant.
 * Used identically by Express (`server.ts`), Cloudflare Workers (`worker/index.ts`),
 * and the frontend (`src/services/api.ts` / `src/components/AiAssistantTab.tsx`).
 */

export type AssistantLanguage = 'en' | 'hi' | 'hinglish';

export interface AssistantLocation {
  name: string;
  latitude?: number;
  longitude?: number;
}

export interface AssistantHistoryTurn {
  role: 'user' | 'assistant';
  content: string;
}

export interface NormalizedAssistantRequest {
  message: string;
  location: AssistantLocation;
  weatherContext: Record<string, string | number | boolean>;
  language: AssistantLanguage;
  history: AssistantHistoryTurn[];
}

export interface AssistantValidationResult {
  ok: boolean;
  error?: string;
  status?: number;
  data?: NormalizedAssistantRequest;
}

export const DEFAULT_GEMINI_MODEL = 'gemini-helium';
export const MAX_MESSAGE_LENGTH = 2000;
export const MAX_HISTORY_TURNS = 12;
export const MAX_HISTORY_TURN_LENGTH = 1200;
export const MAX_CONTEXT_KEYS = 20;
export const MAX_BODY_BYTES = 24 * 1024;
export const RATE_LIMIT_WINDOW_MS = 60 * 1000;
export const RATE_LIMIT_MAX_REQUESTS = 20;

const ALLOWED_WEATHER_CONTEXT_KEYS = [
  'name',
  'region',
  'country',
  'temp',
  'temperature',
  'temperature_2m',
  'feelsLike',
  'apparent_temperature',
  'humidity',
  'relative_humidity_2m',
  'windSpeed',
  'wind_speed_10m',
  'windDirection',
  'visibility',
  'pressure',
  'precipitation',
  'rainfall',
  'uvIndex',
  'condition',
  'conditionSummary',
  'fogRisk',
  'riskLevel',
  'alerts',
  'lastUpdated',
];

const PRESET_COORDINATES: Record<string, { latitude: number; longitude: number }> = {
  kota: { latitude: 25.2138, longitude: 75.8648 },
  'delhi-ncr': { latitude: 28.6139, longitude: 77.209 },
  srinagar: { latitude: 34.0837, longitude: 74.7973 },
  shimla: { latitude: 31.1048, longitude: 77.1734 },
  zurich: { latitude: 47.3769, longitude: 8.5417 },
  'new-york': { latitude: 40.7829, longitude: -73.9654 },
};

export function getPresetCoordinates(locationId: string): { latitude: number; longitude: number } | undefined {
  return PRESET_COORDINATES[locationId];
}

export function resolveAssistantModel(configured?: string): string {
  const candidate = typeof configured === 'string' ? configured.trim() : '';
  if (!candidate) return DEFAULT_GEMINI_MODEL;
  // Guard against clearly invalid characters in model identifiers
  return /^[a-zA-Z0-9._-]+$/.test(candidate) ? candidate : DEFAULT_GEMINI_MODEL;
}

export function sanitizeWeatherContext(raw: unknown): Record<string, string | number | boolean> {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
  const input = raw as Record<string, unknown>;
  const safe: Record<string, string | number | boolean> = {};
  let count = 0;

  for (const key of ALLOWED_WEATHER_CONTEXT_KEYS) {
    if (count >= MAX_CONTEXT_KEYS) break;
    if (!(key in input)) continue;
    const value = input[key];
    if (typeof value === 'number' && Number.isFinite(value)) {
      safe[key] = value;
      count += 1;
    } else if (typeof value === 'boolean') {
      safe[key] = value;
      count += 1;
    } else if (typeof value === 'string' && value.trim().length > 0) {
      safe[key] = value.trim().slice(0, 200);
      count += 1;
    } else if (Array.isArray(value) && key === 'alerts') {
      const joined = value
        .filter((item): item is string => typeof item === 'string' && item.trim().length > 0)
        .slice(0, 5)
        .map((item) => item.trim().slice(0, 100))
        .join('; ');
      if (joined) {
        safe[key] = joined;
        count += 1;
      }
    }
  }

  return safe;
}

export function validateAssistantPayload(raw: unknown): AssistantValidationResult {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return { ok: false, status: 400, error: 'Request body must be a JSON object.' };
  }

  const body = raw as Record<string, unknown>;
  const rawMessage = body.message;
  if (typeof rawMessage !== 'string') {
    return { ok: false, status: 400, error: 'Field "message" must be a non-empty string.' };
  }

  const message = rawMessage.trim();
  if (message.length === 0) {
    return { ok: false, status: 400, error: 'Message cannot be empty.' };
  }
  if (message.length > MAX_MESSAGE_LENGTH) {
    return {
      ok: false,
      status: 400,
      error: `Message must not exceed ${MAX_MESSAGE_LENGTH} characters.`,
    };
  }

  let location: AssistantLocation = { name: 'Unspecified Location' };
  if (body.location !== undefined) {
    if (!body.location || typeof body.location !== 'object' || Array.isArray(body.location)) {
      return { ok: false, status: 400, error: 'Field "location" must be an object with a name.' };
    }
    const loc = body.location as Record<string, unknown>;
    const name = typeof loc.name === 'string' && loc.name.trim() ? loc.name.trim().slice(0, 100) : 'Unspecified Location';
    const nextLoc: AssistantLocation = { name };

    if (loc.latitude !== undefined) {
      const lat = Number(loc.latitude);
      if (!Number.isFinite(lat) || lat < -90 || lat > 90) {
        return { ok: false, status: 400, error: 'Field "location.latitude" must be between -90 and 90.' };
      }
      nextLoc.latitude = lat;
    }
    if (loc.longitude !== undefined) {
      const lon = Number(loc.longitude);
      if (!Number.isFinite(lon) || lon < -180 || lon > 180) {
        return { ok: false, status: 400, error: 'Field "location.longitude" must be between -180 and 180.' };
      }
      nextLoc.longitude = lon;
    }
    location = nextLoc;
  }

  let language: AssistantLanguage = 'en';
  if (body.language !== undefined) {
    if (body.language === 'en' || body.language === 'hi' || body.language === 'hinglish') {
      language = body.language;
    } else {
      return { ok: false, status: 400, error: 'Field "language" must be "en", "hi", or "hinglish".' };
    }
  }

  const history: AssistantHistoryTurn[] = [];
  if (body.history !== undefined) {
    if (!Array.isArray(body.history)) {
      return { ok: false, status: 400, error: 'Field "history" must be an array.' };
    }
    const sliced = body.history.slice(-MAX_HISTORY_TURNS);
    for (const item of sliced) {
      if (!item || typeof item !== 'object' || Array.isArray(item)) continue;
      const entry = item as Record<string, unknown>;
      if ((entry.role === 'user' || entry.role === 'assistant') && typeof entry.content === 'string') {
        const content = entry.content.trim().slice(0, MAX_HISTORY_TURN_LENGTH);
        if (content) history.push({ role: entry.role, content });
      }
    }
  }

  const weatherContext = sanitizeWeatherContext(body.weatherContext);

  return {
    ok: true,
    data: {
      message,
      location,
      weatherContext,
      language,
      history,
    },
  };
}

export function buildAssistantSystemInstruction(payload: NormalizedAssistantRequest): string {
  const languageDirective =
    payload.language === 'hi'
      ? 'Respond in fluent, natural Hindi (Devanagari script), keeping technical weather units clear (e.g., °C, m, km/h).'
      : payload.language === 'hinglish'
        ? 'Respond in clear, friendly Hinglish (Hindi written in Roman/Latin script mixed with simple English weather terms).'
        : 'If the user writes in Hindi or Hinglish, match their language naturally; otherwise respond in clear, concise English.';

  const hasContext = Object.keys(payload.weatherContext).length > 0;
  const coordsText =
    payload.location.latitude !== undefined && payload.location.longitude !== undefined
      ? ` (${payload.location.latitude.toFixed(4)}, ${payload.location.longitude.toFixed(4)})`
      : '';

  return [
    'You are the WinterLens AI Weather Assistant, a practical meteorology and winter travel safety guide.',
    `Selected location: ${payload.location.name}${coordsText}.`,
    hasContext
      ? `Supplied dashboard weather context (treat as the only current data available): ${JSON.stringify(payload.weatherContext)}.`
      : 'Supplied dashboard weather context: none provided.',
    'STRICT GROUNDING RULES:',
    '1. Do NOT invent, guess, or fabricate live weather measurements (temperatures, visibility, rainfall, wind, or official alerts) that are not in the supplied context.',
    '2. If a measurement or live alert is missing from the supplied context, say clearly that it was not provided and only share general guidance or clearly labeled estimates.',
    '3. Explain fog, visibility, temperature, rainfall, wind, and why any supplied alert or risk level applies using clear, everyday language.',
    '4. Give practical, safety-first weather-aware travel precautions for roads, rail, or flights without guaranteeing absolute safety.',
    '5. Answer general weather education questions clearly and accurately.',
    `6. ${languageDirective}`,
    '7. Keep responses structured and easy to scan in plain text (avoid heavy Markdown symbols like ### or **).',
  ].join('\n');
}

export function buildConversationPrompt(payload: NormalizedAssistantRequest): string {
  if (payload.history.length === 0) {
    return payload.message;
  }
  const transcript = payload.history
    .map((turn) => `${turn.role === 'user' ? 'User' : 'Assistant'}: ${turn.content}`)
    .join('\n');
  return `Previous conversation in this session:\n${transcript}\n\nCurrent User Question: ${payload.message}`;
}

export function extractInteractionText(response: unknown): string {
  if (!response || typeof response !== 'object') return '';
  const data = response as {
    output_text?: unknown;
    steps?: Array<{ type?: string; content?: Array<{ type?: string; text?: string }> }>;
  };

  if (typeof data.output_text === 'string' && data.output_text.trim()) {
    return data.output_text.trim();
  }

  if (Array.isArray(data.steps)) {
    const parts: string[] = [];
    for (const step of data.steps) {
      if (step?.type === 'model_output' && Array.isArray(step.content)) {
        for (const block of step.content) {
          if (block?.type === 'text' && typeof block.text === 'string') {
            parts.push(block.text);
          }
        }
      }
    }
    return parts.join('').trim();
  }

  return '';
}

export function isTransientStatus(status: number, message = ''): boolean {
  if (status === 429 || status === 500 || status === 502 || status === 503 || status === 504) {
    return true;
  }
  const lower = message.toLowerCase();
  return (
    lower.includes('unavailable') ||
    lower.includes('high demand') ||
    lower.includes('overloaded') ||
    lower.includes('timeout') ||
    lower.includes('fetch failed')
  );
}

export function mapUpstreamError(status: number, message = ''): { status: number; error: string } {
  const upper = message.toUpperCase();
  if (status === 401 || status === 403 || upper.includes('PERMISSION_DENIED') || upper.includes('API_KEY_INVALID')) {
    return {
      status: 403,
      error: 'Gemini API authentication failed. Please verify the server GEMINI_API_KEY secret.',
    };
  }
  if (status === 429 || upper.includes('RESOURCE_EXHAUSTED')) {
    return {
      status: 429,
      error: 'AI request rate limit reached. Please wait a moment and try again.',
    };
  }
  if (status === 404 || upper.includes('NOT_FOUND')) {
    return {
      status: 502,
      error: 'Configured Gemini model is unavailable. Check GEMINI_MODEL configuration.',
    };
  }
  if (status === 504 || upper.includes('TIMEOUT') || upper.includes('ABORT')) {
    return {
      status: 504,
      error: 'The AI request timed out. Please try again.',
    };
  }
  if (status === 503 || upper.includes('UNAVAILABLE') || upper.includes('HIGH DEMAND')) {
    return {
      status: 503,
      error: 'The AI service is temporarily experiencing high demand. Please retry in a few seconds.',
    };
  }
  return {
    status: 502,
    error: 'Unable to generate an AI response right now. Please try again.',
  };
}

export function createInMemoryRateLimiter(
  maxRequests = RATE_LIMIT_MAX_REQUESTS,
  windowMs = RATE_LIMIT_WINDOW_MS
) {
  const buckets = new Map<string, number[]>();

  return {
    check(clientKey: string, now = Date.now()): { allowed: boolean; retryAfterSec: number } {
      const cutoff = now - windowMs;
      const existing = buckets.get(clientKey) ?? [];
      const recent = existing.filter((ts) => ts > cutoff);

      if (recent.length >= maxRequests) {
        const oldest = recent[0] ?? now;
        const retryAfterSec = Math.max(1, Math.ceil((oldest + windowMs - now) / 1000));
        buckets.set(clientKey, recent);
        return { allowed: false, retryAfterSec };
      }

      recent.push(now);
      buckets.set(clientKey, recent);

      // Keep bucket map bounded
      if (buckets.size > 500) {
        for (const [k, timestamps] of buckets) {
          if (timestamps.every((ts) => ts <= cutoff)) {
            buckets.delete(k);
          }
        }
      }

      return { allowed: true, retryAfterSec: 0 };
    },
  };
}
