/**
 * Reusable API Service for WinterLens AI backend integration with strict error handling
 */

export interface HealthResponse {
  status: string;
  service: string;
  timestamp: string;
}

export interface WeatherResponse {
  location: string;
  temp: number;
  humidity: number;
  feelsLike: number;
  windSpeed: number;
  visibility: number;
  condition: string;
  timestamp: string;
}

export async function fetchHealth(): Promise<HealthResponse> {
  const res = await fetch('/api/health');
  if (!res.ok) {
    throw new Error(`Backend health check failed with status ${res.status} (${res.statusText})`);
  }
  return await res.json();
}

export async function fetchWeather(locationQuery?: string): Promise<WeatherResponse> {
  const endpoint = locationQuery ? `/api/weather?location=${encodeURIComponent(locationQuery)}` : '/api/weather';
  const res = await fetch(endpoint);
  if (!res.ok) {
    throw new Error(`Weather telemetry fetch failed with status ${res.status} (${res.statusText})`);
  }
  return await res.json();
}

export async function fetchTransitAdvisory(forceRefresh = false): Promise<import('../utils/transitAdvisory').TransitAdvisoryPayload> {
  const endpoint = forceRefresh ? '/api/transit/advisory?refresh=true' : '/api/transit/advisory';
  const res = await fetch(endpoint);
  if (!res.ok) {
    throw new Error(`Transit advisory fetch failed with status ${res.status} (${res.statusText})`);
  }
  return await res.json();
}

export interface AssistantRequestPayload {
  message: string;
  location: {
    name: string;
    latitude?: number;
    longitude?: number;
  };
  weatherContext: Record<string, string | number | boolean | string[]>;
  language: 'en' | 'hi' | 'hinglish';
  history?: Array<{ role: 'user' | 'assistant'; content: string }>;
}

export interface AssistantApiResponse {
  success: boolean;
  reply?: string;
  error?: string;
}

export function getAssistantEndpoint(): string {
  const configured = (import.meta.env.VITE_ASSISTANT_API_URL || '').trim();
  if (!configured) return '/api/assistant';
  return configured;
}

export async function sendAssistantMessage(
  payload: AssistantRequestPayload,
  signal?: AbortSignal
): Promise<AssistantApiResponse> {
  const endpoint = getAssistantEndpoint();
  const res = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
    signal,
  });

  let data: AssistantApiResponse = { success: false };
  try {
    data = await res.json();
  } catch {
    data = { success: false };
  }

  if (!res.ok || !data.success || !data.reply) {
    return {
      success: false,
      error: data.error || `AI assistant request failed (HTTP ${res.status}). Please try again.`,
    };
  }

  return { success: true, reply: data.reply };
}
