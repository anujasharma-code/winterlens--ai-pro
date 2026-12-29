/**
 * Robust Client-Side Gemini Service with API Key Rotation, Caching, Queue & Debounce,
 * Retry with Backoff, and Smart Knowledge Base Fallback.
 */

export interface GeminiMessage {
  role: 'user' | 'model';
  parts: Array<{ text: string }>;
}

export interface GeminiRequestOptions {
  message: string;
  locationName?: string;
  weatherContext?: Record<string, any>;
  language?: 'en' | 'hi' | 'hinglish';
  history?: Array<{ role: 'user' | 'assistant'; content: string }>;
}

export interface GeminiResponseResult {
  success: boolean;
  reply: string;
  offlineFallback?: boolean;
}

// Built-in Travel & Weather Knowledge Base Fallback
const KNOWLEDGE_BASE_FALLBACKS: Array<{ keywords: string[]; answer: Record<string, string> }> = [
  {
    keywords: ['drive', 'highway', 'car', 'saf', 'safety', 'speed', 'fog light'],
    answer: {
      en: 'Offline Mode - Showing saved answer: Driving on highways during winter fog requires extreme caution. Reduce speed significantly, increase following distance to at least 5 seconds, use low-beam headlights and fog lamps (never high beams), and avoid sudden overtaking.',
      hi: 'Offline Mode - Showing saved answer: सर्दियों के कोहरे में हाईवे पर गाड़ी चलाते समय अत्यधिक सावधानी बरतें। गति धीमी रखें, आगे वाले वाहन से सुरक्षित दूरी बनाए रखें, लो-बीम हेडलाइट्स और फॉग लाइट्स का उपयोग करें (हाई-बीम से बचें), और अचानक ओवरटेक न करें।',
      hinglish: 'Offline Mode - Showing saved answer: Winter fog mein highway par drive karte waqt extra caution rakhein. Speed slow rakhein, safe distance maintain karein, low-beam headlights ya fog lights use karein (high beams avoid karein), aur sudden overtaking bilkul na karein.',
    },
  },
  {
    keywords: ['visibility', 'meter', '300m', '50m', 'haze', 'smog'],
    answer: {
      en: 'Offline Mode - Showing saved answer: Visibility is determined by suspended water droplets, dust, and particulate pollution trapped near the surface by nocturnal temperature inversions. Lower visibility drastically reduces driver reaction time.',
      hi: 'Offline Mode - Showing saved answer: दृश्यता (visibility) हवा में तैरती नमी, धूल और प्रदूषण के कणों पर निर्भर करती है जो रात के तापमान व्युत्क्रमण (inversion) के कारण सतह के पास फंस जाते हैं। कम दृश्यता प्रतिक्रिया समय को कम करती है.',
      hinglish: 'Offline Mode - Showing saved answer: Visibility water droplets, dust, and pollution ki wajah se kam hoti hai jo inversion ki vajah se surface ke paas trap ho jate hain. Kam visibility mein reaction time bahut kam ho jata hai.',
    },
  },
  {
    keywords: ['rain', 'barish', 'precipitation'],
    answer: {
      en: 'Offline Mode - Showing saved answer: Rainfall data is checked against live Open-Meteo telemetry. When precipitation is combined with near-freezing temperatures, watch out for slick roads and reduced braking friction.',
      hi: 'Offline Mode - Showing saved answer: बारिश के आँकड़ों की जाँच लाइव टेलीमेट्री से की जाती है। जब वर्षा और ठंडक मिलती है, तो फिसलन भरी सड़कों और कम ब्रेकिंग कर्षण (friction) के प्रति सचेत रहें।',
      hinglish: 'Offline Mode - Showing saved answer: Rainfall live weather data se track hoti hai. Jab barish aur thand milti hai toh slippery roads aur slippery braking ke liye alert rahein.',
    },
  },
  {
    keywords: ['kota', 'rajasthan'],
    answer: {
      en: 'Offline Mode - Showing saved answer: Kota features a river basin microclimate along the Chambal river, where calm winter nights frequently produce moderate radiation fog and morning mist that clears by noon.',
      hi: 'Offline Mode - Showing saved answer: कोटा में चंबल नदी बेसिन के कारण एक विशिष्ट जलवायु है, जहाँ शांत सर्दियों की रातों में अक्सर मध्यम विकिरण कोहरा और सुबह की धुंध बनती है जो दोपहर तक साफ हो जाती है।',
      hinglish: 'Offline Mode - Showing saved answer: Kota mein Chambal river basin ki wajah se winter nights mein moderate radiation fog aur morning mist banti hai jo dopahar tak clear ho jati hai.',
    },
  },
];

function getFallbackAnswer(query: string, lang: 'en' | 'hi' | 'hinglish' = 'en'): string {
  const lower = query.toLowerCase();
  for (const item of KNOWLEDGE_BASE_FALLBACKS) {
    if (item.keywords.some((kw) => lower.includes(kw))) {
      return item.answer[lang] || item.answer.en;
    }
  }
  const defaults = {
    en: 'Offline Mode - Showing saved answer: WinterLens AI operates on verified meteorological telemetry. Ensure headlights are on, maintain safe distances, and check local advisories before traveling.',
    hi: 'Offline Mode - Showing saved answer: WinterLens AI सत्यापित मौसम टेलीमेट्री पर काम करता है। यात्रा करने से पहले हेडलाइट्स चालू रखें, सुरक्षित दूरी बनाए रखें और स्थानीय सलाह की जाँच करें।',
    hinglish: 'Offline Mode - Showing saved answer: WinterLens AI verified weather telemetry par kaam karta hai. Travel karne se pehle headlights on rakhein aur local advisories check karein.',
  };
  return defaults[lang] || defaults.en;
}

export function getStoredApiKeys(): string[] {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return [];
    const raw = localStorage.getItem('winterlens_api_keys');
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        return parsed.map((k) => String(k).trim()).filter(Boolean);
      }
    }
  } catch {}

  try {
    if (typeof window === 'undefined' || !window.localStorage) return [];
    const single = localStorage.getItem('winterlens_api_token') || '';
    return single.trim() ? [single.trim()] : [];
  } catch {
    return [];
  }
}

export function saveStoredApiKeys(keys: string[]) {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    const cleaned = keys.map((k) => k.trim()).filter(Boolean);
    localStorage.setItem('winterlens_api_keys', JSON.stringify(cleaned));
  } catch {}
}

class AssistantQueue {
  private queue: Array<() => Promise<void>> = [];
  private running = false;

  public add(task: () => Promise<void>) {
    this.queue.push(task);
    this.process();
  }

  private async process() {
    if (this.running) return;
    this.running = true;
    while (this.queue.length > 0) {
      const task = this.queue.shift();
      if (task) {
        try {
          await task();
        } catch (e) {
          console.error('Queue task error:', e);
        }
        // 1.5s delay between API calls
        await new Promise((res) => setTimeout(res, 1500));
      }
    }
    this.running = false;
  }
}

const globalQueue = new AssistantQueue();

export async function askGeminiAssistant(options: GeminiRequestOptions): Promise<GeminiResponseResult> {
  const query = options.message.trim();
  const lang = options.language || 'en';
  const cacheKey = `winterlens_cache_${query.toLowerCase()}`;

  // 1. Check Caching
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      const cached = localStorage.getItem(cacheKey);
      if (cached) {
        return { success: true, reply: cached };
      }
    }
  } catch {}

  return new Promise((resolve) => {
    globalQueue.add(async () => {
      // Re-check cache inside queue execution
      try {
        if (typeof window !== 'undefined' && window.localStorage) {
          const cached = localStorage.getItem(cacheKey);
          if (cached) {
            resolve({ success: true, reply: cached });
            return;
          }
        }
      } catch {}

      const keys = getStoredApiKeys();
      const locationName = options.locationName || 'Kota';
      const weatherCtx = options.weatherContext || {};

      const systemPrompt = `You are WinterLens AI, a professional winter meteorology and fog safety expert.
Location: ${locationName}
Weather Context: ${JSON.stringify(weatherCtx)}
Language: ${lang === 'hi' ? 'Hindi (Devanagari)' : lang === 'hinglish' ? 'Hinglish (Roman Hindi)' : 'English'}
Be concise, practical, and safety-focused. Never fabricate live measurements. Plain text formatting.`;

      const userPrompt = query;
      let reply = '';
      let success = false;

      // If keys are available, try rotation with retry and backoff (2s, then 4s)
      if (keys.length > 0) {
        let keyIndex = 0;
        while (keyIndex < keys.length && !success) {
          const currentKey = keys[keyIndex];
          const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${currentKey}`;

          const requestBody = {
            contents: [
              {
                role: 'user',
                parts: [{ text: `${systemPrompt}\n\nUser Question: ${userPrompt}` }],
              },
            ],
          };

          let attempts = 0;
          while (attempts < 2 && !success) {
            attempts++;
            try {
              const res = await fetch(url, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(requestBody),
              });

              if (res.ok) {
                const data = await res.json();
                const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
                if (text && typeof text === 'string' && text.trim()) {
                  reply = text.trim();
                  success = true;
                  break;
                }
              }

              if (res.status === 429 || res.status === 503 || res.status === 403) {
                console.log('Switching key...');
                const backoffMs = attempts === 1 ? 2000 : 4000;
                await new Promise((r) => setTimeout(r, backoffMs));
              } else {
                break;
              }
            } catch (err) {
              console.log('Switching key due to network error...');
              break;
            }
          }

          if (!success) {
            console.log('Switching key...');
            keyIndex++;
          }
        }
      }

      // Smart Fallback if all keys fail or no keys configured
      if (!success) {
        const fallbackText = getFallbackAnswer(query, lang);
        reply = fallbackText;
        success = true;
      }

      // Save to cache
      try {
        if (typeof window !== 'undefined' && window.localStorage) {
          localStorage.setItem(cacheKey, reply);
        }
      } catch {}

      resolve({ success: true, reply });
    });
  });
}
