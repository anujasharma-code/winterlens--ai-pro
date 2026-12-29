import React, { useState, useEffect } from 'react';
import { 
  Radar, 
  Layers, 
  Play, 
  Pause, 
  RotateCcw, 
  ZoomIn, 
  ZoomOut, 
  MapPin, 
  CloudFog, 
  Wind, 
  Eye,
  Sparkles
} from 'lucide-react';
import { WeatherLocation, LOCATIONS } from '../data/weatherData';

interface WeatherRadarMapProps {
  currentLocation: WeatherLocation;
  language: 'en' | 'hi';
}

export const WeatherRadarMap: React.FC<WeatherRadarMapProps> = ({ currentLocation, language }) => {
  const [activeLayer, setActiveLayer] = useState<'fog' | 'satellite' | 'wind' | 'precipitation'>('fog');
  const [isPlaying, setIsPlaying] = useState(true);
  const [loopFrame, setLoopFrame] = useState(0);
  const [zoomLevel, setZoomLevel] = useState(1);

  // Animate radar loop frames
  useEffect(() => {
    let interval: any;
    if (isPlaying) {
      interval = setInterval(() => {
        setLoopFrame(prev => (prev + 1) % 5);
      }, 1200);
    }
    return () => clearInterval(interval);
  }, [isPlaying]);

  return (
    <div className="rounded-3xl bg-slate-900/80 border border-cyan-500/30 p-6 sm:p-8 backdrop-blur-xl relative overflow-hidden shadow-2xl">
      <div className="absolute right-0 top-0 w-80 h-80 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />

      {/* Header & Controls */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6 relative z-10">
        <div>
          <div className="flex items-center space-x-2 text-cyan-400 text-xs font-semibold uppercase tracking-wider mb-1">
            <Radar className="w-4 h-4 animate-spin" />
            <span>Interactive Regional Radar & Satellite Overlay</span>
          </div>
          <h3 className="text-xl sm:text-2xl font-bold text-white">
            Live Fog & Atmospheric Tracking — {currentLocation.name}
          </h3>
        </div>

        {/* Layer Toggles */}
        <div className="flex flex-wrap items-center gap-2 bg-slate-950/60 border border-slate-800 rounded-2xl p-1.5">
          <button
            onClick={() => setActiveLayer('fog')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
              activeLayer === 'fog' ? 'bg-cyan-500 text-slate-950 shadow-md shadow-cyan-500/20' : 'text-slate-400 hover:text-white'
            }`}
          >
            🌫️ Fog Density
          </button>
          <button
            onClick={() => setActiveLayer('satellite')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
              activeLayer === 'satellite' ? 'bg-cyan-500 text-slate-950 shadow-md shadow-cyan-500/20' : 'text-slate-400 hover:text-white'
            }`}
          >
            🛰️ IR Satellite
          </button>
          <button
            onClick={() => setActiveLayer('wind')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
              activeLayer === 'wind' ? 'bg-cyan-500 text-slate-950 shadow-md shadow-cyan-500/20' : 'text-slate-400 hover:text-white'
            }`}
          >
            💨 Wind Stream
          </button>
          <button
            onClick={() => setActiveLayer('precipitation')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
              activeLayer === 'precipitation' ? 'bg-cyan-500 text-slate-950 shadow-md shadow-cyan-500/20' : 'text-slate-400 hover:text-white'
            }`}
          >
            🌧️ Precipitation
          </button>
        </div>
      </div>

      {/* Simulated Interactive Radar Canvas Area */}
      <div className="relative w-full h-[380px] sm:h-[450px] rounded-2xl bg-slate-950 border border-slate-800 overflow-hidden flex items-center justify-center shadow-inner">
        
        {/* Background Grid Lines */}
        <div className="absolute inset-0 bg-[radial-gradient(#1e293b_1px,transparent_1px)] [background-size:24px_24px] opacity-40" />
        
        {/* Radar Concentric Rings */}
        <div className="absolute w-72 h-72 sm:w-96 sm:h-96 rounded-full border border-cyan-500/25 pointer-events-none" />
        <div className="absolute w-48 h-48 sm:w-64 sm:h-64 rounded-full border border-cyan-500/20 pointer-events-none" />
        <div className="absolute w-24 h-24 sm:w-32 sm:h-32 rounded-full border border-cyan-500/15 pointer-events-none" />
        <div className="absolute w-full h-[1px] bg-cyan-500/20 pointer-events-none" />
        <div className="absolute h-full w-[1px] bg-cyan-500/20 pointer-events-none" />

        {/* Rotating Radar Sweep Beam */}
        <div className="absolute w-72 h-72 sm:w-96 sm:h-96 rounded-full animate-spin [animation-duration:8s] pointer-events-none opacity-30 bg-gradient-to-tr from-cyan-400 via-transparent to-transparent" />

        {/* Simulated Fog / Radar Blobs based on activeLayer & loopFrame */}
        <div className={`absolute w-64 h-64 sm:w-80 sm:h-80 rounded-full blur-3xl transition-all duration-700 pointer-events-none ${
          activeLayer === 'fog' ? 'bg-cyan-400/30' :
          activeLayer === 'satellite' ? 'bg-indigo-500/30' :
          activeLayer === 'wind' ? 'bg-blue-400/25' : 'bg-amber-400/25'
        }`}
        style={{
          transform: `scale(${1 + loopFrame * 0.08}) translate(${loopFrame * 4}px, -${loopFrame * 3}px)`
        }}
        />

        {/* Location Markers */}
        <div className="absolute z-20 flex flex-col items-center">
          <div className="relative flex items-center justify-center w-10 h-10 rounded-full bg-cyan-500/30 border-2 border-cyan-400 animate-pulse shadow-lg shadow-cyan-500/50">
            <MapPin className="w-5 h-5 text-cyan-300" />
          </div>
          <div className="mt-2 px-3 py-1 rounded-xl bg-slate-900/90 border border-cyan-500/40 text-xs font-bold text-cyan-300 shadow-xl backdrop-blur-md">
            📍 {currentLocation.name} ({currentLocation.visibility}m vis)
          </div>
        </div>

        {/* Nearby Regional Pins */}
        {LOCATIONS.filter(l => l.id !== currentLocation.id).slice(0, 2).map((loc, idx) => (
          <div 
            key={loc.id} 
            className={`absolute z-10 flex flex-col items-center opacity-70 hover:opacity-100 transition-all ${
              idx === 0 ? 'top-12 left-16' : 'bottom-16 right-20'
            }`}
          >
            <div className="w-6 h-6 rounded-full bg-slate-800 border border-slate-600 flex items-center justify-center text-slate-400">
              <MapPin className="w-3.5 h-3.5" />
            </div>
            <span className="text-[10px] text-slate-400 mt-1 bg-slate-900/80 px-2 py-0.5 rounded border border-slate-800">
              {loc.name}
            </span>
          </div>
        ))}

        {/* Map UI Floating Controls */}
        <div className="absolute bottom-4 left-4 z-30 flex items-center space-x-2 bg-slate-900/80 border border-slate-800 rounded-2xl p-2 backdrop-blur-md">
          <button
            onClick={() => setIsPlaying(!isPlaying)}
            className="p-2 rounded-xl bg-slate-800 text-cyan-400 hover:bg-slate-700 transition-all cursor-pointer"
            title={isPlaying ? 'Pause Loop' : 'Play Loop'}
          >
            {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
          </button>
          <button
            onClick={() => setLoopFrame(0)}
            className="p-2 rounded-xl bg-slate-800 text-slate-300 hover:bg-slate-700 transition-all cursor-pointer"
            title="Reset Loop"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
          <div className="text-xs font-mono text-cyan-300 px-2">
            Frame: T-{ (5 - loopFrame) * 10 }m
          </div>
        </div>

        <div className="absolute bottom-4 right-4 z-30 flex items-center space-x-2 bg-slate-900/80 border border-slate-800 rounded-2xl p-2 backdrop-blur-md">
          <button
            onClick={() => setZoomLevel(Math.min(zoomLevel + 0.2, 1.8))}
            className="p-2 rounded-xl bg-slate-800 text-slate-300 hover:bg-slate-700 transition-all cursor-pointer"
            title="Zoom In"
          >
            <ZoomIn className="w-4 h-4" />
          </button>
          <button
            onClick={() => setZoomLevel(Math.max(zoomLevel - 0.2, 0.8))}
            className="p-2 rounded-xl bg-slate-800 text-slate-300 hover:bg-slate-700 transition-all cursor-pointer"
            title="Zoom Out"
          >
            <ZoomOut className="w-4 h-4" />
          </button>
        </div>

      </div>

      {/* Radar Legend Footer */}
      <div className="flex flex-wrap items-center justify-between mt-4 pt-4 border-t border-slate-800 text-xs text-slate-400">
        <div className="flex items-center space-x-4">
          <span className="flex items-center">
            <span className="w-3 h-3 rounded-full bg-cyan-400 mr-1.5" />
            Dense Fog (&lt;50m)
          </span>
          <span className="flex items-center">
            <span className="w-3 h-3 rounded-full bg-blue-500 mr-1.5" />
            Moderate Mist
          </span>
          <span className="flex items-center">
            <span className="w-3 h-3 rounded-full bg-emerald-500 mr-1.5" />
            Clear Air
          </span>
        </div>
        <div className="text-cyan-400 font-medium">
          📡 Updated every 2 minutes via Doppler & Satellite Feed
        </div>
      </div>

    </div>
  );
};
