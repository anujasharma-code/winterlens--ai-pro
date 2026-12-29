import React, { useState } from 'react';
import { 
  Bell, 
  ShieldAlert, 
  AlertTriangle, 
  CheckCircle2, 
  Filter, 
  MapPin, 
  Clock, 
  Volume2, 
  VolumeX, 
  Settings, 
  Info,
  ChevronRight
} from 'lucide-react';
import { WeatherLocation, LOCATIONS } from '../data/weatherData';

interface SmartAlertsTabProps {
  currentLocation: WeatherLocation;
  language: 'en' | 'hi';
}

interface WeatherAlert {
  id: string;
  title: string;
  category: 'Dense Fog' | 'Cold Wave' | 'Heavy Rainfall' | 'Strong Winds' | 'Thunderstorm';
  severity: 'Severe' | 'High' | 'Moderate' | 'Low';
  location: string;
  district: string;
  reason: string;
  measurements: string;
  precautions: string[];
  source: string;
  issueTime: string;
  validity: string;
  isOfficialImd: boolean;
  status: 'active' | 'archived';
}

export const SmartAlertsTab: React.FC<SmartAlertsTabProps> = ({ currentLocation, language }) => {
  const [selectedSeverity, setSelectedSeverity] = useState<string>('all');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [browserNotifPermission, setBrowserNotifPermission] = useState(false);

  const alerts: WeatherAlert[] = [
    {
      id: 'alt-1',
      title: 'Red Fog Alert - Delhi NCR & IGI Corridor',
      category: 'Dense Fog',
      severity: 'Severe',
      location: 'Delhi NCR',
      district: 'New Delhi District',
      reason: 'Surface temperature inversion combined with high relative humidity (92%) causing radiation fog.',
      measurements: 'Visibility: 40m, Temp: 6.5°C, Dew Point: 5.8°C',
      precautions: [
        'Avoid non-essential highway travel during 04:00 to 10:00 hours.',
        'Use yellow fog lamps and hazard warning lights.',
        'Maintain minimum 50m vehicle following distance.'
      ],
      source: 'IMD Regional Meteorological Centre New Delhi / AWS Telemetry',
      issueTime: 'Today, 05:30 IST',
      validity: 'Valid till Today, 11:00 IST',
      isOfficialImd: true,
      status: 'active'
    },
    {
      id: 'alt-2',
      title: 'Cold Wave & Ground Frost Warning - Srinagar',
      category: 'Cold Wave',
      severity: 'High',
      location: 'Srinagar',
      district: 'Srinagar Valley',
      reason: 'Sub-zero nighttime temperatures leading to widespread black ice and freezing fog.',
      measurements: 'Visibility: 150m, Temp: -2.1°C, Humidity: 85%',
      precautions: [
        'Snow chains mandatory for vehicles navigating Dal Lake and Ridge roads.',
        'Protect residential water pipes against freezing.',
        'Check vehicle antifreeze levels.'
      ],
      source: 'IMD Srinagar Meteorological Centre',
      issueTime: 'Yesterday, 20:00 IST',
      validity: 'Valid till 48 Hours',
      isOfficialImd: true,
      status: 'active'
    },
    {
      id: 'alt-3',
      title: 'Moderate Mist & Low Visibility Advisory - Kota',
      category: 'Dense Fog',
      severity: 'Moderate',
      location: 'Kota',
      district: 'Kota District',
      reason: 'Chambal river basin moisture generating early morning mist and reduced visibility.',
      measurements: 'Visibility: 350m, Temp: 12.0°C, Humidity: 82%',
      precautions: [
        'Drive with dipped headlights.',
        'Exercise caution near Chambal river bridges.'
      ],
      source: 'WinterLens AI Intelligent Risk Engine',
      issueTime: 'Today, 06:15 IST',
      validity: 'Valid till Today, 09:30 IST',
      isOfficialImd: false,
      status: 'active'
    },
    {
      id: 'alt-4',
      title: 'Previous Winter Storm Warning (Archived)',
      category: 'Strong Winds',
      severity: 'High',
      location: 'Shimla',
      district: 'Shimla Hills',
      reason: 'Western disturbance bringing gusty winds and mountain frost.',
      measurements: 'Wind Speed: 38 km/h, Visibility: 400m',
      precautions: ['Secure rooftop solar panels and temporary structures.'],
      source: 'IMD Himachal Pradesh',
      issueTime: '3 days ago',
      validity: 'Expired',
      isOfficialImd: true,
      status: 'archived'
    }
  ];

  const handleRequestBrowserPermission = () => {
    if ('Notification' in window) {
      Notification.requestPermission().then(permission => {
        if (permission === 'granted') {
          setBrowserNotifPermission(true);
          new Notification('WinterLens AI', { body: 'Browser notifications enabled successfully!' });
        }
      });
    } else {
      alert('Browser notifications are not supported by your browser.');
    }
  };

  const filteredAlerts = alerts.filter(alt => {
    if (selectedSeverity !== 'all' && alt.severity.toLowerCase() !== selectedSeverity.toLowerCase()) return false;
    if (selectedCategory !== 'all' && alt.category.toLowerCase() !== selectedCategory.toLowerCase()) return false;
    return true;
  });

  const getSeverityBadge = (sev: string) => {
    switch (sev) {
      case 'Severe': return 'bg-red-500/20 text-red-400 border-red-500/40';
      case 'High': return 'bg-orange-500/20 text-orange-400 border-orange-500/40';
      case 'Moderate': return 'bg-amber-500/20 text-amber-400 border-amber-500/40';
      default: return 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40';
    }
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      
      {/* Header */}
      <div className="rounded-3xl bg-slate-900/90 border border-cyan-500/30 p-6 sm:p-8 backdrop-blur-xl relative overflow-hidden">
        <div className="absolute right-0 top-0 w-80 h-80 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />
        
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 relative z-10">
          <div>
            <div className="flex items-center space-x-2 text-cyan-400 text-xs font-semibold uppercase tracking-wider mb-2">
              <Bell className="w-4 h-4" />
              <span>Smart Weather Alert & Early Warning System</span>
            </div>
            <h2 className="text-2xl sm:text-4xl font-extrabold text-white">
              Official IMD Warnings & Risk Engine
            </h2>
            <p className="text-slate-300 text-sm mt-1 max-w-2xl">
              Real-time rule-based risk assessments, IMD advisories, and travel caution alerts for {currentLocation.name}.
            </p>
          </div>

          <div className="flex items-center space-x-3">
            <button
              onClick={() => setNotificationsEnabled(!notificationsEnabled)}
              className={`px-3.5 py-2 rounded-xl border text-xs font-semibold transition-all cursor-pointer flex items-center space-x-2 ${
                notificationsEnabled 
                  ? 'bg-cyan-500/20 border-cyan-500/40 text-cyan-300' 
                  : 'bg-slate-800 border-slate-700 text-slate-400'
              }`}
            >
              {notificationsEnabled ? <Volume2 className="w-4 h-4 text-cyan-400" /> : <VolumeX className="w-4 h-4" />}
              <span>{notificationsEnabled ? 'Alerts Enabled' : 'Muted'}</span>
            </button>

            <button
              onClick={handleRequestBrowserPermission}
              className="px-3.5 py-2 rounded-xl bg-slate-800 border border-slate-700 text-slate-200 hover:bg-slate-700 font-semibold text-xs transition-all cursor-pointer"
            >
              {browserNotifPermission ? 'Browser Notifs On' : 'Enable Browser Notifs'}
            </button>
          </div>
        </div>
      </div>

      {/* Filters Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-slate-900/60 border border-slate-800 p-4 rounded-2xl backdrop-blur-xl">
        <div className="flex items-center space-x-2 w-full sm:w-auto">
          <Filter className="w-4 h-4 text-cyan-400 shrink-0" />
          <span className="text-xs font-semibold uppercase text-slate-400 shrink-0">Severity:</span>
          <select
            value={selectedSeverity}
            onChange={(e) => setSelectedSeverity(e.target.value)}
            className="bg-slate-950 border border-slate-700 rounded-xl px-3 py-1.5 text-xs text-white focus:outline-none focus:border-cyan-500 cursor-pointer"
          >
            <option value="all">All Severities</option>
            <option value="severe">Severe</option>
            <option value="high">High</option>
            <option value="moderate">Moderate</option>
          </select>
        </div>

        <div className="flex items-center space-x-2 w-full sm:w-auto">
          <span className="text-xs font-semibold uppercase text-slate-400 shrink-0">Category:</span>
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="bg-slate-950 border border-slate-700 rounded-xl px-3 py-1.5 text-xs text-white focus:outline-none focus:border-cyan-500 cursor-pointer"
          >
            <option value="all">All Categories</option>
            <option value="dense fog">Dense Fog</option>
            <option value="cold wave">Cold Wave</option>
            <option value="strong winds">Strong Winds</option>
          </select>
        </div>
      </div>

      {/* Alerts Grid */}
      <div className="space-y-4">
        {filteredAlerts.map((alt) => (
          <div key={alt.id} className="rounded-3xl bg-slate-900/80 border border-slate-800 p-6 backdrop-blur-xl space-y-4 shadow-lg">
            
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-3">
              <div className="flex items-center space-x-3">
                <div className={`w-10 h-10 rounded-2xl flex items-center justify-center border ${
                  alt.severity === 'Severe' ? 'bg-red-500/20 text-red-400 border-red-500/40' :
                  alt.severity === 'High' ? 'bg-orange-500/20 text-orange-400 border-orange-500/40' :
                  'bg-amber-500/20 text-amber-400 border-amber-500/40'
                }`}>
                  <ShieldAlert className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center space-x-2">
                    <h3 className="text-lg font-bold text-white">{alt.title}</h3>
                    <span className={`text-[10px] px-2.5 py-0.5 rounded-full border font-semibold ${getSeverityBadge(alt.severity)}`}>
                      {alt.severity}
                    </span>
                    {alt.isOfficialImd && (
                      <span className="text-[10px] px-2 py-0.5 rounded bg-cyan-500/20 text-cyan-300 border border-cyan-500/40">
                        Official IMD Warning
                      </span>
                    )}
                  </div>
                  <div className="text-xs text-slate-400 mt-0.5 flex items-center space-x-2">
                    <span className="flex items-center"><MapPin className="w-3 h-3 mr-1 text-cyan-400" />{alt.district}</span>
                    <span>•</span>
                    <span className="flex items-center"><Clock className="w-3 h-3 mr-1 text-slate-400" />{alt.issueTime}</span>
                  </div>
                </div>
              </div>

              <div className="text-xs font-semibold px-3 py-1 rounded-xl bg-slate-950/80 text-slate-300 border border-slate-800">
                {alt.validity}
              </div>
            </div>

            <p className="text-sm text-slate-300 leading-relaxed bg-slate-950/40 p-3 rounded-2xl border border-slate-800/60">
              {alt.reason}
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div className="bg-slate-950/60 p-3 rounded-2xl border border-slate-800">
                <span className="font-semibold text-cyan-400 uppercase tracking-wider block mb-1">Measured Variables</span>
                <span className="text-slate-200 font-mono">{alt.measurements}</span>
              </div>

              <div className="bg-slate-950/60 p-3 rounded-2xl border border-slate-800">
                <span className="font-semibold text-amber-400 uppercase tracking-wider block mb-1">Recommended Precautions</span>
                <ul className="space-y-1 text-slate-300">
                  {alt.precautions.map((prec, idx) => (
                    <li key={idx} className="flex items-start space-x-1.5">
                      <ChevronRight className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
                      <span>{prec}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="text-[11px] text-slate-500 pt-2 border-t border-slate-800 flex items-center justify-between">
              <span>Source Attribution: {alt.source}</span>
              <span>ID: {alt.id}</span>
            </div>

          </div>
        ))}
      </div>

    </div>
  );
};
