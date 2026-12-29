import React from 'react';
import { 
  CloudSnow, 
  CloudFog, 
  Navigation, 
  Bot, 
  Bell, 
  Users, 
  BarChart3, 
  ShieldAlert, 
  Globe, 
  MapPin,
  Clock,
  Sparkles,
  Settings,
  Presentation
} from 'lucide-react';
import { WeatherLocation, LOCATIONS } from '../data/weatherData';

interface NavbarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  selectedLocation: WeatherLocation;
  setSelectedLocation: (loc: WeatherLocation) => void;
  language: 'en' | 'hi';
  setLanguage: (lang: 'en' | 'hi') => void;
  unreadAlertsCount: number;
  onOpenApiConfig: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  selectedLocation,
  setSelectedLocation,
  language,
  setLanguage,
  unreadAlertsCount,
  onOpenApiConfig
}) => {
  const navItems = [
    { id: 'dashboard', label: language === 'hi' ? 'डैशबोर्ड' : 'Dashboard', icon: CloudSnow },
    { id: 'imd-reports', label: language === 'hi' ? 'IMD रिपोर्ट्स' : 'IMD Reports', icon: ShieldAlert },
    { id: 'fog', label: language === 'hi' ? 'कोहरा बुद्धिमत्ता' : 'Fog Intel', icon: CloudFog },
    { id: 'windows', label: language === 'hi' ? 'यात्रा विंडो' : 'Winter Window', icon: Navigation },
    { id: 'route', label: language === 'hi' ? 'रूट प्लानर' : 'Route Planner', icon: Navigation },
    { id: 'assistant', label: language === 'hi' ? 'एआई सहायक' : 'AI Assistant', icon: Bot },
    { id: 'slides', label: language === 'hi' ? 'गूगल स्लाइड्स' : 'Google Slides', icon: Presentation },
    { id: 'alerts', label: language === 'hi' ? 'स्मार्ट अलर्ट' : 'Smart Alerts', icon: Bell, badge: unreadAlertsCount },
    { id: 'community', label: language === 'hi' ? 'समुदाय रिपोर्ट' : 'Community', icon: Users },
    { id: 'analytics', label: language === 'hi' ? 'मौसम एनालिटिक्स' : 'Analytics', icon: BarChart3 },
    { id: 'emergency', label: language === 'hi' ? 'आपातकालीन गाइड' : 'Emergency', icon: ShieldAlert },
  ];

  return (
    <header className="sticky top-0 z-50 backdrop-blur-xl bg-slate-950/80 border-b border-cyan-500/20 text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          
          {/* Logo & Tagline */}
          <div className="flex items-center space-x-3 cursor-pointer" onClick={() => setActiveTab('dashboard')}>
            <div className="relative flex items-center justify-center w-11 h-11 rounded-xl bg-gradient-to-br from-cyan-500/30 to-blue-600/30 border border-cyan-400/40 shadow-lg shadow-cyan-500/20">
              <CloudFog className="w-6 h-6 text-cyan-400 animate-pulse" />
              <div className="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-cyan-400 animate-ping opacity-75" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="text-xl font-black tracking-wider bg-gradient-to-r from-cyan-400 via-blue-400 to-indigo-300 bg-clip-text text-transparent">
                  WINTERLENS<span className="text-cyan-400 font-light">AI</span>
                </span>
                <span className="text-[10px] uppercase tracking-widest px-1.5 py-0.5 rounded bg-cyan-500/10 text-cyan-400 border border-cyan-500/30">
                  PRO
                </span>
              </div>
              <p className="text-xs text-slate-400 hidden sm:block">
                {language === 'hi' ? 'मौसम समझें। सर्दी को मात दें।' : 'Understand the Weather. Outsmart the Winter.'}
              </p>
            </div>
          </div>

          {/* Location, Language & Settings Controls */}
          <div className="flex items-center space-x-3">
            
            {/* Location Selector */}
            <div className="relative group">
              <div className="flex items-center space-x-2 px-3 py-2 rounded-xl bg-slate-900/80 border border-slate-700/60 hover:border-cyan-500/50 transition-all cursor-pointer">
                <MapPin className="w-4 h-4 text-cyan-400 shrink-0" />
                <select
                  value={selectedLocation.id}
                  onChange={(e) => {
                    const found = LOCATIONS.find(loc => loc.id === e.target.value);
                    if (found) setSelectedLocation(found);
                  }}
                  className="bg-transparent text-sm font-medium text-slate-200 focus:outline-none cursor-pointer appearance-none pr-6"
                >
                  {LOCATIONS.map(loc => (
                    <option key={loc.id} value={loc.id} className="bg-slate-900 text-white">
                      {loc.name} ({loc.region})
                    </option>
                  ))}
                </select>
                <div className="absolute right-3 pointer-events-none text-slate-400 text-xs">▼</div>
              </div>
            </div>

            {/* Language Toggle */}
            <button
              onClick={() => setLanguage(language === 'en' ? 'hi' : 'en')}
              className="flex items-center space-x-1.5 px-3 py-2 rounded-xl bg-slate-900/80 border border-slate-700/60 hover:border-cyan-500/50 text-xs font-semibold text-cyan-300 transition-all cursor-pointer"
              title="Switch Language"
            >
              <Globe className="w-3.5 h-3.5 text-cyan-400" />
              <span>{language === 'en' ? 'हिन्दी' : 'English'}</span>
            </button>

            {/* API Config Settings Button */}
            <button
              onClick={onOpenApiConfig}
              className="p-2.5 rounded-xl bg-slate-900/80 border border-slate-700/60 hover:border-cyan-500/50 text-cyan-400 transition-all cursor-pointer shadow-md"
              title="API Configuration Settings"
            >
              <Settings className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Navigation Tabs Bar */}
        <div className="flex items-center space-x-1 overflow-x-auto pb-3 pt-1 scrollbar-none border-t border-slate-800/80">
          {navItems.map(item => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`relative flex items-center space-x-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-medium transition-all shrink-0 cursor-pointer ${
                  isActive
                    ? 'bg-gradient-to-r from-cyan-500/20 to-blue-600/20 text-cyan-300 border border-cyan-400/40 shadow-md shadow-cyan-500/10'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/50 border border-transparent'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-cyan-400' : 'text-slate-400'}`} />
                <span>{item.label}</span>
                {item.badge !== undefined && item.badge > 0 && (
                  <span className="absolute -top-1 -right-1 flex items-center justify-center w-5 h-5 rounded-full bg-cyan-500 text-slate-950 text-[10px] font-black animate-bounce">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>

      </div>
    </header>
  );
};
