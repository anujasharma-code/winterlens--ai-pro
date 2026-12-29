import React, { useEffect, useRef, useState } from 'react';
import {
  Bot,
  Send,
  User,
  Globe,
  AlertCircle,
  RotateCcw,
  Trash2,
  MapPin,
  Eye,
  Thermometer,
  Wind,
  Droplets,
} from 'lucide-react';
import { WeatherLocation } from '../data/weatherData';
import { askGeminiAssistant } from '../services/geminiService';
import {
  type AssistantLanguage,
  MAX_MESSAGE_LENGTH,
  getPresetCoordinates,
} from '../utils/assistant';

interface AiAssistantTabProps {
  location: WeatherLocation;
  language: 'en' | 'hi';
}

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  isError?: boolean;
  retryPrompt?: string;
}

const buildWelcomeMessage = (location: WeatherLocation, lang: AssistantLanguage): ChatMessage => {
  const content =
    lang === 'hi'
      ? `नमस्ते! मैं WinterLens AI मौसम सहायक हूँ। अभी ${location.name} का तापमान ${location.temp}°C, दृश्यता ${location.visibility} मीटर (${location.condition}), हवा ${location.windSpeed} km/h और कोहरे का जोखिम ${location.fogRisk} है। आप कोहरा, बारिश, तापमान, अलर्ट या सुरक्षित यात्रा के बारे में पूछ सकते हैं।`
      : lang === 'hinglish'
        ? `Namaste! Main WinterLens AI Weather Assistant hoon. Abhi ${location.name} ka temp ${location.temp}°C, visibility ${location.visibility}m (${location.condition}), wind ${location.windSpeed} km/h aur fog risk ${location.fogRisk} hai. Fog, barish, alerts ya travel safety ke baare mein kuch bhi poochhein!`
        : `Hello! I'm your WinterLens AI Weather Assistant. For ${location.name}, the supplied dashboard data shows ${location.temp}°C, ${location.visibility}m visibility (${location.condition}), ${location.windSpeed} km/h wind, and ${location.fogRisk} fog risk. Ask me about fog, temperature, rainfall, wind, alerts, or travel precautions.`;

  return {
    id: `welcome-${location.id}-${lang}`,
    role: 'assistant',
    content,
    timestamp: 'Just now',
  };
};

const getSamplePrompts = (lang: AssistantLanguage): string[] => {
  if (lang === 'hi') {
    return [
      'अभी हाईवे पर गाड़ी चलाना कितना सुरक्षित है?',
      'यहाँ कोहरे का जोखिम स्तर ऐसा क्यों दिखाया जा रहा है?',
      'घना विकिरण कोहरा (Radiation Fog) कैसे बनता है?',
      'कम दृश्यता में यात्रा करते समय क्या सावधानियाँ रखें?',
    ];
  }
  if (lang === 'hinglish') {
    return [
      'Abhi highway par drive karna safe hai kya?',
      'Yahan fog risk level kyun dikhaya ja raha hai?',
      'Radiation fog aur mist mein kya difference hai?',
      'Barish ya dense fog mein travel precautions batao',
    ];
  }
  return [
    'Is it safe to drive on the highway right now?',
    'Why is this fog risk level displayed for my location?',
    'Explain how radiation fog reduces visibility',
    'What wind and rain precautions should travelers take?',
  ];
};

export const AiAssistantTab: React.FC<AiAssistantTabProps> = ({ location, language }) => {
  const [chatLang, setChatLang] = useState<AssistantLanguage>(language);
  const [messages, setMessages] = useState<ChatMessage[]>(() => [
    buildWelcomeMessage(location, language),
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const prevLocationIdRef = useRef(location.id);

  // Sync welcome context when user switches global location or language on an empty chat
  useEffect(() => {
    const locationChanged = prevLocationIdRef.current !== location.id;
    prevLocationIdRef.current = location.id;
    setMessages((prev) => {
      if (prev.length === 1 && prev[0].id.startsWith('welcome-')) {
        return [buildWelcomeMessage(location, chatLang)];
      }
      if (locationChanged) {
        return [
          ...prev,
          {
            id: `loc-${Date.now()}`,
            role: 'assistant',
            content:
              chatLang === 'hi'
                ? `स्थान बदलकर ${location.name} किया गया है (${location.temp}°C, दृश्यता ${location.visibility}m, जोखिम: ${location.fogRisk})। अगले उत्तर इस नए डेटा पर आधारित होंगे।`
                : chatLang === 'hinglish'
                  ? `Location change hokar ${location.name} ho gaya hai (${location.temp}°C, visibility ${location.visibility}m, risk: ${location.fogRisk}). Ab answers is naye data par based honge.`
                  : `Switched context to ${location.name} (${location.temp}°C, ${location.visibility}m visibility, fog risk: ${location.fogRisk}). Upcoming replies will use this data.`,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          },
        ];
      }
      return prev;
    });
  }, [location, chatLang]);

  useEffect(() => {
    scrollRef.current?.scrollTo({
      top: scrollRef.current.scrollHeight,
      behavior: 'smooth',
    });
  }, [messages, loading]);

  const handleClearChat = () => {
    setLoading(false);
    setMessages([buildWelcomeMessage(location, chatLang)]);
  };

  const buildHistoryForApi = (list: ChatMessage[]) =>
    list
      .filter((m) => !m.isError && !m.id.startsWith('welcome-') && !m.id.startsWith('loc-'))
      .slice(-10)
      .map((m) => ({ role: m.role === 'user' ? ('user' as const) : ('assistant' as const), content: m.content }));

  const handleSend = async (textToSend?: string, isRetry = false) => {
    const query = (textToSend ?? input).trim();
    if (!query || loading) return;

    const timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const historyForApi = buildHistoryForApi(messages);

    if (!isRetry) {
      const userMsg: ChatMessage = {
        id: `user-${Date.now()}`,
        role: 'user',
        content: query,
        timestamp,
      };
      setMessages((prev) => [...prev, userMsg]);
      if (!textToSend) setInput('');
    }

    setLoading(true);

    const weatherContext = {
      name: location.name,
      region: location.region,
      country: location.country,
      temp: location.temp,
      feelsLike: location.feelsLike,
      humidity: location.humidity,
      windSpeed: location.windSpeed,
      windDirection: location.windDirection,
      visibility: location.visibility,
      pressure: location.pressure,
      uvIndex: location.uvIndex,
      condition: location.condition,
      conditionSummary: location.conditionSummary,
      fogRisk: location.fogRisk,
      lastUpdated: location.lastUpdated,
      alerts: location.travelWindows
        .filter((w) => w.riskLevel !== 'Optimal')
        .map((w) => `${w.window}: ${w.riskLevel} — ${w.recommendation}`),
    };

    try {
      const result = await askGeminiAssistant({
        message: query,
        locationName: location.name,
        weatherContext,
        language: chatLang,
        history: historyForApi,
      });

      if (!result.success || !result.reply) {
        setMessages((prev) => [
          ...prev,
          {
            id: `err-${Date.now()}`,
            role: 'assistant',
            content:
              chatLang === 'hi'
                ? 'क्षमा करें, अभी उत्तर नहीं मिल सका। कृपया पुनः प्रयास करें।'
                : chatLang === 'hinglish'
                  ? 'Sorry, abhi AI response nahi mila. Please retry karein.'
                  : 'Unable to generate an AI response right now. Please try again.',
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            isError: true,
            retryPrompt: query,
          },
        ]);
        return;
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `bot-${Date.now()}`,
          role: 'assistant',
          content: result.reply,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: 'assistant',
          content:
            chatLang === 'hi'
              ? 'नेटवर्क त्रुटि के कारण एआई सर्वर से संपर्क नहीं हो सका। कृपया पुनः प्रयास करें।'
              : chatLang === 'hinglish'
                ? 'Network issue ki wajah se assistant se connect nahi ho paya. Please retry karein.'
                : 'A network error prevented reaching the AI assistant. Please try again.',
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          isError: true,
          retryPrompt: query,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const samplePrompts = getSamplePrompts(chatLang);
  const canClear = messages.length > 1 || (messages.length === 1 && !messages[0].id.startsWith('welcome-'));

  return (
    <div className="space-y-5 animate-fadeIn">
      {/* Header & Grounded Context Bar */}
      <div className="rounded-3xl bg-slate-900/80 border border-cyan-500/30 p-5 sm:p-7 backdrop-blur-xl relative overflow-hidden">
        <div className="absolute right-0 top-0 w-72 h-72 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 relative z-10">
          <div>
            <div className="flex items-center space-x-2 text-indigo-400 text-xs font-semibold uppercase tracking-wider mb-1.5">
              <Bot className="w-4 h-4" />
              <span>Gemini 1.5 Flash Weather Intelligence</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white">
              AI Weather &amp; Safety Assistant
            </h2>
            <p className="text-slate-300 text-sm mt-1 max-w-2xl">
              Grounded in your selected dashboard weather for {location.name}. Supports English, हिन्दी, and Hinglish with automatic API key rotation &amp; offline fallback.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Language Switcher */}
            <div
              className="flex items-center space-x-1 bg-slate-950/70 border border-slate-800 rounded-2xl p-1.5"
              role="group"
              aria-label="Assistant language"
            >
              <Globe className="w-3.5 h-3.5 text-cyan-400 ml-1.5 mr-0.5 shrink-0" />
              {(
                [
                  { id: 'en', label: 'English' },
                  { id: 'hi', label: 'हिन्दी' },
                  { id: 'hinglish', label: 'Hinglish' },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setChatLang(opt.id)}
                  aria-pressed={chatLang === opt.id}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    chatLang === opt.id
                      ? 'bg-cyan-500 text-slate-950'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            {/* Clear Chat Button */}
            <button
              type="button"
              onClick={handleClearChat}
              disabled={!canClear && !loading}
              className="flex items-center space-x-1.5 px-3.5 py-2 rounded-2xl bg-slate-950/70 border border-slate-800 text-xs font-semibold text-slate-300 hover:text-rose-300 hover:border-rose-500/40 disabled:opacity-40 transition-all cursor-pointer"
              title="Clear conversation history"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Clear Chat</span>
            </button>
          </div>
        </div>

        {/* Active Context Snapshot */}
        <div className="mt-5 pt-4 border-t border-slate-800/80 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-300 relative z-10">
          <span className="inline-flex items-center gap-1.5 text-cyan-300 font-semibold">
            <MapPin className="w-3.5 h-3.5" />
            {location.name}, {location.region}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Thermometer className="w-3.5 h-3.5 text-amber-400" />
            {location.temp}°C (feels {location.feelsLike}°C)
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Eye className="w-3.5 h-3.5 text-cyan-400" />
            {location.visibility}m vis
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Droplets className="w-3.5 h-3.5 text-blue-400" />
            {location.humidity}% humidity
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Wind className="w-3.5 h-3.5 text-indigo-400" />
            {location.windSpeed} km/h {location.windDirection}
          </span>
          <span className="text-slate-400">
            Risk: <strong className="text-amber-300">{location.fogRisk}</strong>
          </span>
        </div>
      </div>

      {/* Chat Container */}
      <div className="rounded-3xl bg-slate-900/60 border border-slate-800 backdrop-blur-xl flex flex-col h-[540px] sm:h-[580px] overflow-hidden">
        {/* Messages Scroll Area */}
        <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex items-start gap-2.5 sm:gap-3 ${
                msg.role === 'user' ? 'flex-row-reverse' : ''
              }`}
            >
              <div
                className={`w-9 h-9 sm:w-10 sm:h-10 rounded-2xl flex items-center justify-center shrink-0 border ${
                  msg.role === 'user'
                    ? 'bg-cyan-500/20 border-cyan-400/40 text-cyan-400'
                    : msg.isError
                      ? 'bg-rose-500/20 border-rose-500/40 text-rose-400'
                      : 'bg-indigo-500/20 border-indigo-400/40 text-indigo-400'
                }`}
              >
                {msg.role === 'user' ? (
                  <User className="w-4 h-4 sm:w-5 sm:h-5" />
                ) : msg.isError ? (
                  <AlertCircle className="w-4 h-4 sm:w-5 sm:h-5" />
                ) : (
                  <Bot className="w-4 h-4 sm:w-5 sm:h-5" />
                )}
              </div>

              <div
                className={`min-w-0 max-w-[82%] sm:max-w-[78%] rounded-3xl p-4 sm:p-5 border ${
                  msg.role === 'user'
                    ? 'bg-cyan-950/40 border-cyan-500/30 text-cyan-100 rounded-tr-none'
                    : msg.isError
                      ? 'bg-rose-950/40 border-rose-500/40 text-rose-100 rounded-tl-none'
                      : 'bg-slate-950/60 border-slate-800 text-slate-200 rounded-tl-none'
                }`}
              >
                <div className="flex items-center justify-between gap-4 text-[10px] text-slate-400 mb-2">
                  <span className="font-semibold">
                    {msg.role === 'user' ? 'You' : 'WinterLens AI'}
                  </span>
                  <span>{msg.timestamp}</span>
                </div>
                <div className="text-sm leading-relaxed whitespace-pre-wrap break-words">
                  {msg.role === 'assistant'
                    ? msg.content.replace(/[*_#`~]/g, '').replace(/\n{3,}/g, '\n\n')
                    : msg.content}
                </div>
                {msg.isError && msg.retryPrompt && (
                  <button
                    type="button"
                    onClick={() => handleSend(msg.retryPrompt, true)}
                    disabled={loading}
                    className="mt-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-500/20 border border-rose-400/40 text-xs font-semibold text-rose-200 hover:bg-rose-500/30 disabled:opacity-50 transition-all cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Retry</span>
                  </button>
                )}
              </div>
            </div>
          ))}

          {/* Typing / Loading Indicator */}
          {loading && (
            <div className="flex items-start space-x-3" role="status" aria-live="polite">
              <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-2xl bg-indigo-500/20 border border-indigo-400/40 flex items-center justify-center text-indigo-400 shrink-0">
                <Bot className="w-4 h-4 sm:w-5 sm:h-5" />
              </div>
              <div className="bg-slate-950/60 border border-slate-800 rounded-3xl rounded-tl-none px-4 py-3.5 flex items-center space-x-3">
                <span className="flex items-center space-x-1" aria-hidden="true">
                  <span className="w-2 h-2 rounded-full bg-indigo-400 animate-bounce [animation-delay:-0.3s]" />
                  <span className="w-2 h-2 rounded-full bg-cyan-400 animate-bounce [animation-delay:-0.15s]" />
                  <span className="w-2 h-2 rounded-full bg-indigo-400 animate-bounce" />
                </span>
                <span className="text-xs sm:text-sm text-slate-400">
                  {chatLang === 'hi'
                    ? 'Gemini 1.5 Flash उत्तर तैयार कर रहा है...'
                    : chatLang === 'hinglish'
                      ? 'Gemini 1.5 Flash reply bana raha hai...'
                      : 'Gemini 1.5 Flash is generating response...'}
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Quick Suggestions */}
        <div className="px-4 sm:px-6 py-3 bg-slate-950/40 border-t border-slate-800/80 flex items-center space-x-2 overflow-x-auto scrollbar-none">
          <span className="text-xs text-slate-400 shrink-0 font-medium">Suggestions:</span>
          {samplePrompts.map((prompt) => (
            <button
              key={prompt}
              type="button"
              onClick={() => handleSend(prompt)}
              disabled={loading}
              className="px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800 hover:border-cyan-500/40 text-xs text-slate-300 hover:text-cyan-300 disabled:opacity-50 transition-all shrink-0 cursor-pointer"
            >
              {prompt}
            </button>
          ))}
        </div>

        {/* Input Bar */}
        <div className="p-3 sm:p-4 bg-slate-950/80 border-t border-slate-800 flex items-center space-x-2 sm:space-x-3">
          <input
            type="text"
            value={input}
            maxLength={MAX_MESSAGE_LENGTH}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSend();
              }
            }}
            placeholder={
              chatLang === 'hi'
                ? 'कोहरा, बारिश, तापमान या सुरक्षा के बारे में पूछें...'
                : chatLang === 'hinglish'
                  ? 'Fog, barish, alert ya travel safety poochhein...'
                  : 'Ask about fog, visibility, rain, wind, alerts, or travel safety...'
            }
            aria-label="Weather assistant message"
            className="flex-1 min-w-0 bg-slate-900 border border-slate-700/80 rounded-2xl px-4 py-3 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500 transition-all"
          />
          <button
            type="button"
            onClick={() => handleSend()}
            disabled={loading || !input.trim()}
            aria-label="Send message"
            className="px-4 sm:px-6 py-3 rounded-2xl bg-gradient-to-r from-cyan-500 to-blue-600 text-slate-950 font-bold text-sm hover:opacity-90 disabled:opacity-50 transition-all flex items-center space-x-2 shadow-lg shadow-cyan-500/20 cursor-pointer shrink-0"
          >
            <span className="hidden sm:inline">Send</span>
            <Send className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
