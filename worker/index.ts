/**
 * Standalone Cloudflare Worker for WinterLens AI Weather Assistant.
 *
 * Exposes:
 *   - POST /api/assistant
 *   - GET  /api/health
 *   - OPTIONS * (CORS preflight)
 *
 * Secrets / Environment Variables (configured via Wrangler, never hardcoded):
 *   - GEMINI_API_KEY  (secret: `npx wrangler secret put GEMINI_API_KEY`)
 *   - GEMINI_MODEL    (optional var; defaults to `gemini-helium`)
 *   - ALLOWED_ORIGIN  (optional var; comma-separated origins, defaults to `*`)
 */

import {
  MAX_BODY_BYTES,
  buildAssistantSystemInstruction,
  buildConversationPrompt,
  createInMemoryRateLimiter,
  extractInteractionText,
  isTransientStatus,
  mapUpstreamError,
  resolveAssistantModel,
  validateAssistantPayload,
} from '../src/utils/assistant';

export interface Env {
  GEMINI_API_KEY?: string;
  GEMINI_MODEL?: string;
  ALLOWED_ORIGIN?: string;
}

const GEMINI_INTERACTIONS_ENDPOINT = 'https://generativelanguage.googleapis.com/v1beta/interactions';
const UPSTREAM_TIMEOUT_MS = 25_000;
const rateLimiter = createInMemoryRateLimiter(20, 60_000);

function getCorsHeaders(request: Request, env: Env): Record<string, string> {
  const allowedRaw = (env.ALLOWED_ORIGIN || '*').trim();
  const reqOrigin = request.headers.get('Origin') || '';
  let allowOrigin = '*';

  if (allowedRaw !== '*') {
    const allowedList = allowedRaw.split(',').map((s) => s.trim()).filter(Boolean);
    allowOrigin = allowedList.includes(reqOrigin) ? reqOrigin : (allowedList[0] || '');
  }

  return {
    'Access-Control-Allow-Origin': allowOrigin,
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Max-Age': '86400',
    'Vary': 'Origin',
  };
}

function jsonResponse(
  body: Record<string, unknown>,
  status: number,
  corsHeaders: Record<string, string>,
  extraHeaders: Record<string, string> = {}
): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
      ...corsHeaders,
      ...extraHeaders,
    },
  });
}

async function callGeminiWithRetry(
  apiKey: string,
  model: string,
  systemInstruction: string,
  promptText: string
): Promise<{ ok: true; reply: string } | { ok: false; status: number; error: string }> {
  let lastStatus = 502;
  let lastMessage = '';

  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const response = await fetch(GEMINI_INTERACTIONS_ENDPOINT, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': apiKey,
          'User-Agent': 'aistudio-build',
        },
        body: JSON.stringify({
          model,
          input: promptText,
          system_instruction: systemInstruction,
          generation_config: { thinking_level: 'low' },
          store: false,
        }),
        signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
      });

      if (!response.ok) {
        lastStatus = response.status;
        lastMessage = await response.text().catch(() => '');
        if (attempt < 2 && isTransientStatus(lastStatus, lastMessage)) {
          const delayMs = 500 * Math.pow(2, attempt) + Math.floor(Math.random() * 200);
          await new Promise((resolve) => setTimeout(resolve, delayMs));
          continue;
        }
        break;
      }

      const data = await response.json();
      const reply = extractInteractionText(data);
      if (!reply) {
        return {
          ok: false,
          status: 502,
          error: 'The AI service returned an empty response. Please try again.',
        };
      }
      return { ok: true, reply };
    } catch (err) {
      const isTimeout = err instanceof Error && (err.name === 'TimeoutError' || err.name === 'AbortError');
      lastStatus = isTimeout ? 504 : 502;
      lastMessage = err instanceof Error ? err.message : String(err);
      if (attempt < 2 && isTransientStatus(lastStatus, lastMessage)) {
        const delayMs = 500 * Math.pow(2, attempt) + Math.floor(Math.random() * 200);
        await new Promise((resolve) => setTimeout(resolve, delayMs));
        continue;
      }
      break;
    }
  }

  const mapped = mapUpstreamError(lastStatus, lastMessage);
  return { ok: false, status: mapped.status, error: mapped.error };
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const corsHeaders = getCorsHeaders(request, env);
    const url = new URL(request.url);

    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: corsHeaders });
    }

    if (url.pathname === '/api/health' && request.method === 'GET') {
      return jsonResponse(
        {
          success: true,
          status: 'healthy',
          service: 'WinterLens AI Cloudflare Worker',
          model: resolveAssistantModel(env.GEMINI_MODEL),
          apiKeyConfigured: Boolean(env.GEMINI_API_KEY?.trim()),
          timestamp: new Date().toISOString(),
        },
        200,
        corsHeaders
      );
    }

    if (url.pathname !== '/api/assistant') {
      return jsonResponse({ success: false, error: 'Route not found.' }, 404, corsHeaders);
    }

    if (request.method !== 'POST') {
      return jsonResponse(
        { success: false, error: 'Method not allowed. Use POST.' },
        405,
        corsHeaders,
        { Allow: 'POST, OPTIONS' }
      );
    }

    const apiKey = env.GEMINI_API_KEY?.trim();
    if (!apiKey) {
      return jsonResponse(
        {
          success: false,
          error: 'GEMINI_API_KEY is not configured on the Worker. Add it using `wrangler secret put GEMINI_API_KEY`.',
        },
        503,
        corsHeaders
      );
    }

    const clientIp = request.headers.get('CF-Connecting-IP') || 'anonymous';
    const limit = rateLimiter.check(clientIp);
    if (!limit.allowed) {
      return jsonResponse(
        {
          success: false,
          error: 'Too many requests. Please wait before sending another question.',
        },
        429,
        corsHeaders,
        { 'Retry-After': String(limit.retryAfterSec) }
      );
    }

    const contentLengthHeader = Number(request.headers.get('Content-Length') || 0);
    if (Number.isFinite(contentLengthHeader) && contentLengthHeader > MAX_BODY_BYTES) {
      return jsonResponse(
        { success: false, error: 'Request payload is too large.' },
        413,
        corsHeaders
      );
    }

    let rawText: string;
    try {
      rawText = await request.text();
    } catch {
      return jsonResponse({ success: false, error: 'Unable to read request body.' }, 400, corsHeaders);
    }

    if (rawText.length > MAX_BODY_BYTES) {
      return jsonResponse(
        { success: false, error: 'Request payload is too large.' },
        413,
        corsHeaders
      );
    }

    let parsedJson: unknown;
    try {
      parsedJson = JSON.parse(rawText);
    } catch {
      return jsonResponse({ success: false, error: 'Invalid JSON request body.' }, 400, corsHeaders);
    }

    const validation = validateAssistantPayload(parsedJson);
    if (!validation.ok || !validation.data) {
      return jsonResponse(
        { success: false, error: validation.error || 'Invalid request payload.' },
        validation.status || 400,
        corsHeaders
      );
    }

    const model = resolveAssistantModel(env.GEMINI_MODEL);
    const systemInstruction = buildAssistantSystemInstruction(validation.data);
    const promptText = buildConversationPrompt(validation.data);

    const result = await callGeminiWithRetry(apiKey, model, systemInstruction, promptText);
    if (!result.ok) {
      return jsonResponse({ success: false, error: result.error }, result.status, corsHeaders);
    }

    return jsonResponse({ success: true, reply: result.reply }, 200, corsHeaders);
  },
};
