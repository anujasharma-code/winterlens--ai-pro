import React, { useEffect, useState, useCallback, useMemo } from 'react';
import {
  Plane,
  TrainFront,
  RefreshCw,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Search,
  Eye,
  Gauge,
  X,
  LayoutGrid,
} from 'lucide-react';
import { fetchTransitAdvisory } from '../services/api';
import {
  filterTrains,
  formatDelay,
  formatVisibility,
  type AirportAdvisory,
  type AirportOpsStatus,
  type TrainAdvisory,
  type TrainOpsStatus,
  type TransitAdvisoryPayload,
} from '../utils/transitAdvisory';

interface LiveTransitAdvisoryWidgetProps {
  language: 'en' | 'hi';
}

type ViewMode = 'all' | 'airports' | 'rail';

const COPY = {
  en: {
    eyebrow: 'Live Transit Operations',
    title: 'Airport & Northern Railway Fog Advisory',
    refresh: 'Refresh',
    refreshing: 'Updating…',
    viewAll: 'All',
    viewAirports: 'Flights',
    viewRail: 'Trains',
    quickToggleLabel: 'Quick filter flights and trains',
    kpiLvp: 'Airports on LVP',
    kpiAffected: 'Affected Trains',
    kpiAvgRailDelay: 'Avg Rail Delay',
    kpiHighestImpact: 'Worst Visibility Hub',
    airportsHeading: 'Major Airports — Fog & CAT Ops',
    railHeading: 'Northern Railway — Low Visibility Status',
    visibility: 'Visibility',
    delay: 'Est. Delay',
    ilsOps: 'Approach',
    weather: 'Condition',
    wind: 'Wind',
    filterAll: 'All',
    filterDelayed: 'Delayed',
    filterRestricted: 'Speed Restricted',
    filterOnTime: 'On Time',
    searchPlaceholder: 'Search train or hub…',
    searchLabel: 'Search Northern Railway trains',
    clearFilters: 'Clear filters',
    emptyTitle: 'No matching trains found',
    emptyBody: 'Try a different train number, corridor station, or reset the active status filter.',
    errorTitle: 'Unable to load transit advisory',
    errorBody: 'The advisory service could not be reached. Please try again.',
    retry: 'Retry',
    baselineNotice: 'Live weather temporarily unreachable — showing winter fog baseline protocol estimates.',
    footnote: 'Visibility telemetry fetched from Open-Meteo. Flight & rail delay ranges are operational estimates derived from DGCA CAT-III and Northern Railway Fog-PASS speed protocols.',
    updatedAt: 'Updated',
    colTrain: 'Train',
    colCorridor: 'Critical Hub',
    colVis: 'Visibility',
    colSpeed: 'Speed Cap',
    colDelay: 'Delay',
    colStatus: 'Status',
    fogPass: 'Fog-PASS active',
    lvpActive: 'LVP active',
    onSchedule: 'On schedule',
  },
  hi: {
    eyebrow: 'लाइव परिवहन संचालन',
    title: 'हवाई अड्डे और उत्तर रेलवे कोहरा परामर्श',
    refresh: 'रिफ्रेश करें',
    refreshing: 'अपडेट हो रहा है…',
    viewAll: 'सभी',
    viewAirports: 'उड़ानें',
    viewRail: 'ट्रेनें',
    quickToggleLabel: 'उड़ानों और ट्रेनों के बीच त्वरित फ़िल्टर',
    kpiLvp: 'LVP सक्रिय हवाई अड्डे',
    kpiAffected: 'प्रभावित ट्रेनें',
    kpiAvgRailDelay: 'औसत रेल देरी',
    kpiHighestImpact: 'सबसे कम दृश्यता हब',
    airportsHeading: 'प्रमुख हवाई अड्डे — कोहरा एवं CAT संचालन',
    railHeading: 'उत्तर रेलवे — कम दृश्यता स्थिति',
    visibility: 'दृश्यता',
    delay: 'अनुमानित देरी',
    ilsOps: 'एप्रोच प्रणाली',
    weather: 'मौसम',
    wind: 'हवा',
    filterAll: 'सभी',
    filterDelayed: 'विलंबित',
    filterRestricted: 'गति सीमित',
    filterOnTime: 'समय पर',
    searchPlaceholder: 'ट्रेन नंबर, नाम या स्टेशन खोजें…',
    searchLabel: 'उत्तर रेलवे ट्रेनें खोजें',
    clearFilters: 'फ़िल्टर साफ़ करें',
    emptyTitle: 'कोई ट्रेन नहीं मिली',
    emptyBody: 'दूसरा ट्रेन नंबर या स्टेशन आज़माएँ, या सक्रिय फ़िल्टर रीसेट करें।',
    errorTitle: 'परिवहन परामर्श लोड नहीं हो सका',
    errorBody: 'परामर्श सेवा तक पहुँचा नहीं जा सका। कृपया पुनः प्रयास करें।',
    retry: 'पुनः प्रयास करें',
    baselineNotice: 'लाइव मौसम डेटा उपलब्ध नहीं — शीतकालीन कोहरा प्रोटोकॉल आधार अनुमान प्रदर्शित हैं।',
    footnote: 'दृश्यता डेटा Open-Meteo से लिया गया है। उड़ान और ट्रेन देरी DGCA CAT-III तथा उत्तर रेलवे फॉग-पास गति प्रोटोकॉल पर आधारित अनुमान हैं।',
    updatedAt: 'अपडेट',
    colTrain: 'ट्रेन',
    colCorridor: 'प्रमुख हब',
    colVis: 'दृश्यता',
    colSpeed: 'गति सीमा',
    colDelay: 'देरी',
    colStatus: 'स्थिति',
    fogPass: 'फॉग-पास सक्रिय',
    lvpActive: 'LVP सक्रिय',
    onSchedule: 'समय पर',
  },
} as const;

function getAirportStatusMeta(status: AirportOpsStatus) {
  switch (status) {
    case 'Severe Delay':
      return { text: 'text-red-400', bar: 'bg-red-500/80', surface: 'border-red-500/30', icon: AlertTriangle };
    case 'Major Delay':
      return { text: 'text-orange-400', bar: 'bg-orange-500/80', surface: 'border-orange-500/30', icon: AlertTriangle };
    case 'Moderate Delay':
    case 'Minor Delay':
      return { text: 'text-amber-300', bar: 'bg-amber-400/80', surface: 'border-amber-500/25', icon: Clock };
    default:
      return { text: 'text-emerald-400', bar: 'bg-emerald-400/80', surface: 'border-slate-800', icon: CheckCircle2 };
  }
}

function getTrainStatusMeta(status: TrainOpsStatus) {
  switch (status) {
    case 'Delayed':
      return { text: 'text-red-400', icon: AlertTriangle };
    case 'Speed Restricted':
      return { text: 'text-amber-300', icon: Clock };
    default:
      return { text: 'text-emerald-400', icon: CheckCircle2 };
  }
}

function formatUpdatedTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: false }) + ' IST';
}

const AirportCard: React.FC<{ airport: AirportAdvisory; language: 'en' | 'hi'; copy: (typeof COPY)['en'] | (typeof COPY)['hi'] }> = ({
  airport,
  language,
  copy,
}) => {
  const meta = getAirportStatusMeta(airport.status);
  const StatusIcon = meta.icon;
  const note = language === 'hi' ? airport.advisoryNoteHi : airport.advisoryNote;

  // Map visibility (0 - 3000m) to simple horizontal clarity meter
  const clarityPct = Math.max(6, Math.min(100, Math.round((airport.visibilityMeters / 3000) * 100)));

  return (
    <article
      data-testid={`airport-card-${airport.code}`}
      className={`rounded-2xl bg-slate-950/60 border ${meta.surface} p-4 flex flex-col justify-between gap-3 transition-colors hover:border-cyan-500/40`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-baseline gap-2">
            <h4 className="text-xl font-bold tracking-tight text-white font-mono">{airport.code}</h4>
            <span className="text-xs text-slate-400 truncate">{airport.city}</span>
          </div>
          <p className="text-xs text-slate-500 truncate mt-0.5">{airport.name}</p>
        </div>

        <div className={`flex items-center gap-1.5 text-xs font-semibold shrink-0 whitespace-nowrap ${meta.text}`}>
          <StatusIcon className="w-3.5 h-3.5" aria-hidden="true" />
          <span>{airport.status}</span>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-x-3 gap-y-1 pt-3 border-t border-slate-800/80">
        <div className="min-w-0">
          <div className="text-[11px] text-slate-400">{copy.visibility}</div>
          <div className="text-sm sm:text-[15px] font-bold text-white font-mono tabular-nums mt-0.5 whitespace-nowrap">
            {formatVisibility(airport.visibilityMeters)}
          </div>
        </div>
        <div className="min-w-0">
          <div className="text-[11px] text-slate-400">{copy.delay}</div>
          <div className={`text-sm sm:text-[15px] font-bold font-mono tabular-nums mt-0.5 whitespace-nowrap ${airport.avgDelayMins > 0 ? meta.text : 'text-emerald-400'}`}>
            {airport.avgDelayMins > 0 ? `${airport.avgDelayMins}–${airport.maxDelayMins}m` : '0m'}
          </div>
        </div>
        <div className="min-w-0">
          <div className="text-[11px] text-slate-400">{copy.ilsOps}</div>
          <div className="text-sm font-semibold text-cyan-300 font-mono mt-0.5 whitespace-nowrap truncate" title={airport.ilsCategory}>
            {airport.ilsCategory}
          </div>
        </div>
      </div>

      <div>
        <div className="h-1.5 w-full rounded-full bg-slate-800/90 overflow-hidden" aria-hidden="true">
          <div className={`h-full rounded-full ${meta.bar} transition-all duration-300`} style={{ width: `${clarityPct}%` }} />
        </div>
        <div className="flex items-center justify-between text-[11px] text-slate-400 mt-1.5 tabular-nums">
          <span>
            {airport.weatherLabel} · {airport.temperatureC}°C · {airport.windSpeedKmh} km/h
          </span>
          {airport.lvpActive ? (
            <span className="text-amber-300 font-medium whitespace-nowrap">{copy.lvpActive}</span>
          ) : (
            <span className="text-emerald-400 whitespace-nowrap">{copy.onSchedule}</span>
          )}
        </div>
      </div>

      <p className="text-xs text-slate-300 leading-relaxed border-t border-slate-800/70 pt-2.5">
        {note}
      </p>
    </article>
  );
};

const TrainRow: React.FC<{ train: TrainAdvisory; language: 'en' | 'hi'; copy: (typeof COPY)['en'] | (typeof COPY)['hi'] }> = ({
  train,
  language,
  copy,
}) => {
  const meta = getTrainStatusMeta(train.status);
  const StatusIcon = meta.icon;
  const note = language === 'hi' ? train.advisoryNoteHi : train.advisoryNote;

  return (
    <tr className="border-t border-slate-800/80 hover:bg-slate-800/35 transition-colors">
      <td className="py-3 pr-3 align-top">
        <div className="flex items-baseline gap-2">
          <span className="font-mono text-xs font-semibold text-cyan-300 tabular-nums">{train.number}</span>
          <span className="text-sm font-semibold text-white">{train.name}</span>
        </div>
        <div className="text-xs text-slate-400 mt-0.5">
          {train.route} · {train.division}
        </div>
      </td>
      <td className="py-3 px-3 align-top whitespace-nowrap">
        <div className="text-sm text-slate-200">{train.affectedHubName}</div>
        <div className="text-xs text-slate-500 font-mono tabular-nums">
          {train.affectedHub} · {train.temperatureC}°C
        </div>
      </td>
      <td className="py-3 px-3 align-top text-right font-mono text-sm text-white tabular-nums whitespace-nowrap">
        {formatVisibility(train.lowestVisibilityMeters)}
      </td>
      <td className="py-3 px-3 align-top text-right whitespace-nowrap">
        <div className="font-mono text-sm text-slate-200 tabular-nums">
          {train.speedCapKmh} km/h
        </div>
        {train.fogDeviceActive && (
          <div className="text-[11px] text-slate-400 mt-0.5">{copy.fogPass}</div>
        )}
      </td>
      <td className={`py-3 px-3 align-top text-right font-mono text-sm font-bold tabular-nums whitespace-nowrap ${meta.text}`}>
        {formatDelay(train.delayMins)}
      </td>
      <td className="py-3 pl-3 align-top max-w-[240px]">
        <div className={`flex items-center gap-1.5 text-xs font-semibold whitespace-nowrap ${meta.text}`}>
          <StatusIcon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>{train.status}</span>
        </div>
        <p className="text-[11px] text-slate-400 mt-0.5 leading-snug">{note}</p>
      </td>
    </tr>
  );
};

export const LiveTransitAdvisoryWidget: React.FC<LiveTransitAdvisoryWidgetProps> = ({ language }) => {
  const copy = COPY[language];
  const [data, setData] = useState<TransitAdvisoryPayload | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [viewMode, setViewMode] = useState<ViewMode>('all');
  const [trainStatusFilter, setTrainStatusFilter] = useState<'all' | TrainOpsStatus>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const loadAdvisory = useCallback(async (forceRefresh = false) => {
    if (forceRefresh) {
      setIsRefreshing(true);
    } else {
      setIsLoading(true);
    }
    setError(null);
    try {
      const payload = await fetchTransitAdvisory(forceRefresh);
      setData(payload);
    } catch (err: any) {
      setError(err?.message || 'Failed to fetch transit advisory');
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadAdvisory(false);
  }, [loadAdvisory]);

  const filteredTrains = useMemo(() => {
    if (!data) return [];
    return filterTrains(data.trains, trainStatusFilter, searchQuery);
  }, [data, trainStatusFilter, searchQuery]);

  const hasActiveFilters = trainStatusFilter !== 'all' || searchQuery.trim().length > 0;

  return (
    <section
      aria-labelledby="transit-advisory-heading"
      data-testid="live-transit-advisory"
      className="rounded-3xl bg-slate-900/80 border border-cyan-500/25 p-5 sm:p-7 backdrop-blur-xl shadow-2xl"
    >
      {/* Header Row */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-slate-800">
        <div>
          <div className="text-xs font-medium text-cyan-400 tracking-wide">
            {copy.eyebrow}
            {data && (
              <>
                <span className="mx-2 text-slate-600" aria-hidden="true">·</span>
                <span className="text-slate-400 tabular-nums">
                  {copy.updatedAt} {formatUpdatedTime(data.fetchedAt)}
                </span>
              </>
            )}
          </div>
          <h2 id="transit-advisory-heading" className="text-xl sm:text-2xl font-bold text-white tracking-tight mt-1">
            {copy.title}
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div
            role="group"
            aria-label={copy.quickToggleLabel}
            data-testid="transit-quick-filter"
            className="flex items-center gap-1 p-1 bg-slate-950/90 border border-slate-700/80 rounded-xl shadow-inner"
          >
            {([
              {
                id: 'all' as const,
                label: copy.viewAll,
                icon: LayoutGrid,
                count: data ? data.airports.length + data.trains.length : 14,
              },
              {
                id: 'airports' as const,
                label: copy.viewAirports,
                icon: Plane,
                count: data ? data.airports.length : 4,
              },
              {
                id: 'rail' as const,
                label: copy.viewRail,
                icon: TrainFront,
                count: data ? data.trains.length : 10,
              },
            ]).map((tab) => {
              const TabIcon = tab.icon;
              const isActive = viewMode === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  aria-pressed={isActive}
                  data-testid={`transit-toggle-${tab.id}`}
                  onClick={() => setViewMode(tab.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 ${
                    isActive
                      ? 'bg-cyan-500 text-slate-950 shadow-sm'
                      : 'text-slate-300 hover:text-white hover:bg-slate-800/70'
                  }`}
                >
                  <TabIcon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>{tab.label}</span>
                  <span
                    className={`font-mono text-[11px] tabular-nums ${
                      isActive ? 'text-slate-900/80' : 'text-slate-400'
                    }`}
                  >
                    {tab.count}
                  </span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => loadAdvisory(true)}
            disabled={isRefreshing || isLoading}
            className="px-3.5 py-2 rounded-xl bg-slate-950/80 border border-slate-700 text-slate-200 hover:border-cyan-500/50 hover:text-white text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-cyan-400 ${isRefreshing ? 'animate-spin' : ''}`} aria-hidden="true" />
            <span>{isRefreshing ? copy.refreshing : copy.refresh}</span>
          </button>
        </div>
      </div>

      {/* Loading State */}
      {isLoading && !data && (
        <div className="mt-6 space-y-5 animate-pulse" aria-busy="true" aria-label="Loading transit advisory">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="h-16 rounded-2xl bg-slate-800/60" />
            ))}
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="h-44 rounded-2xl bg-slate-800/50" />
            ))}
          </div>
        </div>
      )}

      {/* Error State */}
      {!isLoading && error && !data && (
        <div className="mt-6 rounded-2xl bg-red-950/30 border border-red-500/30 p-6 text-center">
          <AlertTriangle className="w-7 h-7 text-red-400 mx-auto mb-2" aria-hidden="true" />
          <h3 className="text-base font-semibold text-white">{copy.errorTitle}</h3>
          <p className="text-xs text-slate-300 mt-1">{copy.errorBody}</p>
          <button
            type="button"
            onClick={() => loadAdvisory(true)}
            className="mt-4 px-4 py-2 rounded-xl bg-cyan-500 text-slate-950 text-xs font-bold hover:bg-cyan-400 transition-colors cursor-pointer"
          >
            {copy.retry}
          </button>
        </div>
      )}

      {/* Populated Content */}
      {data && (
        <div className="mt-5 space-y-6">
          {/* Baseline Notice when upstream API failed */}
          {data.source === 'baseline-protocol' && (
            <div className="flex items-center gap-2.5 text-xs text-amber-200 bg-amber-500/10 border border-amber-500/30 rounded-xl px-3.5 py-2.5">
              <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" aria-hidden="true" />
              <span>{copy.baselineNotice}</span>
            </div>
          )}

          {/* Summary KPI Strip (Clickable Quick Switches) */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            <button
              type="button"
              onClick={() => setViewMode(viewMode === 'airports' ? 'all' : 'airports')}
              aria-pressed={viewMode === 'airports'}
              className={`text-left rounded-2xl bg-slate-950/60 border px-4 py-3 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 ${
                viewMode === 'airports'
                  ? 'border-cyan-400/70'
                  : 'border-slate-800 hover:border-cyan-500/40'
              }`}
            >
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>{copy.kpiLvp}</span>
                <Plane className="w-3.5 h-3.5 text-cyan-400/80" aria-hidden="true" />
              </div>
              <div className="text-2xl font-bold text-white font-mono tabular-nums mt-0.5">
                {data.summary.lvpAirports}
                <span className="text-sm font-normal text-slate-500"> / {data.airports.length}</span>
              </div>
            </button>
            <button
              type="button"
              onClick={() => setViewMode(viewMode === 'rail' ? 'all' : 'rail')}
              aria-pressed={viewMode === 'rail'}
              className={`text-left rounded-2xl bg-slate-950/60 border px-4 py-3 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 ${
                viewMode === 'rail'
                  ? 'border-cyan-400/70'
                  : 'border-slate-800 hover:border-cyan-500/40'
              }`}
            >
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>{copy.kpiAffected}</span>
                <TrainFront className="w-3.5 h-3.5 text-cyan-400/80" aria-hidden="true" />
              </div>
              <div className="text-2xl font-bold text-amber-300 font-mono tabular-nums mt-0.5">
                {data.summary.affectedTrains}
                <span className="text-sm font-normal text-slate-500"> / {data.trains.length}</span>
              </div>
            </button>
            <button
              type="button"
              onClick={() => setViewMode(viewMode === 'rail' ? 'all' : 'rail')}
              aria-pressed={viewMode === 'rail'}
              className={`text-left rounded-2xl bg-slate-950/60 border px-4 py-3 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 ${
                viewMode === 'rail'
                  ? 'border-cyan-400/70'
                  : 'border-slate-800 hover:border-cyan-500/40'
              }`}
            >
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>{copy.kpiAvgRailDelay}</span>
                <TrainFront className="w-3.5 h-3.5 text-slate-500" aria-hidden="true" />
              </div>
              <div className="text-2xl font-bold text-white font-mono tabular-nums mt-0.5">
                {data.summary.avgTrainDelayMins > 0 ? `+${data.summary.avgTrainDelayMins}m` : '0m'}
              </div>
            </button>
            <button
              type="button"
              onClick={() => setViewMode(viewMode === 'airports' ? 'all' : 'airports')}
              aria-pressed={viewMode === 'airports'}
              className={`text-left rounded-2xl bg-slate-950/60 border px-4 py-3 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 ${
                viewMode === 'airports'
                  ? 'border-cyan-400/70'
                  : 'border-slate-800 hover:border-cyan-500/40'
              }`}
            >
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>{copy.kpiHighestImpact}</span>
                <Plane className="w-3.5 h-3.5 text-slate-500" aria-hidden="true" />
              </div>
              <div className="text-2xl font-bold text-cyan-300 font-mono tabular-nums mt-0.5">
                {data.summary.worstAirportCode}
              </div>
            </button>
          </div>

          {/* Major Airports Grid */}
          {(viewMode === 'all' || viewMode === 'airports') && (
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-sm font-semibold text-white">
                <Plane className="w-4 h-4 text-cyan-400" aria-hidden="true" />
                <h3>{copy.airportsHeading}</h3>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
                {data.airports.map((airport) => (
                  <AirportCard key={airport.code} airport={airport} language={language} copy={copy} />
                ))}
              </div>
            </div>
          )}

          {/* Northern Railway Table */}
          {(viewMode === 'all' || viewMode === 'rail') && (
            <div className="space-y-3 pt-2">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-sm font-semibold text-white">
                  <TrainFront className="w-4 h-4 text-cyan-400" aria-hidden="true" />
                  <h3>{copy.railHeading}</h3>
                  <span className="text-xs font-mono text-slate-400 tabular-nums">
                    ({filteredTrains.length})
                  </span>
                </div>

                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                  {/* Status Filter */}
                  <div
                    role="group"
                    aria-label="Filter trains by status"
                    className="flex items-center gap-1 p-1 bg-slate-950/80 border border-slate-800 rounded-xl overflow-x-auto"
                  >
                    {([
                      { id: 'all', label: copy.filterAll },
                      { id: 'Delayed', label: copy.filterDelayed },
                      { id: 'Speed Restricted', label: copy.filterRestricted },
                      { id: 'On Time', label: copy.filterOnTime },
                    ] as const).map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        aria-pressed={trainStatusFilter === opt.id}
                        onClick={() => setTrainStatusFilter(opt.id)}
                        className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 ${
                          trainStatusFilter === opt.id
                            ? 'bg-slate-800 text-cyan-300'
                            : 'text-slate-400 hover:text-white'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>

                  {/* Search Input */}
                  <div className="relative min-w-[230px]">
                    <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
                    <label htmlFor="nr-train-search" className="sr-only">
                      {copy.searchLabel}
                    </label>
                    <input
                      id="nr-train-search"
                      type="search"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder={copy.searchPlaceholder}
                      className="w-full pl-8 pr-8 py-1.5 rounded-xl bg-slate-950/80 border border-slate-800 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-cyan-500/60"
                    />
                    {searchQuery && (
                      <button
                        type="button"
                        aria-label="Clear search"
                        onClick={() => setSearchQuery('')}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {filteredTrains.length === 0 ? (
                <div className="rounded-2xl bg-slate-950/50 border border-slate-800 p-8 text-center">
                  <Eye className="w-6 h-6 text-slate-500 mx-auto mb-2" aria-hidden="true" />
                  <h4 className="text-sm font-semibold text-white">{copy.emptyTitle}</h4>
                  <p className="text-xs text-slate-400 mt-1">{copy.emptyBody}</p>
                  {hasActiveFilters && (
                    <button
                      type="button"
                      onClick={() => {
                        setTrainStatusFilter('all');
                        setSearchQuery('');
                      }}
                      className="mt-4 px-3.5 py-1.5 rounded-xl bg-cyan-500/15 border border-cyan-500/40 text-cyan-300 text-xs font-semibold hover:bg-cyan-500/25 transition-colors cursor-pointer"
                    >
                      {copy.clearFilters}
                    </button>
                  )}
                </div>
              ) : (
                <>
                  {/* Desktop Table */}
                  <div className="hidden md:block rounded-2xl bg-slate-950/50 border border-slate-800 px-4 overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="text-[11px] font-semibold text-slate-400">
                          <th scope="col" className="py-3 pr-3">{copy.colTrain}</th>
                          <th scope="col" className="py-3 px-3">{copy.colCorridor}</th>
                          <th scope="col" className="py-3 px-3 text-right">{copy.colVis}</th>
                          <th scope="col" className="py-3 px-3 text-right">{copy.colSpeed}</th>
                          <th scope="col" className="py-3 px-3 text-right">{copy.colDelay}</th>
                          <th scope="col" className="py-3 pl-3">{copy.colStatus}</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredTrains.map((train) => (
                          <TrainRow key={train.number} train={train} language={language} copy={copy} />
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {/* Mobile Stacked List */}
                  <div className="md:hidden space-y-2.5">
                    {filteredTrains.map((train) => {
                      const meta = getTrainStatusMeta(train.status);
                      const StatusIcon = meta.icon;
                      const note = language === 'hi' ? train.advisoryNoteHi : train.advisoryNote;
                      return (
                        <div
                          key={train.number}
                          className="rounded-2xl bg-slate-950/60 border border-slate-800 p-3.5 space-y-2"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <div className="flex items-baseline gap-2 flex-wrap">
                                <span className="font-mono text-xs font-semibold text-cyan-300 tabular-nums">{train.number}</span>
                                <span className="text-sm font-semibold text-white">{train.name}</span>
                              </div>
                              <div className="text-xs text-slate-400 mt-0.5">
                                {train.route} · {train.affectedHubName}
                              </div>
                            </div>
                            <span className={`font-mono text-sm font-bold tabular-nums whitespace-nowrap ${meta.text}`}>
                              {formatDelay(train.delayMins)}
                            </span>
                          </div>

                          <div className="flex items-center justify-between text-xs text-slate-300 pt-2 border-t border-slate-800/80 tabular-nums">
                            <span className="flex items-center gap-1">
                              <Eye className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
                              {formatVisibility(train.lowestVisibilityMeters)}
                            </span>
                            <span className="flex items-center gap-1">
                              <Gauge className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
                              {train.speedCapKmh} km/h
                            </span>
                            <span className={`flex items-center gap-1 font-semibold ${meta.text}`}>
                              <StatusIcon className="w-3.5 h-3.5" aria-hidden="true" />
                              {train.status}
                            </span>
                          </div>
                          <p className="text-xs text-slate-400 leading-snug">{note}</p>
                        </div>
                      );
                    })}
                  </div>
                </>
              )}
            </div>
          )}

          {/* Data Attribution Footnote */}
          <p className="text-[11px] text-slate-500 pt-2 border-t border-slate-800/70 leading-relaxed">
            {copy.footnote}
          </p>
        </div>
      )}
    </section>
  );
};
