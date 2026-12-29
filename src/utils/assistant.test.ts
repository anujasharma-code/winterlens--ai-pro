import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_GEMINI_MODEL,
  MAX_HISTORY_TURNS,
  MAX_MESSAGE_LENGTH,
  buildAssistantSystemInstruction,
  buildConversationPrompt,
  createInMemoryRateLimiter,
  extractInteractionText,
  mapUpstreamError,
  resolveAssistantModel,
  sanitizeWeatherContext,
  validateAssistantPayload,
} from './assistant.ts';

test('validateAssistantPayload accepts valid request with location and weatherContext', () => {
  const result = validateAssistantPayload({
    message: '  Why is visibility low in Kota?  ',
    location: { name: 'Kota', latitude: 25.2138, longitude: 75.8648 },
    weatherContext: { temp: 14.5, visibility: 300, fogRisk: 'Moderate', unknownSecret: 'drop-me' },
    language: 'hinglish',
  });

  assert.equal(result.ok, true);
  assert.equal(result.data?.message, 'Why is visibility low in Kota?');
  assert.equal(result.data?.location.name, 'Kota');
  assert.equal(result.data?.location.latitude, 25.2138);
  assert.equal(result.data?.weatherContext.temp, 14.5);
  assert.equal(result.data?.weatherContext.unknownSecret, undefined);
  assert.equal(result.data?.language, 'hinglish');
});

test('validateAssistantPayload rejects empty, oversized, and out-of-range inputs', () => {
  assert.equal(validateAssistantPayload(null).ok, false);
  assert.equal(validateAssistantPayload({ message: '   ' }).ok, false);
  assert.equal(validateAssistantPayload({ message: 'a'.repeat(MAX_MESSAGE_LENGTH + 1) }).ok, false);
  assert.equal(
    validateAssistantPayload({ message: 'Hi', location: { name: 'Bad', latitude: 120 } }).ok,
    false
  );
  assert.equal(validateAssistantPayload({ message: 'Hi', language: 'fr' }).ok, false);
});

test('validateAssistantPayload caps conversation history turns', () => {
  const longHistory = Array.from({ length: 20 }, (_, i) => ({
    role: i % 2 === 0 ? 'user' : 'assistant',
    content: `turn ${i}`,
  }));
  const result = validateAssistantPayload({ message: 'Latest?', history: longHistory });
  assert.equal(result.ok, true);
  assert.equal(result.data?.history.length, MAX_HISTORY_TURNS);
  assert.equal(result.data?.history[0].content, 'turn 8');
});

test('resolveAssistantModel falls back safely to default Gemini Flash model', () => {
  assert.equal(resolveAssistantModel(undefined), DEFAULT_GEMINI_MODEL);
  assert.equal(resolveAssistantModel(''), DEFAULT_GEMINI_MODEL);
  assert.equal(resolveAssistantModel('gemini-3.5-flash-lite'), 'gemini-3.5-flash-lite');
  assert.equal(resolveAssistantModel('invalid model/with spaces'), DEFAULT_GEMINI_MODEL);
});

test('buildAssistantSystemInstruction enforces non-fabrication and language rules', () => {
  const validated = validateAssistantPayload({
    message: 'Kohra kyu hai?',
    location: { name: 'Kota', latitude: 25.2138, longitude: 75.8648 },
    weatherContext: { temp: 14.5, visibility: 300, fogRisk: 'Moderate' },
    language: 'hi',
  });
  const instruction = buildAssistantSystemInstruction(validated.data!);
  assert.match(instruction, /Do NOT invent, guess, or fabricate live weather measurements/);
  assert.match(instruction, /Kota \(25\.2138, 75\.8648\)/);
  assert.match(instruction, /Devanagari/);
});

test('buildConversationPrompt includes session history when present', () => {
  const validated = validateAssistantPayload({
    message: 'Should I delay travel?',
    history: [
      { role: 'user', content: 'How is fog in Kota?' },
      { role: 'assistant', content: 'Visibility is 300m (Moderate Fog).' },
    ],
  });
  const prompt = buildConversationPrompt(validated.data!);
  assert.match(prompt, /How is fog in Kota\?/);
  assert.match(prompt, /Current User Question: Should I delay travel\?/);
});

test('extractInteractionText reads output_text and falls back to model_output steps', () => {
  assert.equal(extractInteractionText({ output_text: ' Clear answer ' }), 'Clear answer');
  assert.equal(
    extractInteractionText({
      steps: [
        { type: 'thought', content: [{ type: 'text', text: 'internal' }] },
        { type: 'model_output', content: [{ type: 'text', text: 'Step reply.' }] },
      ],
    }),
    'Step reply.'
  );
  assert.equal(extractInteractionText({}), '');
});

test('sanitizeWeatherContext keeps only allowlisted scalar fields and alerts', () => {
  const clean = sanitizeWeatherContext({
    temp: 12,
    humidity: 88,
    alerts: ['Dense Fog Warning', ''],
    nested: { bad: true },
  });
  assert.deepEqual(clean, {
    temp: 12,
    humidity: 88,
    alerts: 'Dense Fog Warning',
  });
});

test('mapUpstreamError maps auth, quota, timeout, and high-demand errors accurately', () => {
  assert.equal(mapUpstreamError(403, 'API_KEY_INVALID').status, 403);
  assert.equal(mapUpstreamError(429, 'RESOURCE_EXHAUSTED').status, 429);
  assert.equal(mapUpstreamError(503, 'UNAVAILABLE').status, 503);
  assert.equal(mapUpstreamError(504, 'Request timeout').status, 504);
});

test('createInMemoryRateLimiter blocks requests past limit and resets after window', () => {
  const limiter = createInMemoryRateLimiter(2, 10_000);
  assert.equal(limiter.check('ip-1', 1000).allowed, true);
  assert.equal(limiter.check('ip-1', 2000).allowed, true);
  const blocked = limiter.check('ip-1', 3000);
  assert.equal(blocked.allowed, false);
  assert.ok(blocked.retryAfterSec >= 1);
  assert.equal(limiter.check('ip-1', 12_000).allowed, true);
});
