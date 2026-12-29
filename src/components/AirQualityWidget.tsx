import React from 'react';
import { Wind, ShieldAlert, Activity, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { WeatherLocation } from '../data/weatherData';

interface AirQualityWidgetProps {
  location: WeatherLocation;
}

export const AirQualityWidget: React.FC<AirQualityWidgetProps> = ({ location }) => {
  // Extract or derive AQI metrics based on location and humidity
  const aqiValue = location.humidity > 90 ? 210 : location.temp < 5 ? 180 : 125;
  const pm25 = (aqiValue * 0.55).toFixed(1);
  const pm10 = (aqiValue * 0.85).toFixed(1);
  const no2 = (aqiValue * 0.28).toFixed(1);
  const o3 = '24.5';
  const so2 = '12.1';

  const getAqiStatus = (aqi: number) => {
    if (aqi > 300) return { label: 'Hazardous', color: 'text-purple-400 bg-purple-500/20 border-purple-500/40', advice: 'Emergency conditions. Avoid all outdoor physical activity.' };
    if (aqi > 200) return { label: 'Very Unhealthy', color: 'text-red-400 bg-red-500/20 border-red-500/40', advice: 'Health warning of emergency conditions. Everyone should avoid outdoor exertion.' };
    if (aqi > 150) return { label: 'Unhealthy', color: 'text-orange-400 bg-orange-500/20 border-orange-500/40', advice: 'Sensitive groups should avoid prolonged outdoor exertion. Wear N95 masks.' };
    if (aqi > 100) return { label: 'Unhealthy for Sensitive Groups', color: 'text-amber-400 bg-amber-500/20 border-amber-500/40', advice: 'Elderly and children should reduce heavy outdoor exertion.' };
    return { label: 'Moderate / Satisfactory', color: 'text-emerald-400 bg-emerald-500/20 border-emerald-500/40', advice: 'Air quality is acceptable for normal outdoor activity.' };
  };

  const status = getAqiStatus(aqiValue);

  return (
    <div className="rounded-3xl bg-slate-900/80 border border-cyan-500/30 p-6 sm:p-8 backdrop-blur-xl relative overflow-hidden shadow-2xl">
      <div className="absolute right-0 top-0 w-80 h-80 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />

      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6 relative z-10">
        <div>
          <div className="flex items-center space-x-2 text-cyan-400 text-xs font-semibold uppercase tracking-wider mb-1">
            <Activity className="w-4 h-4 animate-pulse" />
            <span>Open-Meteo & Central Pollution Control Board (CPCB) Feed</span>
          </div>
          <h3 className="text-xl sm:text-2xl font-bold text-white">
            Air Quality Index (AQI) & Pollutant Breakdown
          </h3>
        </div>

        <div className={`px-4 py-2 rounded-2xl border ${status.color} flex items-center space-x-3`}>
          <ShieldAlert className="w-5 h-5 shrink-0" />
          <div>
            <div className="text-[10px] uppercase font-semibold text-slate-400">AQI Category</div>
            <div className="text-sm font-bold">{status.label} ({aqiValue})</div>
          </div>
        </div>
      </div>

      {/* Pollutant Metrics Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-4 mb-6 relative z-10">
        <div className="bg-slate-950/60 rounded-2xl p-4 border border-slate-800">
          <div className="text-xs text-slate-400 uppercase font-medium">PM2.5</div>
          <div className="text-2xl font-black text-white mt-1">{pm25} <span className="text-xs font-normal text-slate-400">µg/m³</span></div>
          <div className="text-[10px] text-orange-400 mt-1">Fine particulate matter</div>
        </div>

        <div className="bg-slate-950/60 rounded-2xl p-4 border border-slate-800">
          <div className="text-xs text-slate-400 uppercase font-medium">PM10</div>
          <div className="text-2xl font-black text-white mt-1">{pm10} <span className="text-xs font-normal text-slate-400">µg/m³</span></div>
          <div className="text-[10px] text-amber-400 mt-1">Coarse dust particles</div>
        </div>

        <div className="bg-slate-950/60 rounded-2xl p-4 border border-slate-800">
          <div className="text-xs text-slate-400 uppercase font-medium">NO2</div>
          <div className="text-2xl font-black text-white mt-1">{no2} <span className="text-xs font-normal text-slate-400">ppb</span></div>
          <div className="text-[10px] text-cyan-400 mt-1">Nitrogen dioxide</div>
        </div>

        <div className="bg-slate-950/60 rounded-2xl p-4 border border-slate-800">
          <div className="text-xs text-slate-400 uppercase font-medium">O3 (Ozone)</div>
          <div className="text-2xl font-black text-white mt-1">{o3} <span className="text-xs font-normal text-slate-400">ppb</span></div>
          <div className="text-[10px] text-blue-400 mt-1">Ground level ozone</div>
        </div>

        <div className="bg-slate-950/60 rounded-2xl p-4 border border-slate-800 col-span-2 sm:col-span-1">
          <div className="text-xs text-slate-400 uppercase font-medium">SO2</div>
          <div className="text-2xl font-black text-white mt-1">{so2} <span className="text-xs font-normal text-slate-400">ppb</span></div>
          <div className="text-[10px] text-indigo-400 mt-1">Sulfur dioxide</div>
        </div>
      </div>

      {/* Health Advisory Banner */}
      <div className="p-4 rounded-2xl bg-cyan-500/10 border border-cyan-500/30 flex items-start space-x-3 relative z-10">
        <AlertTriangle className="w-5 h-5 text-cyan-400 shrink-0 mt-0.5" />
        <div>
          <div className="text-xs font-bold text-cyan-300 uppercase">Health Advisory & Winter Smog Warning</div>
          <div className="text-xs sm:text-sm text-slate-200 mt-0.5 leading-relaxed">
            {status.advice} Due to nocturnal temperature inversion trapping pollutants near the surface, outdoor runners and commuters should wear N95 respirators during early morning hours.
          </div>
        </div>
      </div>

    </div>
  );
};
