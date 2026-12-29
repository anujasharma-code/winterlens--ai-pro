import React from 'react';
import { X, Printer, CloudFog, ShieldAlert, Thermometer, Wind, Droplets, Eye, CheckCircle2 } from 'lucide-react';
import { WeatherLocation } from '../data/weatherData';

interface PdfReportModalProps {
  location: WeatherLocation;
  isOpen: boolean;
  onClose: () => void;
  language: 'en' | 'hi';
}

export const PdfReportModal: React.FC<PdfReportModalProps> = ({ location, isOpen, onClose, language }) => {
  if (!isOpen) return null;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md overflow-y-auto">
      <div className="w-full max-w-3xl rounded-3xl bg-slate-900 border border-cyan-500/40 p-6 sm:p-10 shadow-2xl relative my-8 print:bg-white print:text-black print:border-none print:shadow-none print:p-0">
        
        {/* Modal Controls (hidden during print) */}
        <div className="flex items-center justify-between pb-6 border-b border-slate-800 print:hidden">
          <div className="flex items-center space-x-2">
            <CloudFog className="w-6 h-6 text-cyan-400" />
            <h3 className="text-xl font-bold text-white">WinterLens AI - Official PDF Report</h3>
          </div>
          <div className="flex items-center space-x-3">
            <button
              onClick={handlePrint}
              className="flex items-center space-x-2 px-4 py-2 rounded-xl bg-cyan-500 text-slate-950 font-bold text-sm hover:bg-cyan-400 transition-all cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              <span>Print / Save PDF</span>
            </button>
            <button
              onClick={onClose}
              className="p-2 rounded-xl bg-slate-800 text-slate-300 hover:bg-slate-700 transition-all cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Printable Report Content */}
        <div className="mt-6 space-y-6 print:mt-0 print:space-y-4">
          
          {/* Report Header */}
          <div className="border-b border-slate-800 pb-6 print:border-black">
            <div className="flex justify-between items-start">
              <div>
                <h1 className="text-2xl sm:text-3xl font-black text-white print:text-black">WINTERLENS AI METEOROLOGICAL REPORT</h1>
                <p className="text-sm text-slate-400 print:text-gray-600 mt-1">Understand the Weather. Outsmart the Winter.</p>
              </div>
              <div className="text-right">
                <div className="text-xs text-cyan-400 print:text-blue-700 font-bold uppercase">Generated Telemetry</div>
                <div className="text-xs text-slate-400 print:text-gray-600">{new Date().toLocaleString()}</div>
              </div>
            </div>
          </div>

          {/* Location Overview */}
          <div className="bg-slate-950/60 print:bg-gray-100 rounded-2xl p-6 border border-slate-800 print:border-gray-300">
            <div className="flex justify-between items-center mb-4">
              <div>
                <h2 className="text-xl font-bold text-white print:text-black">{location.name} ({location.region})</h2>
                <p className="text-xs text-slate-400 print:text-gray-600">{location.country} • {location.lastUpdated}</p>
              </div>
              <div className="px-3 py-1 rounded-full bg-cyan-500/20 text-cyan-300 print:bg-blue-100 print:text-blue-900 font-bold text-xs">
                Fog Risk: {location.fogRisk}
              </div>
            </div>

            <p className="text-sm text-slate-300 print:text-gray-800 mb-4">{location.conditionSummary}</p>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-4 border-t border-slate-800 print:border-gray-300">
              <div>
                <div className="text-xs text-slate-400 print:text-gray-600">Temperature</div>
                <div className="text-lg font-bold text-white print:text-black">{location.temp}°C</div>
              </div>
              <div>
                <div className="text-xs text-slate-400 print:text-gray-600">Visibility</div>
                <div className="text-lg font-bold text-white print:text-black">{location.visibility}m</div>
              </div>
              <div>
                <div className="text-xs text-slate-400 print:text-gray-600">Humidity</div>
                <div className="text-lg font-bold text-white print:text-black">{location.humidity}%</div>
              </div>
              <div>
                <div className="text-xs text-slate-400 print:text-gray-600">Wind Speed</div>
                <div className="text-lg font-bold text-white print:text-black">{location.windSpeed} km/h</div>
              </div>
            </div>
          </div>

          {/* Fog Intelligence & Data Sources */}
          <div className="bg-slate-950/60 print:bg-gray-100 rounded-2xl p-6 border border-slate-800 print:border-gray-300">
            <h3 className="text-base font-bold text-white print:text-black mb-3">Sensor Telemetry & Data Sources</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="bg-slate-900 print:bg-white p-3 rounded-xl border border-slate-800 print:border-gray-300">
                <span className="font-semibold text-cyan-400 print:text-blue-800 block mb-1">Visibility Sensor</span>
                <span className="text-slate-300 print:text-gray-700">{location.measuredVsEstimated.visibilitySource}</span>
              </div>
              <div className="bg-slate-900 print:bg-white p-3 rounded-xl border border-slate-800 print:border-gray-300">
                <span className="font-semibold text-blue-400 print:text-blue-800 block mb-1">Temperature Station</span>
                <span className="text-slate-300 print:text-gray-700">{location.measuredVsEstimated.temperatureSource}</span>
              </div>
            </div>
          </div>

          {/* Travel Windows */}
          <div className="bg-slate-950/60 print:bg-gray-100 rounded-2xl p-6 border border-slate-800 print:border-gray-300">
            <h3 className="text-base font-bold text-white print:text-black mb-3">Winter Travel Windows & Safety Scores</h3>
            <div className="space-y-3">
              {location.travelWindows.map((tw, idx) => (
                <div key={idx} className="bg-slate-900 print:bg-white p-4 rounded-xl border border-slate-800 print:border-gray-300 flex justify-between items-center">
                  <div>
                    <div className="text-sm font-bold text-white print:text-black">{tw.window}</div>
                    <div className="text-xs text-slate-400 print:text-gray-600 mt-0.5">{tw.recommendation}</div>
                  </div>
                  <div className="text-right shrink-0 ml-4">
                    <div className="text-sm font-black text-cyan-400 print:text-blue-900">{tw.safetyScore}% Safety</div>
                    <div className="text-[11px] text-slate-400 print:text-gray-600">{tw.riskLevel}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Footer Note */}
          <div className="text-[11px] text-slate-500 print:text-gray-500 text-center pt-4 border-t border-slate-800 print:border-gray-300">
            Disclaimer: WinterLens AI provides decision-support meteorological analytics and never guarantees absolute road safety. Always adhere to local traffic authorities.
          </div>

        </div>

      </div>
    </div>
  );
};
