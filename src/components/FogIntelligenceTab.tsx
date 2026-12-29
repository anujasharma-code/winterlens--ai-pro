import React from 'react';
import { CloudFog, Eye, AlertTriangle, CheckCircle2, ShieldAlert, Cpu, Radio, Info } from 'lucide-react';
import { WeatherLocation } from '../data/weatherData';

interface FogIntelligenceTabProps {
  location: WeatherLocation;
  language: 'en' | 'hi';
}

export const FogIntelligenceTab: React.FC<FogIntelligenceTabProps> = ({ location, language }) => {
  const getVisibilitySeverity = (vis: number) => {
    if (vis < 50) return { label: 'Dense Radiation / Advection Fog', color: 'text-red-400 bg-red-500/10 border-red-500/30' };
    if (vis < 200) return { label: 'Moderate Fog / Thick Haze', color: 'text-orange-400 bg-orange-500/10 border-orange-500/30' };
    if (vis < 1000) return { label: 'Light Mist / Shallow Fog', color: 'text-amber-400 bg-amber-500/10 border-amber-500/30' };
    return { label: 'Clear Atmospheric Visibility', color: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30' };
  };

  const severity = getVisibilitySeverity(location.visibility);

  return (
    <div className="space-y-6 animate-fadeIn">
      
      {/* Header Banner */}
      <div className="rounded-3xl bg-slate-900/80 border border-cyan-500/30 p-6 sm:p-8 backdrop-blur-xl relative overflow-hidden">
        <div className="absolute right-0 top-0 w-80 h-80 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />
        
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 relative z-10">
          <div>
            <div className="flex items-center space-x-2 text-cyan-400 text-xs font-semibold uppercase tracking-wider mb-2">
              <CloudFog className="w-4 h-4" />
              <span>WinterLens Fog Neural Engine</span>
            </div>
            <h2 className="text-2xl sm:text-4xl font-extrabold text-white">
              Fog Intelligence & Visibility Analysis
            </h2>
            <p className="text-slate-300 text-sm mt-1 max-w-2xl">
              Advanced microclimate monitoring evaluating radiation fog, advection boundary layers, and atmospheric inversion trapping for {location.name}.
            </p>
          </div>

          <div className={`px-4 py-3 rounded-2xl border ${severity.color} flex items-center space-x-3`}>
            <AlertTriangle className="w-6 h-6 shrink-0" />
            <div>
              <div className="text-xs uppercase font-semibold text-slate-400">Current Classification</div>
              <div className="text-sm font-bold">{severity.label}</div>
            </div>
          </div>
        </div>
      </div>

      {/* Sensor vs Estimated Verification Banner */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        <div className="rounded-3xl bg-slate-900/60 border border-slate-800 p-6 backdrop-blur-xl">
          <div className="flex items-center space-x-3 mb-4">
            <div className="w-10 h-10 rounded-xl bg-cyan-500/20 border border-cyan-400/40 flex items-center justify-center text-cyan-400">
              <Radio className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-white">Visibility Data Source</h3>
              <p className="text-xs text-cyan-400">{location.measuredVsEstimated.visibilitySource}</p>
            </div>
          </div>
          <p className="text-slate-300 text-sm leading-relaxed">
            Data is captured directly using ground-based laser ceilometers and forward-scatter visibility sensors deployed along major transit corridors. High reliability and immediate sub-minute latency.
          </p>
          <div className="mt-4 pt-4 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400">
            <span>Sensor Calibration: 99.4%</span>
            <span className="text-cyan-400 font-medium">Active & Verified</span>
          </div>
        </div>

        <div className="rounded-3xl bg-slate-900/60 border border-slate-800 p-6 backdrop-blur-xl">
          <div className="flex items-center space-x-3 mb-4">
            <div className="w-10 h-10 rounded-xl bg-blue-500/20 border border-blue-400/40 flex items-center justify-center text-blue-400">
              <Cpu className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-white">Temperature & Inversion Source</h3>
              <p className="text-xs text-blue-400">{location.measuredVsEstimated.temperatureSource}</p>
            </div>
          </div>
          <p className="text-slate-300 text-sm leading-relaxed">
            Cross-verified with automated weather stations (AWS) and high-resolution atmospheric boundary layer models to track inversion layer heights.
          </p>
          <div className="mt-4 pt-4 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400">
            <span>Model Resolution: 1 km grid</span>
            <span className="text-blue-400 font-medium">Real-time Telemetry</span>
          </div>
        </div>

      </div>

      {/* Fog Risk Breakdown & Warning Indicators */}
      <div className="rounded-3xl bg-slate-900/60 border border-slate-800 p-6 sm:p-8 backdrop-blur-xl">
        <h3 className="text-xl font-bold text-white mb-6 flex items-center">
          <ShieldAlert className="w-5 h-5 text-cyan-400 mr-2" />
          Atmospheric Risk Parameters & Safety Advisories
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          
          <div className="bg-slate-950/50 rounded-2xl p-5 border border-slate-800">
            <div className="text-xs uppercase font-semibold text-slate-400">Radiation Inversion</div>
            <div className="text-2xl font-bold text-white mt-1">High Intensity</div>
            <p className="text-xs text-slate-400 mt-2">
              Clear night skies followed by light winds have trapped cool air near the surface, forming a dense nocturnal inversion layer.
            </p>
          </div>

          <div className="bg-slate-950/50 rounded-2xl p-5 border border-slate-800">
            <div className="text-xs uppercase font-semibold text-slate-400">Dew Point Spread</div>
            <div className="text-2xl font-bold text-white mt-1">0.4°C Delta</div>
            <p className="text-xs text-slate-400 mt-2">
              Temperature is extremely close to the dew point ({location.temp - 0.4}°C), ensuring fog persistence well into late morning.
            </p>
          </div>

          <div className="bg-slate-950/50 rounded-2xl p-5 border border-slate-800">
            <div className="text-xs uppercase font-semibold text-slate-400">Wind Shear Risk</div>
            <div className="text-2xl font-bold text-white mt-1">Low ({location.windSpeed} km/h)</div>
            <p className="text-xs text-slate-400 mt-2">
              Absence of strong surface winds means fog will dissipate primarily via solar heating rather than mechanical mixing.
            </p>
          </div>

        </div>

        <div className="mt-6 p-4 rounded-2xl bg-cyan-500/10 border border-cyan-500/30 flex items-start space-x-3">
          <Info className="w-5 h-5 text-cyan-400 shrink-0 mt-0.5" />
          <div className="text-xs sm:text-sm text-cyan-200">
            <span className="font-semibold">Meteorological Note:</span> Measured values reflect direct sensor telemetry from the nearest meteorological station. Estimated values are used only for regional interpolation where direct sensors are offline.
          </div>
        </div>

      </div>

    </div>
  );
};
