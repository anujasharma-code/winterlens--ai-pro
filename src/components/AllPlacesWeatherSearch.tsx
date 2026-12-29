import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Search,
  MapPin,
  Eye,
  Droplets,
  Wind,
  CloudRain,
  ShieldAlert,
  Plane,
  TrainFront,
  X,
  Loader2,
  AlertTriangle,
  CheckCircle2,
  Clock,
} from 'lucide-react';
import {
  mapOpenMeteoToPlaceWeather,
  type GeocodingResult,
  type PlaceWeatherResult,
} from '../utils/placeWeather';
import { formatVisibility } from '../utils/transitAdvisory';

interface AllPlacesWeatherSearchProps {
  language: 'en' | 'hi';
}

const QUICK_PLACES = ['Jaipur', 'Varanasi', 'Amritsar', 'Chandigarh', 'Manali', 'Shimla'];

const COPY = {
  en: {
    label: 'All Places Weather Search',
    placeholder: 'Search any city / village',
    searchBtn: 'Search',
    searching: 'Searching…',
    clearBtn: 'Clear',
    quickLabel: 'Quick check:',
    defaultNote: 'Kota remains your default dashboard station.',
    temp: 'Temp',
    feelsLike: 'Feels like',
    fogVis: 'Fog Visibility',
    humidity: 'Humidity',
    wind: 'Wind',
    precip: 'Precipitation',
    safetyTip: 'Winter Safety Tip',
    planes: 'Flights / Aviation',
    trains: 'Rail / Train Status',
    hourlyHeading: 'Next 16 Hours — Temp & Visibility',
    noResults: 'No matching city or village found. Try checking the spelling or adding a state name.',
    errorFetch: 'Could not reach Open-Meteo right now. Please try again.',
    retry: 'Retry',
    sourceNote: 'Live via Open-Meteo API · Free, no API key required',
    fogRisk: 'Fog Risk',
  },
  hi: {
    label: 'सभी स्थान मौसम खोज',
    placeholder: 'कोई भी शहर / गाँव खोजें',
    searchBtn: 'खोजें',
    searching: 'खोज रहा है…',
    clearBtn: 'साफ़ करें',
    quickLabel: 'त्वरित खोज:',
    defaultNote: 'कोटा आपका डिफ़ॉल्ट डैशबोर्ड स्टेशन बना हुआ है।',
    temp: 'तापमान',
    feelsLike: 'महसूस',
    fogVis: 'कोहरा दृश्यता',
    humidity: 'नमी',
    wind: 'हवा',
    precip: 'वर्षा',
    safetyTip: 'शीतकालीन सुरक्षा सुझाव',
    planes: 'उड़ान / विमान स्थिति',
    trains: 'रेल / ट्रेन स्थिति',
    hourlyHeading: 'अगले 16 घंटे — तापमान और दृश्यता',
    noResults: 'कोई मिलता-जुलता शहर या गाँव नहीं मिला। कृपया वर्तनी जांचें।',
    errorFetch: 'Open-Meteo से कनेक्ट नहीं हो सका। कृपया पुनः प्रयास करें।',
    retry: 'पुनः प्रयास करें',
    sourceNote: 'Open-Meteo API द्वारा लाइव · निःशुल्क, बिना API कुंजी',
    fogRisk: 'कोहरा जोखिम',
  },
} as const;

function getRiskClass(risk: PlaceWeatherResult['fogRisk']) {
  switch (risk) {
    case 'Extreme':
      return 'text-red-400 border-red-500/35 bg-red-500/10';
    case 'High':
      return 'text-orange-400 border-orange-500/35 bg-orange-500/10';
    case 'Moderate':
      return 'text-amber-300 border-amber-500/35 bg-amber-500/10';
    default:
      return 'text-emerald-400 border-emerald-500/35 bg-emerald-500/10';
  }
}

function getTransitLevelMeta(level: 'severe' | 'caution' | 'normal') {
  if (level === 'severe') return { text: 'text-red-400', icon: AlertTriangle };
  if (level === 'caution') return { text: 'text-amber-300', icon: Clock };
  return { text: 'text-emerald-400', icon: CheckCircle2 };
}

export const AllPlacesWeatherSearch: React.FC<AllPlacesWeatherSearchProps> = ({ language }) => {
  const copy = COPY[language];
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState<GeocodingResult[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [isGeocoding, setIsGeocoding] = useState(false);
  const [isLoadingWeather, setIsLoadingWeather] = useState(false);
  const [result, setResult] = useState<PlaceWeatherResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [lastSearchedPlace, setLastSearchedPlace] = useState<GeocodingResult | null>(null);

  const wrapperRef = useRef<HTMLDivElement>(null);
  const suppressAutocompleteRef = useRef(false);

  // Close suggestions dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Debounced autocomplete via Open-Meteo Geocoding API
  useEffect(() => {
    const trimmed = query.trim();
    if (suppressAutocompleteRef.current || trimmed.length < 2) {
      setSuggestions([]);
      setShowSuggestions(false);
      return;
    }

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setIsGeocoding(true);
      try {
        const res = await fetch(
          `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(trimmed)}&count=6&language=en&format=json`,
          { signal: controller.signal }
        );
        if (!res.ok) return;
        const data = await res.json();
        const items: GeocodingResult[] = Array.isArray(data.results) ? data.results : [];
        setSuggestions(items);
        setShowSuggestions(items.length > 0);
      } catch (err: any) {
        if (err?.name !== 'AbortError') {
          setSuggestions([]);
        }
      } finally {
        setIsGeocoding(false);
      }
    }, 280);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query]);

  const fetchWeatherForPlace = useCallback(async (place: GeocodingResult) => {
    suppressAutocompleteRef.current = true;
    setIsLoadingWeather(true);
    setError(null);
    setNotFound(false);
    setShowSuggestions(false);
    setSuggestions([]);
    setLastSearchedPlace(place);

    try {
      const url = `https://api.open-meteo.com/v1/forecast?latitude=${place.latitude}&longitude=${place.longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m,visibility&hourly=temperature_2m,visibility&timezone=auto`;
      const res = await fetch(url);
      if (!res.ok) {
        throw new Error(`Forecast request failed (${res.status})`);
      }
      const raw = await res.json();
      setResult(mapOpenMeteoToPlaceWeather(place, raw));
    } catch (err: any) {
      setError(err?.message || copy.errorFetch);
    } finally {
      setIsLoadingWeather(false);
    }
  }, [copy.errorFetch]);

  const handleSubmit = async (e?: React.FormEvent, explicitCity?: string) => {
    if (e) e.preventDefault();
    const term = (explicitCity ?? query).trim();
    if (!term) return;

    suppressAutocompleteRef.current = true;
    if (explicitCity) {
      setQuery(explicitCity);
    }

    setError(null);
    setNotFound(false);
    setShowSuggestions(false);
    setSuggestions([]);
    setIsLoadingWeather(true);

    try {
      const geoRes = await fetch(
        `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(term)}&count=1&language=en&format=json`
      );
      if (!geoRes.ok) {
        throw new Error(`Geocoding failed (${geoRes.status})`);
      }
      const geoData = await geoRes.json();
      const top: GeocodingResult | undefined = geoData?.results?.[0];
      if (!top) {
        setResult(null);
        setNotFound(true);
        setIsLoadingWeather(false);
        return;
      }
      await fetchWeatherForPlace(top);
    } catch (err: any) {
      setError(err?.message || copy.errorFetch);
      setIsLoadingWeather(false);
    }
  };

  const handleClear = () => {
    setQuery('');
    setSuggestions([]);
    setShowSuggestions(false);
    setResult(null);
    setError(null);
    setNotFound(false);
    setLastSearchedPlace(null);
  };

  const formatPlaceSubtext = (p: GeocodingResult) => {
    return [p.admin2, p.admin1, p.country].filter(Boolean).join(', ');
  };

  return (
    <section
      ref={wrapperRef}
      aria-label={copy.label}
      data-testid="all-places-search"
      className="rounded-3xl bg-slate-900/80 border border-cyan-500/25 p-4 sm:p-5 backdrop-blur-xl shadow-xl relative z-30"
    >
      {/* Search Bar Row */}
      <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-cyan-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
          <label htmlFor="all-places-input" className="sr-only">
            {copy.placeholder}
          </label>
          <input
            id="all-places-input"
            type="text"
            role="combobox"
            aria-expanded={showSuggestions && suggestions.length > 0}
            aria-controls="all-places-listbox"
            autoComplete="off"
            value={query}
            onChange={(e) => {
              suppressAutocompleteRef.current = false;
              setQuery(e.target.value);
              setNotFound(false);
            }}
            onFocus={() => {
              if (suggestions.length > 0) setShowSuggestions(true);
            }}
            onKeyDown={(e) => {
              if (e.key === 'Escape') setShowSuggestions(false);
            }}
            placeholder={copy.placeholder}
            className="w-full pl-10 pr-10 py-2.5 rounded-2xl bg-slate-950/80 border border-slate-700/80 text-sm text-white placeholder:text-slate-400 focus:outline-none focus:border-cyan-400/70 transition-colors"
          />
          {(isGeocoding || query) && (
            <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-1.5">
              {isGeocoding && <Loader2 className="w-3.5 h-3.5 text-cyan-400 animate-spin" aria-hidden="true" />}
              {query && !isGeocoding && (
                <button
                  type="button"
                  aria-label="Clear city search"
                  onClick={handleClear}
                  className="text-slate-400 hover:text-white cursor-pointer"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              )}
            </div>
          )}

          {/* Suggestions Dropdown */}
          {showSuggestions && suggestions.length > 0 && (
            <ul
              id="all-places-listbox"
              role="listbox"
              className="absolute left-0 right-0 top-full mt-2 rounded-2xl bg-slate-950 border border-slate-700 shadow-2xl overflow-hidden z-50 divide-y divide-slate-800/80"
            >
              {suggestions.map((item) => (
                <li key={item.id} role="option" aria-selected={false}>
                  <button
                    type="button"
                    onClick={() => {
                      setQuery(item.name);
                      fetchWeatherForPlace(item);
                    }}
                    className="w-full px-4 py-2.5 text-left hover:bg-slate-800/70 transition-colors flex items-center justify-between gap-3 cursor-pointer"
                  >
                    <div className="min-w-0 flex items-center gap-2.5">
                      <MapPin className="w-3.5 h-3.5 text-cyan-400 shrink-0" aria-hidden="true" />
                      <div className="min-w-0">
                        <div className="text-sm font-semibold text-white truncate">{item.name}</div>
                        <div className="text-xs text-slate-400 truncate">{formatPlaceSubtext(item)}</div>
                      </div>
                    </div>
                    <span className="text-[11px] font-mono text-slate-500 tabular-nums shrink-0">
                      {item.latitude.toFixed(2)}, {item.longitude.toFixed(2)}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <button
          type="submit"
          disabled={isLoadingWeather || query.trim().length === 0}
          className="px-5 py-2.5 rounded-2xl bg-cyan-500 hover:bg-cyan-400 disabled:opacity-50 text-slate-950 text-sm font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer flex items-center justify-center gap-2"
        >
          {isLoadingWeather && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
          <span>{isLoadingWeather ? copy.searching : copy.searchBtn}</span>
        </button>

        {result && (
          <button
            type="button"
            onClick={handleClear}
            className="px-4 py-2.5 rounded-2xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {copy.clearBtn}
          </button>
        )}
      </form>

      {/* Quick City Shortcuts */}
      <div className="flex flex-wrap items-center justify-between gap-2 mt-3">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[11px] text-slate-400 mr-1">{copy.quickLabel}</span>
          {QUICK_PLACES.map((city) => (
            <button
              key={city}
              type="button"
              onClick={() => handleSubmit(undefined, city)}
              className="px-2.5 py-1 rounded-lg bg-slate-950/70 border border-slate-800 hover:border-cyan-500/40 text-xs text-slate-300 hover:text-cyan-300 transition-colors cursor-pointer whitespace-nowrap"
            >
              {city}
            </button>
          ))}
        </div>
        <span className="text-[11px] text-slate-500">
          {copy.sourceNote} · {copy.defaultNote}
        </span>
      </div>

      {/* Loading Skeleton */}
      {isLoadingWeather && !result && (
        <div className="mt-4 pt-4 border-t border-slate-800 grid grid-cols-2 sm:grid-cols-4 gap-3 animate-pulse">
          {[0, 1, 2, 3].map((idx) => (
            <div key={idx} className="h-20 rounded-2xl bg-slate-800/50" />
          ))}
        </div>
      )}

      {/* Not Found State */}
      {notFound && !isLoadingWeather && (
        <div className="mt-4 pt-4 border-t border-slate-800 flex items-center gap-2.5 text-xs text-amber-200">
          <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" aria-hidden="true" />
          <span>{copy.noResults}</span>
        </div>
      )}

      {/* Error State */}
      {error && !isLoadingWeather && (
        <div className="mt-4 pt-4 border-t border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs text-red-300">
          <span className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-red-400 shrink-0" aria-hidden="true" />
            {copy.errorFetch}
          </span>
          {lastSearchedPlace && (
            <button
              type="button"
              onClick={() => fetchWeatherForPlace(lastSearchedPlace)}
              className="px-3 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-white font-semibold cursor-pointer"
            >
              {copy.retry}
            </button>
          )}
        </div>
      )}

      {/* Searched Place Result Card (WinterLens Dashboard Style) */}
      {result && !isLoadingWeather && (
        <div
          data-testid="searched-place-card"
          className="mt-4 pt-5 border-t border-slate-800 space-y-4"
        >
          {/* Place Header */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2 text-xs text-cyan-400">
                <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{formatPlaceSubtext(result.place) || 'Open-Meteo Location'}</span>
                <span className="text-slate-600" aria-hidden="true">·</span>
                <span className="text-slate-400 font-mono tabular-nums">
                  {result.place.latitude.toFixed(2)}°N, {result.place.longitude.toFixed(2)}°E
                </span>
              </div>
              <div className="flex flex-wrap items-baseline gap-3 mt-1">
                <h3 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                  {result.place.name}
                </h3>
                <span className="text-sm text-cyan-300 font-medium">{result.weatherLabel}</span>
                <span className={`text-xs font-semibold px-2.5 py-0.5 rounded-lg border ${getRiskClass(result.fogRisk)}`}>
                  {copy.fogRisk}: {result.fogRisk}
                </span>
              </div>
            </div>

            <div className="flex items-baseline gap-3 bg-slate-950/60 border border-slate-800 rounded-2xl px-5 py-3">
              <div className="text-3xl sm:text-4xl font-black text-white font-mono tabular-nums">
                {result.tempC}°<span className="text-cyan-400 text-xl">C</span>
              </div>
              <div className="text-xs text-slate-400">
                {copy.feelsLike} <span className="font-mono text-slate-200 tabular-nums">{result.feelsLikeC}°C</span>
              </div>
            </div>
          </div>

          {/* 4-Column Metric Grid + Precipitation */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="rounded-2xl bg-slate-950/60 border border-slate-800 p-4">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>{copy.fogVis}</span>
                <Eye className="w-4 h-4 text-cyan-400" aria-hidden="true" />
              </div>
              <div className="text-xl font-bold text-white font-mono tabular-nums mt-1">
                {formatVisibility(result.visibilityMeters)}
              </div>
            </div>

            <div className="rounded-2xl bg-slate-950/60 border border-slate-800 p-4">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>{copy.humidity}</span>
                <Droplets className="w-4 h-4 text-blue-400" aria-hidden="true" />
              </div>
              <div className="text-xl font-bold text-white font-mono tabular-nums mt-1">
                {result.humidityPct}%
              </div>
            </div>

            <div className="rounded-2xl bg-slate-950/60 border border-slate-800 p-4">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>{copy.wind}</span>
                <Wind className="w-4 h-4 text-indigo-400" aria-hidden="true" />
              </div>
              <div className="text-xl font-bold text-white font-mono tabular-nums mt-1">
                {result.windSpeedKmh} <span className="text-xs font-normal text-slate-400">km/h</span>
              </div>
            </div>

            <div className="rounded-2xl bg-slate-950/60 border border-slate-800 p-4">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>{copy.precip}</span>
                <CloudRain className="w-4 h-4 text-sky-400" aria-hidden="true" />
              </div>
              <div className="text-xl font-bold text-white font-mono tabular-nums mt-1">
                {result.precipitationMm} <span className="text-xs font-normal text-slate-400">mm</span>
              </div>
            </div>
          </div>

          {/* Winter Safety Tip + Local Planes & Train Status */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
            <div className="rounded-2xl bg-cyan-500/10 border border-cyan-500/30 p-4 flex items-start gap-3">
              <ShieldAlert className="w-5 h-5 text-cyan-400 shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <div className="text-xs font-bold text-cyan-300">{copy.safetyTip}</div>
                <p className="text-xs text-slate-200 mt-1 leading-relaxed">
                  {language === 'hi' ? result.winterSafetyTipHi : result.winterSafetyTip}
                </p>
              </div>
            </div>

            {(() => {
              const fm = getTransitLevelMeta(result.flightStatus.level);
              const FlightIcon = fm.icon;
              return (
                <div className="rounded-2xl bg-slate-950/60 border border-slate-800 p-4">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="flex items-center gap-1.5 text-slate-300 font-semibold">
                      <Plane className="w-4 h-4 text-cyan-400" aria-hidden="true" />
                      {copy.planes}
                    </span>
                    <span className={`flex items-center gap-1 font-semibold whitespace-nowrap ${fm.text}`}>
                      <FlightIcon className="w-3.5 h-3.5" aria-hidden="true" />
                      {language === 'hi' ? result.flightStatus.labelHi : result.flightStatus.label}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">
                    {language === 'hi' ? result.flightStatus.detailHi : result.flightStatus.detail}
                  </p>
                </div>
              );
            })()}

            {(() => {
              const tm = getTransitLevelMeta(result.trainStatus.level);
              const TrainIcon = tm.icon;
              return (
                <div className="rounded-2xl bg-slate-950/60 border border-slate-800 p-4">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="flex items-center gap-1.5 text-slate-300 font-semibold">
                      <TrainFront className="w-4 h-4 text-cyan-400" aria-hidden="true" />
                      {copy.trains}
                    </span>
                    <span className={`flex items-center gap-1 font-semibold whitespace-nowrap ${tm.text}`}>
                      <TrainIcon className="w-3.5 h-3.5" aria-hidden="true" />
                      {language === 'hi' ? result.trainStatus.labelHi : result.trainStatus.label}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">
                    {language === 'hi' ? result.trainStatus.detailHi : result.trainStatus.detail}
                  </p>
                </div>
              );
            })()}
          </div>

          {/* Hourly Temperature & Visibility Strip */}
          {result.hourly.length > 0 && (
            <div className="pt-2">
              <div className="text-xs font-medium text-slate-400 mb-2">{copy.hourlyHeading}</div>
              <div className="grid grid-cols-4 sm:grid-cols-8 gap-2">
                {result.hourly.map((pt) => (
                  <div
                    key={pt.timeLabel}
                    className="rounded-xl bg-slate-950/60 border border-slate-800/80 px-2.5 py-2 text-center"
                  >
                    <div className="text-[11px] font-mono text-slate-400 tabular-nums">{pt.timeLabel}</div>
                    <div className="text-sm font-bold text-white font-mono tabular-nums mt-0.5">{pt.tempC}°</div>
                    <div className="text-[11px] font-mono text-cyan-300 tabular-nums mt-0.5">
                      {formatVisibility(pt.visibilityMeters)}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
};
