import React from 'react';
import { Navigation, ShieldAlert, Clock, AlertTriangle, CheckCircle2, Sparkles, HelpCircle } from 'lucide-react';
import { WeatherLocation } from '../data/weatherData';

interface WinterWindowTabProps {
  location: WeatherLocation;
  language: 'en' | 'hi';
}

export const WinterWindowTab: React.FC<WinterWindowTabProps> = ({ location, language }) => {
  const getRiskBadge = (risk: string) => {
    switch (risk) {
      case 'Optimal': return 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40';
      case 'Caution': return 'bg-amber-500/20 text-amber-400 border-amber-500/40';
      default: return 'bg-red-500/20 text-red-400 border-red-500/40';
    }
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      
      {/* Header */}
      <div className="rounded-3xl bg-slate-900/80 border border-cyan-500/30 p-6 sm:p-8 backdrop-blur-xl relative overflow-hidden">
        <div className="absolute right-0 top-0 w-80 h-80 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />
        
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 relative z-10">
          <div>
            <div className="flex items-center space-x-2 text-cyan-400 text-xs font-semibold uppercase tracking-wider mb-2">
              <Navigation className="w-4 h-4" />
              <span>Winter Travel Decision Support</span>
            </div>
            <h2 className="text-2xl sm:text-4xl font-extrabold text-white">
              Winter Window Analysis
            </h2>
            <p className="text-slate-300 text-sm mt-1 max-w-2xl">
              Compare optimal transit windows for {location.name}. Our algorithms weigh visibility, temperature gradients, and wind shear to rank safety scores.
            </p>
          </div>

          <div className="px-4 py-3 rounded-2xl bg-slate-950/60 border border-slate-800 text-right">
            <div className="text-xs text-slate-400">Selected Location</div>
            <div className="text-sm font-bold text-cyan-300">{location.name}</div>
          </div>
        </div>
      </div>

      {/* Mandatory Safety Disclaimer */}
      <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-start space-x-3">
        <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
        <div className="text-xs sm:text-sm text-amber-200">
          <span className="font-bold">Important Safety Notice:</span> WinterLens AI provides decision-support analytics and probabilistic safety scores based on meteorological telemetry. <span className="underline">We never guarantee absolute road safety</span>. Always obey local traffic police advisories, highway patrol speed limits, and exercise personal driver caution.
        </div>
      </div>

      {/* Travel Windows Cards */}
      <div className="grid grid-cols-1 gap-4">
        {location.travelWindows.map((tw, idx) => (
          <div key={idx} className="rounded-3xl bg-slate-900/60 border border-slate-800 p-6 backdrop-blur-xl hover:border-cyan-500/40 transition-all">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-4 pb-4 border-b border-slate-800">
              <div className="flex items-center space-x-3">
                <div className="w-12 h-12 rounded-2xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400 font-bold text-lg">
                  {tw.safetyScore}%
                </div>
                <div>
                  <h3 className="text-lg font-bold text-white">{tw.window}</h3>
                  <div className="text-xs text-slate-400 flex items-center mt-0.5">
                    <Clock className="w-3.5 h-3.5 mr-1 text-slate-400" />
                    <span>Time Slot: {tw.time}</span>
                  </div>
                </div>
              </div>

              <div className={`px-3.5 py-1.5 rounded-full border text-xs font-semibold ${getRiskBadge(tw.riskLevel)}`}>
                {tw.riskLevel} Risk Window
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <div className="text-xs uppercase font-semibold text-slate-400 mb-1">Weather-Aware Recommendation</div>
                <p className="text-sm text-slate-200 leading-relaxed bg-slate-950/40 p-4 rounded-2xl border border-slate-800/80">
                  {tw.recommendation}
                </p>
              </div>

              <div>
                <div className="text-xs uppercase font-semibold text-slate-400 mb-1 flex items-center">
                  <HelpCircle className="w-3.5 h-3.5 text-cyan-400 mr-1" />
                  Uncertainty & Confidence Index
                </div>
                <p className="text-sm text-slate-300 leading-relaxed bg-slate-950/40 p-4 rounded-2xl border border-slate-800/80">
                  {tw.uncertainty}
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>

    </div>
  );
};
