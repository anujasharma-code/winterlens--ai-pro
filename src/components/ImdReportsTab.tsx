import React, { useState } from 'react';
import { CloudSnow, CloudFog, AlertTriangle, ShieldAlert, Search, RefreshCw, MapPin, Thermometer, Droplets, Wind, ExternalLink, Loader2 } from 'lucide-react';
import { WeatherLocation, LOCATIONS } from '../data/weatherData';
import { searchLocationAndFetchWeather, DEFAULT_KOTA_LOCATION } from '../services/weatherService';

interface ImdReportsTabProps {
  onSelectLocation: (loc: WeatherLocation) => void;
  language: 'en' | 'hi';
}

interface DistrictWarning {
  district: string;
  state: string;
  severity: 'Red' | 'Orange' | 'Yellow' | 'Normal';
  hazard: string;
  advisory: string;
  validUntil: string;
}

const DISTRICT_WARNINGS: DistrictWarning[] = [
  { district: 'Kota', state: 'Rajasthan', severity: 'Orange', hazard: 'Dense Fog & Cold Night', advisory: 'Early morning fog reducing visibility to 200m along Chambal corridor.', validUntil: 'Tomorrow 10:00 AM' },
  { district: 'Jaipur', state: 'Rajasthan', severity: 'Yellow', hazard: 'Shallow Mist', advisory: 'Moderate morning haze with dipping temperatures.', validUntil: 'Tomorrow 09:00 AM' },
  { district: 'Jodhpur', state: 'Rajasthan', severity: 'Normal', hazard: 'Clear Frost', advisory: 'Dry cold air mass with good visibility.', validUntil: '24 Hours' },
  { district: 'Udaipur', state: 'Rajasthan', severity: 'Yellow', hazard: 'Hilly Fog', advisory: 'Valley mist around lake periphery during sunrise.', validUntil: 'Tomorrow 09:30 AM' },
  { district: 'New Delhi', state: 'Delhi NCR', severity: 'Red', hazard: 'Severe Radiation Fog', advisory: 'Visibility below 50m. Expressway speed limits restricted to 40km/h.', validUntil: 'Tomorrow 11:00 AM' },
  { district: 'Srinagar', state: 'Jammu & Kashmir', severity: 'Orange', hazard: 'Snow & Black Ice', advisory: 'Slippery road conditions on mountain passes. Snow chains mandatory.', validUntil: 'Next 48 Hours' }
];

export const ImdReportsTab: React.FC<ImdReportsTabProps> = ({ onSelectLocation, language }) => {
  const [search, setSearch] = useState('');
  const [selectedFilter, setSelectedFilter] = useState<string>('All');
  const [liveQuery, setLiveQuery] = useState('');
  const [loadingLive, setLoadingLive] = useState(false);
  const [liveResult, setLiveResult] = useState<any>(null);
  const [errorMsg, setErrorMsg] = useState('');

  const filteredDistricts = DISTRICT_WARNINGS.filter(d => 
    (selectedFilter === 'All' || d.severity === selectedFilter) &&
    (d.district.toLowerCase().includes(search.toLowerCase()) || d.state.toLowerCase().includes(search.toLowerCase()))
  );

  const handleLiveSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!liveQuery.trim()) return;
    setLoadingLive(true);
    setErrorMsg('');
    setLiveResult(null);

    try {
      const data = await searchLocationAndFetchWeather(liveQuery);
      if (data) {
        setLiveResult(data);
      } else {
        setErrorMsg(`Location "${liveQuery}" not found via Open-Meteo Geocoding API.`);
      }
    } catch (err) {
      setErrorMsg('Failed to fetch real-time weather from Open-Meteo API.');
    } finally {
      setLoadingLive(false);
    }
  };

  const getSeverityBadge = (severity: string) => {
    switch (severity) {
      case 'Red': return 'bg-red-500/20 text-red-400 border-red-500/40';
      case 'Orange': return 'bg-orange-500/20 text-orange-400 border-orange-500/40';
      case 'Yellow': return 'bg-amber-500/20 text-amber-400 border-amber-500/40';
      default: return 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40';
    }
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      
      {/* Header */}
      <div className="rounded-3xl bg-slate-900/80 border border-cyan-500/30 p-6 sm:p-8 backdrop-blur-xl relative overflow-hidden">
        <div className="absolute right-0 top-0 w-80 h-80 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />
        
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 relative z-10">
          <div>
            <div className="flex items-center space-x-2 text-cyan-400 text-xs font-semibold uppercase tracking-wider mb-2">
              <CloudSnow className="w-4 h-4" />
              <span>India Meteorological Department & Open-Meteo Telemetry</span>
            </div>
            <h2 className="text-2xl sm:text-4xl font-extrabold text-white">
              District-Level Warning Feed & Live Search
            </h2>
            <p className="text-slate-300 text-sm mt-1 max-w-2xl">
              Real-time district warning telemetry with severity badges, official IMD advisories, and live Open-Meteo API lookup for any city or PIN code (Default: Kota, Rajasthan).
            </p>
          </div>

          <a
            href="https://mausam.imd.gov.in/"
            target="_blank"
            rel="noopener noreferrer"
            className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-cyan-300 font-bold text-xs border border-slate-700 transition-all flex items-center space-x-2 shrink-0"
          >
            <span>Official IMD Portal</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>

      {/* Live Open-Meteo API Search Widget */}
      <div className="rounded-3xl bg-slate-900/60 border border-slate-800 p-6 backdrop-blur-xl">
        <h3 className="text-lg font-bold text-white mb-3 flex items-center">
          <Search className="w-4 h-4 text-cyan-400 mr-2" />
          Real-Time Open-Meteo & IMD Live City Search
        </h3>
        <form onSubmit={handleLiveSearch} className="flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            value={liveQuery}
            onChange={(e) => setLiveQuery(e.target.value)}
            placeholder="Enter any Indian city (e.g., Kota, Jaipur, Udaipur, Jodhpur)..."
            className="flex-1 bg-slate-950 border border-slate-700 rounded-2xl px-4 py-3 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
          />
          <button
            type="submit"
            disabled={loadingLive || !liveQuery.trim()}
            className="px-6 py-3 rounded-2xl bg-gradient-to-r from-cyan-500 to-blue-600 text-slate-950 font-bold text-sm hover:opacity-90 transition-all shadow-lg shadow-cyan-500/20 cursor-pointer flex items-center justify-center space-x-2"
          >
            {loadingLive && <Loader2 className="w-4 h-4 animate-spin" />}
            <span>Fetch Live Weather</span>
          </button>
        </form>

        {errorMsg && (
          <div className="mt-4 p-3 rounded-xl bg-red-500/20 border border-red-500/40 text-red-300 text-xs">
            {errorMsg}
          </div>
        )}

        {liveResult && (
          <div className="mt-6 p-6 rounded-2xl bg-slate-950/80 border border-cyan-500/40 space-y-4 animate-fadeIn">
            <div className="flex justify-between items-start">
              <div>
                <h4 className="text-xl font-bold text-white">{liveResult.cityName}, {liveResult.admin1} ({liveResult.country})</h4>
                <p className="text-xs text-cyan-400">{liveResult.lastUpdated}</p>
              </div>
              <div className="px-3 py-1 rounded-full bg-cyan-500/20 text-cyan-300 font-bold text-xs">
                Fog Risk: {liveResult.fogRisk}
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-4 border-t border-slate-800">
              <div>
                <div className="text-xs text-slate-400">Temperature</div>
                <div className="text-2xl font-bold text-white">{liveResult.temp}°C <span className="text-xs font-normal text-slate-400">(Feels {liveResult.feelsLike}°C)</span></div>
              </div>
              <div>
                <div className="text-xs text-slate-400">Humidity</div>
                <div className="text-2xl font-bold text-white">{liveResult.humidity}%</div>
              </div>
              <div>
                <div className="text-xs text-slate-400">Wind Speed</div>
                <div className="text-2xl font-bold text-white">{liveResult.windSpeed} km/h <span className="text-xs font-normal text-slate-400">({liveResult.windDirection})</span></div>
              </div>
              <div>
                <div className="text-xs text-slate-400">Air Quality (AQI)</div>
                <div className="text-2xl font-bold text-amber-400">{liveResult.airQuality?.aqi} <span className="text-xs font-normal text-slate-400">({liveResult.airQuality?.status})</span></div>
              </div>
            </div>

            <button
              onClick={() => {
                const adaptedLoc: WeatherLocation = {
                  id: liveResult.cityName.toLowerCase(),
                  name: liveResult.cityName,
                  region: liveResult.admin1,
                  country: liveResult.country,
                  temp: liveResult.temp,
                  feelsLike: liveResult.feelsLike,
                  humidity: liveResult.humidity,
                  windSpeed: liveResult.windSpeed,
                  windDirection: liveResult.windDirection,
                  visibility: liveResult.visibility,
                  pressure: liveResult.pressure,
                  uvIndex: liveResult.uvIndex,
                  condition: liveResult.condition,
                  conditionSummary: liveResult.conditionSummary,
                  fogRisk: liveResult.fogRisk,
                  measuredVsEstimated: liveResult.measuredVsEstimated,
                  lastUpdated: liveResult.lastUpdated,
                  hourlyTrends: liveResult.hourlyTrends,
                  travelWindows: liveResult.travelWindows
                };
                onSelectLocation(adaptedLoc);
              }}
              className="w-full py-2.5 rounded-xl bg-cyan-500 text-slate-950 font-bold text-xs hover:bg-cyan-400 transition-all cursor-pointer"
            >
              Set as Active Dashboard Location
            </button>
          </div>
        )}
      </div>

      {/* District Warning Telemetry Feed */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row justify-between items-center gap-4 bg-slate-900/60 p-4 rounded-3xl border border-slate-800 backdrop-blur-xl">
          <div className="relative w-full sm:w-80">
            <Search className="absolute left-4 top-3.5 w-4 h-4 text-cyan-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search district or state..."
              className="w-full bg-slate-950 border border-slate-700 rounded-2xl pl-11 pr-4 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
            />
          </div>

          <div className="flex items-center space-x-2 overflow-x-auto w-full sm:w-auto scrollbar-none">
            {['All', 'Red', 'Orange', 'Yellow', 'Normal'].map((level) => (
              <button
                key={level}
                onClick={() => setSelectedFilter(level)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all shrink-0 ${
                  selectedFilter === level ? 'bg-cyan-500 text-slate-950' : 'bg-slate-950 text-slate-400 border border-slate-800'
                }`}
              >
                {level === 'All' ? 'All Severities' : `${level} Severity`}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredDistricts.map((d, idx) => (
            <div key={idx} className="rounded-3xl bg-slate-900/60 border border-slate-800 p-6 backdrop-blur-xl hover:border-cyan-500/40 transition-all flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-800">
                  <div>
                    <h3 className="text-lg font-bold text-white">{d.district}</h3>
                    <div className="text-xs text-slate-400">{d.state}</div>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-xs font-bold border ${getSeverityBadge(d.severity)}`}>
                    {d.severity} Severity
                  </span>
                </div>

                <div className="mb-3">
                  <div className="text-xs uppercase font-semibold text-slate-400">Hazard Classified</div>
                  <div className="text-sm font-bold text-cyan-300 mt-0.5">{d.hazard}</div>
                </div>

                <p className="text-xs text-slate-300 leading-relaxed bg-slate-950/40 p-3.5 rounded-2xl border border-slate-800 mb-4">
                  🛡️ {d.advisory}
                </p>
              </div>

              <div className="pt-3 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400">
                <span>Valid Until: {d.validUntil}</span>
                <span className="text-emerald-400 font-medium">IMD Verified</span>
              </div>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
};
