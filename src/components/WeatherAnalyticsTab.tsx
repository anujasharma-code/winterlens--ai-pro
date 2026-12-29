import React, { useState } from 'react';
import { 
  BarChart3, 
  Thermometer, 
  Eye, 
  Droplets, 
  Wind, 
  TrendingUp, 
  Calendar 
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  AreaChart, 
  Area, 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  Tooltip, 
  CartesianGrid, 
  BarChart, 
  Bar 
} from 'recharts';
import { WeatherLocation } from '../data/weatherData';
import { CloudSqlHealthWidget } from './CloudSqlHealthWidget';
import { ApiHealthDiagnosticWidget } from './ApiHealthDiagnosticWidget';

interface WeatherAnalyticsTabProps {
  location: WeatherLocation;
  language: 'en' | 'hi';
}

export const WeatherAnalyticsTab: React.FC<WeatherAnalyticsTabProps> = ({ location, language }) => {
  const [metricView, setMetricView] = useState<'temp' | 'visibility' | 'humidity' | 'wind'>('temp');

  return (
    <div className="space-y-6 animate-fadeIn">
      
      {/* Header */}
      <div className="rounded-3xl bg-slate-900/80 border border-cyan-500/30 p-6 sm:p-8 backdrop-blur-xl relative overflow-hidden">
        <div className="absolute right-0 top-0 w-80 h-80 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />
        
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 relative z-10">
          <div>
            <div className="flex items-center space-x-2 text-cyan-400 text-xs font-semibold uppercase tracking-wider mb-2">
              <BarChart3 className="w-4 h-4" />
              <span>Meteorological Analytics & Telemetry</span>
            </div>
            <h2 className="text-2xl sm:text-4xl font-extrabold text-white">
              Weather Analytics & Trends
            </h2>
            <p className="text-slate-300 text-sm mt-1 max-w-2xl">
              Hourly trends and forecast comparisons for {location.name} powered by Recharts and high-precision AWS sensors.
            </p>
          </div>

          <div className="flex items-center space-x-2 bg-slate-950/60 border border-slate-800 rounded-2xl p-1.5">
            <button
              onClick={() => setMetricView('temp')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                metricView === 'temp' ? 'bg-cyan-500 text-slate-950' : 'text-slate-400 hover:text-white'
              }`}
            >
              Temperature
            </button>
            <button
              onClick={() => setMetricView('visibility')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                metricView === 'visibility' ? 'bg-cyan-500 text-slate-950' : 'text-slate-400 hover:text-white'
              }`}
            >
              Visibility
            </button>
            <button
              onClick={() => setMetricView('humidity')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                metricView === 'humidity' ? 'bg-cyan-500 text-slate-950' : 'text-slate-400 hover:text-white'
              }`}
            >
              Humidity
            </button>
            <button
              onClick={() => setMetricView('wind')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                metricView === 'wind' ? 'bg-cyan-500 text-slate-950' : 'text-slate-400 hover:text-white'
              }`}
            >
              Wind Speed
            </button>
          </div>
        </div>
      </div>

      {/* Main Chart Container */}
      <div className="rounded-3xl bg-slate-900/60 border border-slate-800 p-6 sm:p-8 backdrop-blur-xl">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-cyan-500/20 border border-cyan-400/40 flex items-center justify-center text-cyan-400">
              <TrendingUp className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-white capitalize">
                {metricView} Fluctuation Trends (24-Hour Cycle)
              </h3>
              <p className="text-xs text-slate-400">{location.name} Meteorological Station</p>
            </div>
          </div>

          <div className="text-xs font-semibold px-3 py-1 rounded-xl bg-cyan-500/10 text-cyan-300 border border-cyan-500/30">
            Live Telemetry
          </div>
        </div>

        <div className="h-80 w-full">
          <ResponsiveContainer width="100%" height="100%">
            {metricView === 'temp' ? (
              <AreaChart data={location.hourlyTrends}>
                <defs>
                  <linearGradient id="tempGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="#06b6d4" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="time" stroke="#64748b" textAnchor="end" />
                <YAxis stroke="#64748b" unit="°C" />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#020617', borderColor: '#06b6d4', borderRadius: '1rem', color: '#fff' }}
                />
                <Area type="monotone" dataKey="temp" stroke="#06b6d4" strokeWidth={3} fillOpacity={1} fill="url(#tempGradient)" />
              </AreaChart>
            ) : metricView === 'visibility' ? (
              <AreaChart data={location.hourlyTrends}>
                <defs>
                  <linearGradient id="visGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="time" stroke="#64748b" />
                <YAxis stroke="#64748b" unit="m" />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#020617', borderColor: '#3b82f6', borderRadius: '1rem', color: '#fff' }}
                />
                <Area type="monotone" dataKey="visibility" stroke="#3b82f6" strokeWidth={3} fillOpacity={1} fill="url(#visGradient)" />
              </AreaChart>
            ) : metricView === 'humidity' ? (
              <LineChart data={location.hourlyTrends}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="time" stroke="#64748b" />
                <YAxis stroke="#64748b" unit="%" />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#020617', borderColor: '#6366f1', borderRadius: '1rem', color: '#fff' }}
                />
                <Line type="monotone" dataKey="humidity" stroke="#6366f1" strokeWidth={3} dot={{ fill: '#6366f1' }} />
              </LineChart>
            ) : (
              <BarChart data={location.hourlyTrends}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="time" stroke="#64748b" />
                <YAxis stroke="#64748b" unit="km/h" />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#020617', borderColor: '#06b6d4', borderRadius: '1rem', color: '#fff' }}
                />
                <Bar dataKey="wind" fill="#06b6d4" radius={[8, 8, 0, 0]} />
              </BarChart>
            )}
          </ResponsiveContainer>
        </div>
      </div>

      {/* Secondary Analytics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        <div className="rounded-3xl bg-slate-900/60 border border-slate-800 p-6 backdrop-blur-xl">
          <div className="text-xs uppercase font-semibold text-slate-400 mb-2">Atmospheric Pressure</div>
          <div className="text-3xl font-extrabold text-white">{location.pressure} <span className="text-sm font-normal text-slate-400">hPa</span></div>
          <p className="text-xs text-slate-400 mt-2">Stable high pressure system maintaining inversion layers.</p>
        </div>

        <div className="rounded-3xl bg-slate-900/60 border border-slate-800 p-6 backdrop-blur-xl">
          <div className="text-xs uppercase font-semibold text-slate-400 mb-2">Dew Point Temperature</div>
          <div className="text-3xl font-extrabold text-cyan-400">{(location.temp - 0.5).toFixed(1)}°C</div>
          <p className="text-xs text-slate-400 mt-2">Saturated vapor pressure causing condensation.</p>
        </div>

        <div className="rounded-3xl bg-slate-900/60 border border-slate-800 p-6 backdrop-blur-xl">
          <div className="text-xs uppercase font-semibold text-slate-400 mb-2">Wind Vector</div>
          <div className="text-3xl font-extrabold text-blue-400">{location.windDirection} <span className="text-sm font-normal text-slate-400">{location.windSpeed} km/h</span></div>
          <p className="text-xs text-slate-400 mt-2">Light gentle breeze preventing mechanical clearance.</p>
        </div>

      </div>

      {/* Cloud SQL Connection Health Monitor Widget */}
      <CloudSqlHealthWidget />

      {/* Express API Health Diagnostic Widget */}
      <ApiHealthDiagnosticWidget />

    </div>
  );
};
