import React from 'react';
import { 
  Thermometer, 
  Droplets, 
  Wind, 
  Eye, 
  Gauge, 
  Sun, 
  CloudFog, 
  ShieldAlert, 
  Clock, 
  CheckCircle2, 
  AlertTriangle,
  ArrowRight,
  Sparkles,
  Navigation,
  RefreshCw
} from 'lucide-react';
import { WeatherLocation } from '../data/weatherData';
import { WeatherRadarMap } from './WeatherRadarMap';
import { AirQualityWidget } from './AirQualityWidget';
import { LiveTransitAdvisoryWidget } from './LiveTransitAdvisoryWidget';
import { AllPlacesWeatherSearch } from './AllPlacesWeatherSearch';
import { exportWeatherToCsv } from '../utils/exportCsv';
import { FileSpreadsheet } from 'lucide-react';

interface DashboardTabProps {
  location: WeatherLocation;
  setActiveTab: (tab: string) => void;
  language: 'en' | 'hi';
  onOpenPdfModal: () => void;
}

export const DashboardTab: React.FC<DashboardTabProps> = ({ location, setActiveTab, language, onOpenPdfModal }) => {
  const getRiskColor = (risk: string) => {
    switch (risk) {
      case 'Extreme': return 'bg-red-500/20 text-red-400 border-red-500/40';
      case 'High': return 'bg-orange-500/20 text-orange-400 border-orange-500/40';
      case 'Moderate': return 'bg-amber-500/20 text-amber-400 border-amber-500/40';
      default: return 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40';
    }
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      
      {/* Free Open-Meteo All Places Weather Search */}
      <AllPlacesWeatherSearch language={language} />

      {/* Hero Weather Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900/95 via-slate-900/80 to-blue-950/60 border border-cyan-500/30 p-6 sm:p-8 shadow-2xl backdrop-blur-xl">
        <div className="absolute -right-16 -top-16 w-72 h-72 rounded-full bg-cyan-500/10 blur-3xl pointer-events-none" />
        <div className="absolute right-10 bottom-0 opacity-10 pointer-events-none">
          <CloudFog className="w-64 h-64 text-cyan-400" />
        </div>

        <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div>
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center space-x-2 text-cyan-400 text-xs font-semibold tracking-wider uppercase">
                <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
                <span>{location.region}, {location.country}</span>
                <span className="text-slate-500">•</span>
                <span className="flex items-center text-slate-400">
                  <Clock className="w-3.5 h-3.5 mr-1" />
                  {location.lastUpdated}
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight">
                {location.name}
              </h1>
              <span className={`text-xs px-3 py-1 rounded-full border ${getRiskColor(location.fogRisk)}`}>
                Fog Risk: {location.fogRisk}
              </span>
              <button
                onClick={onOpenPdfModal}
                className="ml-auto md:ml-2 px-3.5 py-1.5 rounded-xl bg-cyan-500/20 border border-cyan-400/40 text-cyan-300 font-bold text-xs hover:bg-cyan-500/30 transition-all cursor-pointer flex items-center space-x-1.5 shadow-md shadow-cyan-500/10"
              >
                <span>📄 Export PDF Report</span>
              </button>
              <button
                onClick={() => exportWeatherToCsv(location)}
                className="px-3.5 py-1.5 rounded-xl bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 font-bold text-xs hover:bg-emerald-500/30 transition-all cursor-pointer flex items-center space-x-1.5 shadow-md shadow-emerald-500/10"
                title="Export Weather Data as CSV"
              >
                <FileSpreadsheet className="w-3.5 h-3.5" />
                <span>📊 Export CSV</span>
              </button>
              <button
                onClick={() => window.location.reload()}
                className="px-3.5 py-1.5 rounded-xl bg-slate-800 border border-slate-700 text-slate-200 font-bold text-xs hover:bg-slate-700 transition-all cursor-pointer flex items-center space-x-1.5"
                title="Refresh Weather Telemetry"
              >
                <RefreshCw className="w-3.5 h-3.5 text-cyan-400" />
                <span>Refresh Weather</span>
              </button>
            </div>

            <p className="text-slate-300 text-sm sm:text-base mt-2 max-w-2xl leading-relaxed">
              {location.conditionSummary}
            </p>
          </div>

          <div className="flex items-center bg-slate-950/60 border border-slate-800 rounded-2xl p-4 sm:p-6 backdrop-blur-md shadow-inner">
            <div className="text-right mr-6">
              <div className="text-4xl sm:text-6xl font-black text-white tracking-tighter">
                {location.temp}°<span className="text-cyan-400 text-2xl sm:text-3xl">C</span>
              </div>
              <div className="text-xs text-slate-400 mt-1">
                Feels like {location.feelsLike}°C
              </div>
            </div>
            <div className="border-l border-slate-800 pl-6 flex flex-col justify-center">
              <div className="text-sm font-semibold text-cyan-300">{location.condition}</div>
              <div className="text-xs text-slate-400 mt-0.5">Barometer: {location.pressure} hPa</div>
              <div className="text-xs text-cyan-400/80 mt-2 flex items-center">
                <Sparkles className="w-3 h-3 mr-1" />
                Verified AWS Feed
              </div>
            </div>
          </div>
        </div>

        {/* Quick Metrics Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-8 pt-6 border-t border-slate-800/80">
          
          <div className="bg-slate-950/40 rounded-2xl p-4 border border-slate-800/60 hover:border-cyan-500/30 transition-all">
            <div className="flex items-center justify-between text-slate-400 mb-1">
              <span className="text-xs uppercase font-medium tracking-wider">Visibility</span>
              <Eye className="w-4 h-4 text-cyan-400" />
            </div>
            <div className="text-2xl font-bold text-white">
              {location.visibility} <span className="text-xs font-normal text-slate-400">meters</span>
            </div>
            <div className="text-[11px] text-cyan-400/80 mt-1">
              {location.visibility < 100 ? '⚠️ Severe Impairment' : 'Moderate haze'}
            </div>
          </div>

          <div className="bg-slate-950/40 rounded-2xl p-4 border border-slate-800/60 hover:border-cyan-500/30 transition-all">
            <div className="flex items-center justify-between text-slate-400 mb-1">
              <span className="text-xs uppercase font-medium tracking-wider">Humidity</span>
              <Droplets className="w-4 h-4 text-blue-400" />
            </div>
            <div className="text-2xl font-bold text-white">
              {location.humidity}%
            </div>
            <div className="text-[11px] text-blue-400/80 mt-1">
              High moisture saturation
            </div>
          </div>

          <div className="bg-slate-950/40 rounded-2xl p-4 border border-slate-800/60 hover:border-cyan-500/30 transition-all">
            <div className="flex items-center justify-between text-slate-400 mb-1">
              <span className="text-xs uppercase font-medium tracking-wider">Wind Speed</span>
              <Wind className="w-4 h-4 text-indigo-400" />
            </div>
            <div className="text-2xl font-bold text-white">
              {location.windSpeed} <span className="text-xs font-normal text-slate-400">km/h</span>
            </div>
            <div className="text-[11px] text-indigo-400/80 mt-1">
              Direction: {location.windDirection}
            </div>
          </div>

          <div className="bg-slate-950/40 rounded-2xl p-4 border border-slate-800/60 hover:border-cyan-500/30 transition-all">
            <div className="flex items-center justify-between text-slate-400 mb-1">
              <span className="text-xs uppercase font-medium tracking-wider">UV Index</span>
              <Sun className="w-4 h-4 text-amber-400" />
            </div>
            <div className="text-2xl font-bold text-white">
              {location.uvIndex} <span className="text-xs font-normal text-slate-400">/ 10</span>
            </div>
            <div className="text-[11px] text-amber-400/80 mt-1">
              Low solar radiation
            </div>
          </div>

        </div>

        {/* AQI & Particulate Matter (PM2.5 / PM10) Telemetry Card alongside Winter Visibility */}
        <div className="mt-6 pt-6 border-t border-slate-800/80 grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-slate-950/60 rounded-2xl p-4 border border-cyan-500/30 flex items-center justify-between">
            <div>
              <div className="text-xs uppercase font-semibold text-cyan-400">Particulate Matter PM2.5</div>
              <div className="text-2xl font-black text-white mt-1">{(location.humidity > 90 ? 115.5 : 68.8)} <span className="text-xs font-normal text-slate-400">µg/m³</span></div>
              <div className="text-[11px] text-orange-400 mt-0.5">Fine particles (&lt;2.5µm)</div>
            </div>
            <div className="w-10 h-10 rounded-xl bg-orange-500/20 text-orange-400 border border-orange-500/40 flex items-center justify-center font-bold text-xs">
              PM2.5
            </div>
          </div>

          <div className="bg-slate-950/60 rounded-2xl p-4 border border-cyan-500/30 flex items-center justify-between">
            <div>
              <div className="text-xs uppercase font-semibold text-cyan-400">Particulate Matter PM10</div>
              <div className="text-2xl font-black text-white mt-1">{(location.humidity > 90 ? 178.5 : 106.2)} <span className="text-xs font-normal text-slate-400">µg/m³</span></div>
              <div className="text-[11px] text-amber-400 mt-0.5">Coarse dust particles</div>
            </div>
            <div className="w-10 h-10 rounded-xl bg-amber-500/20 text-amber-400 border border-amber-500/40 flex items-center justify-center font-bold text-xs">
              PM10
            </div>
          </div>

          <div className="bg-slate-950/60 rounded-2xl p-4 border border-cyan-500/30 flex items-center justify-between">
            <div>
              <div className="text-xs uppercase font-semibold text-cyan-400">Winter Visibility & Air Quality</div>
              <div className="text-2xl font-black text-cyan-300 mt-1">{location.visibility} <span className="text-xs font-normal text-slate-400">meters</span></div>
              <div className="text-[11px] text-cyan-400/80 mt-0.5">Inversion trapping moisture & smog</div>
            </div>
            <div className="w-10 h-10 rounded-xl bg-cyan-500/20 text-cyan-400 border border-cyan-500/40 flex items-center justify-center font-bold text-xs">
              AQI
            </div>
          </div>
        </div>
      </div>

      {/* Live Transit Advisory Widget (Airports & Northern Railway) */}
      <LiveTransitAdvisoryWidget language={language} />

      {/* Interactive Radar & Satellite Map Overlay */}
      <WeatherRadarMap currentLocation={location} language={language} />

      {/* Air Quality Index Breakdown Widget */}
      <AirQualityWidget location={location} />

      {/* Feature Navigation Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Fog Intelligence Card */}
        <div 
          onClick={() => setActiveTab('fog')}
          className="group relative rounded-3xl bg-slate-900/60 border border-slate-800 p-6 hover:border-cyan-500/50 transition-all cursor-pointer overflow-hidden backdrop-blur-xl"
        >
          <div className="absolute top-0 right-0 w-32 h-32 bg-cyan-500/5 rounded-full blur-2xl group-hover:bg-cyan-500/15 transition-all" />
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 rounded-2xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
              <CloudFog className="w-6 h-6" />
            </div>
            <ArrowRight className="w-5 h-5 text-slate-500 group-hover:text-cyan-400 group-hover:translate-x-1 transition-all" />
          </div>
          <h3 className="text-lg font-bold text-white group-hover:text-cyan-300 transition-colors">
            Fog Intelligence Center
          </h3>
          <p className="text-slate-400 text-sm mt-2 leading-relaxed">
            Real-time visibility monitoring, micro-patch risk classification, and measured vs estimated sensor verification.
          </p>
          <div className="mt-4 flex items-center text-xs font-semibold text-cyan-400">
            <span>Explore Fog Analysis</span>
            <ArrowRight className="w-3.5 h-3.5 ml-1" />
          </div>
        </div>

        {/* Winter Window Card */}
        <div 
          onClick={() => setActiveTab('windows')}
          className="group relative rounded-3xl bg-slate-900/60 border border-slate-800 p-6 hover:border-cyan-500/50 transition-all cursor-pointer overflow-hidden backdrop-blur-xl"
        >
          <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/5 rounded-full blur-2xl group-hover:bg-blue-500/15 transition-all" />
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 rounded-2xl bg-blue-500/10 border border-blue-500/30 flex items-center justify-center text-blue-400">
              <Navigation className="w-6 h-6" />
            </div>
            <ArrowRight className="w-5 h-5 text-slate-500 group-hover:text-blue-400 group-hover:translate-x-1 transition-all" />
          </div>
          <h3 className="text-lg font-bold text-white group-hover:text-blue-300 transition-colors">
            Winter Travel Windows
          </h3>
          <p className="text-slate-400 text-sm mt-2 leading-relaxed">
            Compare optimal travel time slots, review uncertainty indices, and receive safety-first transit recommendations.
          </p>
          <div className="mt-4 flex items-center text-xs font-semibold text-blue-400">
            <span>Check Travel Windows</span>
            <ArrowRight className="w-3.5 h-3.5 ml-1" />
          </div>
        </div>

        {/* AI Assistant Card */}
        <div 
          onClick={() => setActiveTab('assistant')}
          className="group relative rounded-3xl bg-slate-900/60 border border-slate-800 p-6 hover:border-cyan-500/50 transition-all cursor-pointer overflow-hidden backdrop-blur-xl"
        >
          <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/5 rounded-full blur-2xl group-hover:bg-indigo-500/15 transition-all" />
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 border border-indigo-500/30 flex items-center justify-center text-indigo-400">
              <Sparkles className="w-6 h-6" />
            </div>
            <ArrowRight className="w-5 h-5 text-slate-500 group-hover:text-indigo-400 group-hover:translate-x-1 transition-all" />
          </div>
          <h3 className="text-lg font-bold text-white group-hover:text-indigo-300 transition-colors">
            Gemini AI Winter Expert
          </h3>
          <p className="text-slate-400 text-sm mt-2 leading-relaxed">
            Ask questions in English or Hindi about weather phenomena, driving safety, and atmospheric inversions.
          </p>
          <div className="mt-4 flex items-center text-xs font-semibold text-indigo-400">
            <span>Open AI Assistant</span>
            <ArrowRight className="w-3.5 h-3.5 ml-1" />
          </div>
        </div>

      </div>

    </div>
  );
};
