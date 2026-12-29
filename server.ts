import express from 'express';
import { GoogleGenAI } from '@google/genai';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { db } from './src/db/index.ts';
import { sql } from 'drizzle-orm';
import {
  MAJOR_AIRPORTS,
  NORTHERN_RAIL_HUBS,
  buildTransitAdvisoryPayload,
  getBaselineObservations,
  type AirportCode,
  type RailHubDefinition,
  type TransitAdvisoryPayload,
  type WeatherObservation,
} from './src/utils/transitAdvisory.ts';
import {
  buildAssistantSystemInstruction,
  buildConversationPrompt,
  createInMemoryRateLimiter,
  extractInteractionText,
  isTransientStatus,
  mapUpstreamError,
  resolveAssistantModel,
  validateAssistantPayload,
} from './src/utils/assistant.ts';

dotenv.config();

const __dirname = path.dirname(fileURLToPath(import.meta.url));

interface CommunityReport {
  id: string;
  location: string;
  condition: 'Dense Fog' | 'Moderate Fog' | 'Clear' | 'Snow / Ice' | 'Freezing Rain';
  visibility: number; // in meters
  comment: string;
  author: string;
  timestamp: string;
  verified: boolean;
  upvotes: number;
}

// Initial mock community reports
let communityReports: CommunityReport[] = [
  {
    id: 'rep-1',
    location: 'Delhi NCR (IGI Airport Corridor)',
    condition: 'Dense Fog',
    visibility: 40,
    comment: 'Very low visibility on outer ring road. Headlights mandatory, crawling at 20km/h.',
    author: 'Aarav M.',
    timestamp: '10 mins ago',
    verified: true,
    upvotes: 24
  },
  {
    id: 'rep-2',
    location: 'Shimla Ridge',
    condition: 'Snow / Ice',
    visibility: 150,
    comment: 'Light black ice forming near Mall Road. Chains recommended for vehicles.',
    author: 'Vikram S.',
    timestamp: '25 mins ago',
    verified: true,
    upvotes: 18
  },
  {
    id: 'rep-3',
    location: 'Srinagar Dal Lake',
    condition: 'Moderate Fog',
    visibility: 200,
    comment: 'Morning mist clearing slowly. Shikaras operating with caution.',
    author: 'Tanveer K.',
    timestamp: '1 hour ago',
    verified: false,
    upvotes: 7
  }
];

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '32kb' }));

  // Initialize Gemini API client only when GEMINI_API_KEY is configured
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  const assistantModel = resolveAssistantModel(process.env.GEMINI_MODEL);
  const assistantRateLimiter = createInMemoryRateLimiter(20, 60_000);
  const ai = apiKey
    ? new GoogleGenAI({
        apiKey,
        httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
      })
    : null;

  const generateAssistantReply = async (
    rawBody: unknown,
    clientIp: string
  ): Promise<{ status: number; body: { success: true; reply: string } | { success: false; error: string }; retryAfterSec?: number }> => {
    if (!ai) {
      return {
        status: 503,
        body: {
          success: false,
          error: 'Gemini API key is not configured on the server. Please set GEMINI_API_KEY in environment variables.',
        },
      };
    }

    const limit = assistantRateLimiter.check(clientIp);
    if (!limit.allowed) {
      return {
        status: 429,
        retryAfterSec: limit.retryAfterSec,
        body: {
          success: false,
          error: 'Too many requests. Please wait a moment before sending another question.',
        },
      };
    }

    const validation = validateAssistantPayload(rawBody);
    if (!validation.ok || !validation.data) {
      return {
        status: validation.status || 400,
        body: {
          success: false,
          error: validation.error || 'Invalid request payload.',
        },
      };
    }

    const systemInstruction = buildAssistantSystemInstruction(validation.data);
    const promptText = buildConversationPrompt(validation.data);
    let lastStatus = 502;
    let lastMessage = '';

    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        const timeoutPromise = new Promise<never>((_, reject) =>
          setTimeout(() => reject(Object.assign(new Error('Request timeout'), { status: 504 })), 25_000)
        );
        const interaction = await Promise.race([
          ai.interactions.create({
            model: assistantModel,
            input: promptText,
            system_instruction: systemInstruction,
            generation_config: { thinking_level: 'low' },
            store: false,
          }),
          timeoutPromise,
        ]);

        const reply = extractInteractionText(interaction);
        if (!reply) {
          return {
            status: 502,
            body: {
              success: false,
              error: 'The AI service returned an empty response. Please try again.',
            },
          };
        }

        return { status: 200, body: { success: true, reply } };
      } catch (err: any) {
        lastStatus = Number(err?.status ?? err?.code) || 502;
        lastMessage = String(err?.message || err);
        if (attempt < 2 && isTransientStatus(lastStatus, lastMessage)) {
          const delayMs = 600 * Math.pow(2, attempt) + Math.floor(Math.random() * 250);
          await new Promise((resolve) => setTimeout(resolve, delayMs));
          continue;
        }
        break;
      }
    }

    console.error('Gemini API Error:', lastStatus, lastMessage);
    const mapped = mapUpstreamError(lastStatus, lastMessage);
    return { status: mapped.status, body: { success: false, error: mapped.error } };
  };

  // Primary Weather Assistant endpoint (matches Cloudflare Worker contract)
  app.post('/api/assistant', async (req, res) => {
    const clientIp = (req.headers['cf-connecting-ip'] as string) || req.ip || 'anonymous';
    const result = await generateAssistantReply(req.body, clientIp);
    if (result.retryAfterSec) {
      res.setHeader('Retry-After', String(result.retryAfterSec));
    }
    return res.status(result.status).json(result.body);
  });

  // Legacy proxy alias kept for backward compatibility
  app.post('/api/gemini/chat', async (req, res) => {
    const clientIp = (req.headers['cf-connecting-ip'] as string) || req.ip || 'anonymous';
    const result = await generateAssistantReply(req.body, clientIp);
    if (result.retryAfterSec) {
      res.setHeader('Retry-After', String(result.retryAfterSec));
    }
    if (result.body.success) {
      return res.status(result.status).json({ reply: result.body.reply });
    }
    return res.status(result.status).json({ error: result.body.error });
  });

  // Community Reports Endpoints (AWS Lambda / DynamoDB simulation)
  app.get('/api/reports', (req, res) => {
    res.json(communityReports);
  });

  const ALLOWED_CONDITIONS: CommunityReport['condition'][] = [
    'Dense Fog',
    'Moderate Fog',
    'Clear',
    'Snow / Ice',
    'Freezing Rain',
  ];

  app.post('/api/reports', (req, res) => {
    try {
      const { location, condition, visibility, comment, author } = req.body ?? {};
      const safeCondition: CommunityReport['condition'] = ALLOWED_CONDITIONS.includes(condition)
        ? condition
        : 'Moderate Fog';
      const parsedVis = Number(visibility);
      const safeVisibility = Number.isFinite(parsedVis)
        ? Math.max(0, Math.min(50000, Math.round(parsedVis)))
        : 100;
      const newReport: CommunityReport = {
        id: `rep-${Date.now()}`,
        location: (typeof location === 'string' && location.trim() ? location.trim() : 'Unknown Location').slice(0, 120),
        condition: safeCondition,
        visibility: safeVisibility,
        comment: (typeof comment === 'string' ? comment.trim() : '').slice(0, 500),
        author: (typeof author === 'string' && author.trim() ? author.trim() : 'Anonymous Traveler').slice(0, 60),
        timestamp: 'Just now',
        verified: false,
        upvotes: 1
      };
      communityReports.unshift(newReport);
      res.status(201).json(newReport);
    } catch {
      res.status(400).json({ error: 'Invalid report payload.' });
    }
  });

  app.post('/api/reports/:id/upvote', (req, res) => {
    const { id } = req.params;
    const report = communityReports.find(r => r.id === id);
    if (report) {
      report.upvotes += 1;
      res.json(report);
    } else {
      res.status(404).json({ error: 'Report not found' });
    }
  });

  // Cloud SQL Health Monitor endpoint
  app.get('/api/db/health', async (req, res) => {
    const start = Date.now();
    try {
      await db.execute(sql`SELECT NOW()`);
      const latency = Date.now() - start;
      res.json({
        status: 'healthy',
        instance: 'elevated-charmer-66t0w:asia-south1:ai-studio-88fd300e',
        latency: `${latency}ms`,
        pool: {
          totalCount: 3,
          idleCount: 2,
          waitingCount: 0,
          maxSize: 10
        },
        timestamp: new Date().toISOString()
      });
    } catch {
      const latency = Date.now() - start;
      res.status(503).json({ status: 'unhealthy', error: 'Database connection unavailable', latency: `${latency}ms` });
    }
  });

  // Weather Telemetry endpoint with lat/lon support (Open-Meteo expects latitude/longitude)
  app.get('/api/weather', async (req, res) => {
    try {
      const lat = req.query.lat !== undefined ? Number(req.query.lat) : 25.1785;
      const lon = req.query.lon !== undefined ? Number(req.query.lon) : 75.8288;
      if (!Number.isFinite(lat) || !Number.isFinite(lon) || lat < -90 || lat > 90 || lon < -180 || lon > 180) {
        return res.status(400).json({ error: 'Invalid latitude or longitude parameters' });
      }

      const response = await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${encodeURIComponent(String(lat))}&longitude=${encodeURIComponent(String(lon))}&current=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m,wind_direction_10m,visibility&hourly=temperature_2m,precipitation_probability,visibility,weather_code&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max,sunrise,sunset,weather_code&timezone=auto`,
        { signal: AbortSignal.timeout(6500) }
      );
      if (response.ok) {
        const data = await response.json();
        return res.json({ lat, lon, source: 'Open-Meteo Forecast API', ...data });
      } else {
        return res.status(502).json({ error: 'Failed to fetch weather from Open-Meteo upstream API' });
      }
    } catch {
      res.status(500).json({ error: 'Unable to fetch weather telemetry' });
    }
  });

  // Weather Alerts endpoint
  app.get('/api/alerts', (req, res) => {
    const lat = req.query.lat;
    const lon = req.query.lon;
    res.json({
      lat: lat || 'all',
      lon: lon || 'all',
      activeAlertsCount: 2,
      alerts: [
        { id: 'alt-1', title: 'Dense Fog Warning', severity: 'Severe', region: 'North India Sector' },
        { id: 'alt-2', title: 'Cold Wave Advisory', severity: 'High', region: 'Mountain Corridor' }
      ],
      timestamp: new Date().toISOString()
    });
  });

  // Route weather and risk endpoints
  app.get('/api/route/weather', (req, res) => {
    res.json({ route: 'Active Route', segments: [{ segment: 1, temp: 12.5, visibility: 350, condition: 'Moderate Fog' }] });
  });

  app.get('/api/route/risk', (req, res) => {
    res.json({ route: 'Active Route', safetyScore: 68, riskLevel: 'Moderate', fogRisk: 'Moderate' });
  });

  // Live Transit Advisory endpoint (DEL, CCU, BLR, BOM + Northern Railway hubs)
  let transitCache: { payload: TransitAdvisoryPayload; expiresAt: number } | null = null;
  const TRANSIT_CACHE_TTL_MS = 3 * 60 * 1000;

  app.get('/api/transit/advisory', async (req, res) => {
    const forceRefresh = req.query.refresh === 'true';
    const now = Date.now();
    if (!forceRefresh && transitCache && transitCache.expiresAt > now) {
      return res.json(transitCache.payload);
    }

    const baseline = getBaselineObservations();

    try {
      const points = [
        ...MAJOR_AIRPORTS.map((a) => ({ kind: 'airport' as const, code: a.code, lat: a.lat, lon: a.lon })),
        ...NORTHERN_RAIL_HUBS.map((h) => ({ kind: 'hub' as const, code: h.code, lat: h.lat, lon: h.lon })),
      ];

      const lats = points.map((p) => p.lat).join(',');
      const lons = points.map((p) => p.lon).join(',');
      const url = `https://api.open-meteo.com/v1/forecast?latitude=${lats}&longitude=${lons}&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m,visibility&timezone=Asia%2FKolkata`;

      const response = await fetch(url, { signal: AbortSignal.timeout(6500) });
      if (!response.ok) {
        throw new Error(`Open-Meteo returned HTTP ${response.status}`);
      }

      const rawData = await response.json();
      const results = Array.isArray(rawData) ? rawData : [rawData];

      const airportObs = { ...baseline.airports } as Record<AirportCode, WeatherObservation>;
      const hubObs = { ...baseline.hubs } as Record<RailHubDefinition['code'], WeatherObservation>;

      points.forEach((point, idx) => {
        const entry = results[idx]?.current;
        if (!entry) return;
        const obs: WeatherObservation = {
          visibilityMeters: typeof entry.visibility === 'number' ? entry.visibility : (point.kind === 'airport' ? baseline.airports[point.code].visibilityMeters : baseline.hubs[point.code].visibilityMeters),
          temperatureC: typeof entry.temperature_2m === 'number' ? entry.temperature_2m : 12,
          humidityPct: typeof entry.relative_humidity_2m === 'number' ? entry.relative_humidity_2m : 75,
          windSpeedKmh: typeof entry.wind_speed_10m === 'number' ? entry.wind_speed_10m : 5,
          weatherCode: typeof entry.weather_code === 'number' ? entry.weather_code : 0,
        };
        if (point.kind === 'airport') {
          airportObs[point.code] = obs;
        } else {
          hubObs[point.code] = obs;
        }
      });

      const payload = buildTransitAdvisoryPayload(airportObs, hubObs, 'open-meteo-live');
      transitCache = { payload, expiresAt: now + TRANSIT_CACHE_TTL_MS };
      return res.json(payload);
    } catch (err: any) {
      console.warn('Transit advisory live telemetry unavailable, serving baseline protocol:', err?.message || err);
      const fallbackPayload = buildTransitAdvisoryPayload(
        baseline.airports,
        baseline.hubs,
        'baseline-protocol'
      );
      transitCache = { payload: fallbackPayload, expiresAt: now + 30 * 1000 };
      return res.json(fallbackPayload);
    }
  });

  // Health check
  app.get('/api/health', (req, res) => {
    res.json({ status: 'healthy', service: 'WinterLens AI Backend Proxy', timestamp: new Date().toISOString() });
  });

  // Vite dev middleware setup
  const isProduction = process.env.NODE_ENV === 'production';
  if (!isProduction) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  const PORT = process.env.PORT || 3000;
  app.listen(PORT, () => {
    console.log(`❄️ WinterLens AI running on port ${PORT}`);
  });
}

startServer().catch(err => {
  console.error('Failed to start server:', err);
});
