import React, { useState } from 'react';
import { 
  Navigation, 
  MapPin, 
  Calendar, 
  Clock, 
  Car, 
  Bike, 
  Bus, 
  Footprints, 
  CloudFog, 
  Thermometer, 
  ShieldAlert, 
  Sparkles, 
  CheckCircle2, 
  ArrowRight,
  Loader2
} from 'lucide-react';
import { MapContainer, TileLayer, Marker, Popup, Polyline } from 'react-leaflet';
import L from 'leaflet';

interface RoutePlannerTabProps {
  language: 'en' | 'hi';
}

export const RoutePlannerTab: React.FC<RoutePlannerTabProps> = ({ language }) => {
  const [startLoc, setStartLoc] = useState('Kota, Rajasthan');
  const [destLoc, setDestLoc] = useState('Jaipur, Rajasthan');
  const [travelDate, setTravelDate] = useState('2026-12-19');
  const [departureTime, setDepartureTime] = useState('07:00');
  const [travelMode, setTravelMode] = useState<'car' | 'bike' | 'bus' | 'walking'>('car');
  
  const [loading, setLoading] = useState(false);
  const [routeResult, setRouteResult] = useState<{
    distance: string;
    duration: string;
    safetyScore: number;
    fogRisk: 'Low' | 'Moderate' | 'High' | 'Severe';
    segments: Array<{ name: string; temp: number; visibility: number; condition: string; risk: string }>;
    alternatives: Array<{ name: string; distance: string; duration: string; safetyScore: number }>;
    recommendations: string[];
    aiAdvice: string;
  } | null>({
    distance: '245 km',
    duration: '4h 15m',
    safetyScore: 68,
    fogRisk: 'Moderate',
    segments: [
      { name: 'Kota Bypass', temp: 12.5, visibility: 400, condition: 'Moderate Fog', risk: 'Moderate' },
      { name: 'Bundi Highway', temp: 11.0, visibility: 180, condition: 'Dense Fog', risk: 'High' },
      { name: 'Deoli Stretch', temp: 13.2, visibility: 800, condition: 'Mist', risk: 'Low' },
      { name: 'Jaipur Outer', temp: 14.5, visibility: 1200, condition: 'Clear Haze', risk: 'Low' }
    ],
    alternatives: [
      { name: 'Route A (NH 52 Direct)', distance: '245 km', duration: '4h 15m', safetyScore: 68 },
      { name: 'Route B (Mega Highway via Tonk)', distance: '265 km', duration: '4h 45m', safetyScore: 82 }
    ],
    recommendations: [
      'Reduce speed to 40 km/h in Bundi Highway dense fog segments.',
      'Maintain fog lights and hazard beams active during early morning hours.',
      'Allow 45 minutes buffer time due to inversion layer visibility restrictions.'
    ],
    aiAdvice: 'सुबह 7 बजे यात्रा करते समय बूंदी राजमार्ग पर घने कोहरे का सामना हो सकता है। फॉग लाइट्स चालू रखें और गति कम रखें। Route B तुलनात्मक रूप से सुरक्षित है।'
  });

  const handleCalculateRoute = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setTimeout(() => {
      // Simulate route calculation
      const isJaipur = destLoc.toLowerCase().includes('jaipur');
      setRouteResult({
        distance: isJaipur ? '245 km' : '320 km',
        duration: isJaipur ? '4h 15m' : '5h 30m',
        safetyScore: isJaipur ? 68 : 54,
        fogRisk: isJaipur ? 'Moderate' : 'High',
        segments: [
          { name: `${startLoc} Exit`, temp: 12.0, visibility: 350, condition: 'Moderate Fog', risk: 'Moderate' },
          { name: 'Midway Corridor', temp: 10.5, visibility: 120, condition: 'Dense Fog', risk: 'High' },
          { name: `${destLoc} Approach`, temp: 14.0, visibility: 1000, condition: 'Clear', risk: 'Low' }
        ],
        alternatives: [
          { name: 'Primary Expressway', distance: isJaipur ? '245 km' : '320 km', duration: isJaipur ? '4h 15m' : '5h 30m', safetyScore: 68 },
          { name: 'State Highway Bypass', distance: isJaipur ? '265 km' : '345 km', duration: isJaipur ? '4h 50m' : '6h 10m', safetyScore: 79 }
        ],
        recommendations: [
          'Maintain 50m following distance on expressway segments.',
          'Use yellow fog lamps and rear fog lights.',
          'Check live IMD hourly updates before final departure.'
        ],
        aiAdvice: `यात्रा मार्ग ${startLoc} से ${destLoc} के लिए सुबह ${departureTime} बजे मध्यम से उच्च कोहरे का जोखिम है। सावधानी बरतें और गति नियंत्रण में रखें।`
      });
      setLoading(false);
    }, 800);
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      
      {/* Header */}
      <div className="rounded-3xl bg-slate-900/90 border border-cyan-500/30 p-6 sm:p-8 backdrop-blur-xl relative overflow-hidden">
        <div className="absolute right-0 top-0 w-80 h-80 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10">
          <div className="flex items-center space-x-2 text-cyan-400 text-xs font-semibold uppercase tracking-wider mb-2">
            <Navigation className="w-4 h-4" />
            <span>AI Travel Safety Intelligence & Route Planner</span>
          </div>
          <h2 className="text-2xl sm:text-4xl font-extrabold text-white">
            Winter Route Weather & Fog Risk Analyzer
          </h2>
          <p className="text-slate-300 text-sm mt-1 max-w-2xl">
            Plan safe journeys across India with real-time waypoint fog analysis, Gemini AI safety advisories, and alternative route comparisons.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Route Input Form */}
        <div className="lg:col-span-1 rounded-3xl bg-slate-900/80 border border-slate-800 p-6 backdrop-blur-xl space-y-5">
          <h3 className="text-lg font-bold text-white flex items-center space-x-2">
            <MapPin className="w-5 h-5 text-cyan-400" />
            <span>Route Parameters</span>
          </h3>

          <form onSubmit={handleCalculateRoute} className="space-y-4">
            <div>
              <label className="text-xs uppercase font-semibold text-slate-400 block mb-1.5">Starting Location</label>
              <input
                type="text"
                value={startLoc}
                onChange={(e) => setStartLoc(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-2xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-cyan-500"
                required
              />
            </div>

            <div>
              <label className="text-xs uppercase font-semibold text-slate-400 block mb-1.5">Destination</label>
              <input
                type="text"
                value={destLoc}
                onChange={(e) => setDestLoc(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-2xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-cyan-500"
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs uppercase font-semibold text-slate-400 block mb-1.5">Travel Date</label>
                <input
                  type="date"
                  value={travelDate}
                  onChange={(e) => setTravelDate(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-2xl px-3 py-2.5 text-xs text-white focus:outline-none focus:border-cyan-500"
                />
              </div>
              <div>
                <label className="text-xs uppercase font-semibold text-slate-400 block mb-1.5">Departure Time</label>
                <input
                  type="time"
                  value={departureTime}
                  onChange={(e) => setDepartureTime(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-2xl px-3 py-2.5 text-xs text-white focus:outline-none focus:border-cyan-500"
                />
              </div>
            </div>

            <div>
              <label className="text-xs uppercase font-semibold text-slate-400 block mb-2">Travel Mode</label>
              <div className="grid grid-cols-4 gap-2">
                {[
                  { id: 'car', icon: Car, label: 'Car' },
                  { id: 'bike', icon: Bike, label: 'Bike' },
                  { id: 'bus', icon: Bus, label: 'Bus' },
                  { id: 'walking', icon: Footprints, label: 'Walk' },
                ].map(mode => {
                  const Icon = mode.icon;
                  const isSelected = travelMode === mode.id;
                  return (
                    <button
                      key={mode.id}
                      type="button"
                      onClick={() => setTravelMode(mode.id as any)}
                      className={`flex flex-col items-center justify-center p-2.5 rounded-2xl border text-xs font-semibold transition-all cursor-pointer ${
                        isSelected 
                          ? 'bg-cyan-500 text-slate-950 border-cyan-400 shadow-md' 
                          : 'bg-slate-950 text-slate-300 border-slate-800 hover:border-slate-700'
                      }`}
                    >
                      <Icon className="w-4 h-4 mb-1" />
                      <span>{mode.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-2xl bg-gradient-to-r from-cyan-500 to-blue-600 text-slate-950 font-extrabold text-sm hover:opacity-95 transition-all shadow-lg shadow-cyan-500/20 cursor-pointer flex items-center justify-center space-x-2"
            >
              {loading && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>Analyze Route Weather & Risk</span>
            </button>
          </form>
        </div>

        {/* Route Map & Visualization */}
        <div className="lg:col-span-2 space-y-6">
          <div className="rounded-3xl overflow-hidden border border-slate-800 h-[380px] shadow-2xl relative z-0">
            <MapContainer
              center={[25.75, 75.85]}
              zoom={7}
              scrollWheelZoom={false}
              style={{ height: '100%', width: '100%', background: '#020617' }}
            >
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
              />
              <Marker position={[25.1785, 75.8288]}>
                <Popup><div className="text-slate-950 font-bold">Start: {startLoc}</div></Popup>
              </Marker>
              <Marker position={[26.9124, 75.7873]}>
                <Popup><div className="text-slate-950 font-bold">Destination: {destLoc}</div></Popup>
              </Marker>
              <Polyline positions={[[25.1785, 75.8288], [26.05, 75.80], [26.9124, 75.7873]]} color="#06b6d4" weight={4} opacity={0.8} />
            </MapContainer>
          </div>

          {routeResult && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="bg-slate-900/85 border border-slate-800 rounded-2xl p-4">
                <div className="text-xs uppercase font-semibold text-slate-400 mb-1">Route Distance & Time</div>
                <div className="text-2xl font-black text-white">{routeResult.distance}</div>
                <div className="text-xs text-cyan-400 mt-1">Estimated duration: {routeResult.duration}</div>
              </div>

              <div className="bg-slate-900/85 border border-slate-800 rounded-2xl p-4">
                <div className="text-xs uppercase font-semibold text-slate-400 mb-1">Travel Safety Score</div>
                <div className="text-2xl font-black text-cyan-300">{routeResult.safetyScore} <span className="text-sm font-normal text-slate-400">/ 100</span></div>
                <div className="text-xs text-amber-400 mt-1">Fog Risk Level: {routeResult.fogRisk}</div>
              </div>

              <div className="bg-slate-900/85 border border-slate-800 rounded-2xl p-4">
                <div className="text-xs uppercase font-semibold text-slate-400 mb-1">AI Recommendation</div>
                <div className="text-xs text-slate-300 line-clamp-3 mt-1">{routeResult.aiAdvice}</div>
              </div>
            </div>
          )}
        </div>

      </div>

      {routeResult && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          
          {/* Weather Along Route Segments */}
          <div className="rounded-3xl bg-slate-900/80 border border-slate-800 p-6 backdrop-blur-xl">
            <h3 className="text-lg font-bold text-white mb-4 flex items-center space-x-2">
              <CloudFog className="w-5 h-5 text-cyan-400" />
              <span>Weather Conditions Along Route Segments</span>
            </h3>
            <div className="space-y-3">
              {routeResult.segments.map((seg, idx) => (
                <div key={idx} className="bg-slate-950/60 border border-slate-800 rounded-2xl p-4 flex items-center justify-between">
                  <div>
                    <div className="font-bold text-sm text-white">{seg.name}</div>
                    <div className="text-xs text-slate-400 mt-0.5">Condition: <b>{seg.condition}</b> | Visibility: <b>{seg.visibility}m</b></div>
                  </div>
                  <div className="text-right">
                    <div className="text-lg font-extrabold text-cyan-400">{seg.temp}°C</div>
                    <span className={`text-[10px] px-2 py-0.5 rounded-full border ${
                      seg.risk === 'High' ? 'bg-red-500/20 text-red-400 border-red-500/40' :
                      seg.risk === 'Moderate' ? 'bg-amber-500/20 text-amber-400 border-amber-500/40' :
                      'bg-emerald-500/20 text-emerald-400 border-emerald-500/40'
                    }`}>
                      {seg.risk} Risk
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Alternative Routes & Safety Guidelines */}
          <div className="space-y-6">
            <div className="rounded-3xl bg-slate-900/80 border border-slate-800 p-6 backdrop-blur-xl">
              <h3 className="text-lg font-bold text-white mb-4">Alternative Route Comparison</h3>
              <div className="space-y-3">
                {routeResult.alternatives.map((alt, idx) => (
                  <div key={idx} className="bg-slate-950/60 border border-slate-800 rounded-2xl p-4 flex items-center justify-between">
                    <div>
                      <div className="font-bold text-sm text-cyan-300">{alt.name}</div>
                      <div className="text-xs text-slate-400 mt-0.5">{alt.distance} • {alt.duration}</div>
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-bold text-white">Score: {alt.safetyScore}/100</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-3xl bg-slate-900/80 border border-slate-800 p-6 backdrop-blur-xl">
              <h3 className="text-lg font-bold text-white mb-3 flex items-center space-x-2">
                <ShieldAlert className="w-5 h-5 text-amber-400" />
                <span>Winter Driving Safety Advice</span>
              </h3>
              <ul className="space-y-2 text-xs text-slate-300">
                {routeResult.recommendations.map((rec, idx) => (
                  <li key={idx} className="flex items-start space-x-2">
                    <CheckCircle2 className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
                    <span>{rec}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

        </div>
      )}

    </div>
  );
};
