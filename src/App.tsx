import React, { useState } from 'react';
import { Navbar } from './components/Navbar';
import { DashboardTab } from './components/DashboardTab';
import { FogIntelligenceTab } from './components/FogIntelligenceTab';
import { WinterWindowTab } from './components/WinterWindowTab';
import { AiAssistantTab } from './components/AiAssistantTab';
import { SmartAlertsTab } from './components/SmartAlertsTab';
import { CommunityReportsTab } from './components/CommunityReportsTab';
import { WeatherAnalyticsTab } from './components/WeatherAnalyticsTab';
import { EmergencyGuideTab } from './components/EmergencyGuideTab';
import { ImdReportsTab } from './components/ImdReportsTab';
import { RoutePlannerTab } from './components/RoutePlannerTab';
import { GoogleSlidesTab } from './components/GoogleSlidesTab';
import { PdfReportModal } from './components/PdfReportModal';
import { ApiConfigModal } from './components/ApiConfigModal';
import { LOCATIONS, WeatherLocation } from './data/weatherData';

export default function App() {
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [selectedLocation, setSelectedLocation] = useState<WeatherLocation>(LOCATIONS[0]);
  const [language, setLanguage] = useState<'en' | 'hi'>('en');
  const [isPdfModalOpen, setIsPdfModalOpen] = useState(false);
  const [isApiConfigOpen, setIsApiConfigOpen] = useState(false);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 selection:bg-cyan-500 selection:text-slate-950 font-sans antialiased relative overflow-x-hidden">

      {/* Background Atmospheric Glows */}
      <div className="absolute top-0 left-1/4 w-[600px] h-[600px] bg-cyan-600/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute top-1/3 right-1/4 w-[500px] h-[500px] bg-blue-600/10 rounded-full blur-[120px] pointer-events-none" />
      
      {/* Navigation Header */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        selectedLocation={selectedLocation}
        setSelectedLocation={setSelectedLocation}
        language={language}
        setLanguage={setLanguage}
        unreadAlertsCount={2}
        onOpenApiConfig={() => setIsApiConfigOpen(true)}
      />

      {/* Main Container */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 relative z-10">
        {activeTab === 'dashboard' && (
          <DashboardTab
            location={selectedLocation}
            setActiveTab={setActiveTab}
            language={language}
            onOpenPdfModal={() => setIsPdfModalOpen(true)}
          />
        )}

        {activeTab === 'imd-reports' && (
          <ImdReportsTab
            onSelectLocation={(loc) => {
              setSelectedLocation(loc);
              setActiveTab('dashboard');
            }}
            language={language}
          />
        )}
        {activeTab === 'fog' && (
          <FogIntelligenceTab
            location={selectedLocation}
            language={language}
          />
        )}
        {activeTab === 'windows' && (
          <WinterWindowTab
            location={selectedLocation}
            language={language}
          />
        )}
        {activeTab === 'route' && (
          <RoutePlannerTab
            language={language}
          />
        )}
        {activeTab === 'assistant' && (
          <AiAssistantTab
            location={selectedLocation}
            language={language}
          />
        )}
        {activeTab === 'slides' && (
          <GoogleSlidesTab
            location={selectedLocation}
            language={language}
          />
        )}
        {activeTab === 'alerts' && (
          <SmartAlertsTab
            currentLocation={selectedLocation}
            language={language}
          />
        )}
        {activeTab === 'community' && (
          <CommunityReportsTab
            currentLocation={selectedLocation}
            language={language}
          />
        )}
        {activeTab === 'analytics' && (
          <WeatherAnalyticsTab
            location={selectedLocation}
            language={language}
          />
        )}
        {activeTab === 'emergency' && (
          <EmergencyGuideTab
            language={language}
          />
        )}
      </main>

      {/* Modals */}
      <PdfReportModal
        location={selectedLocation}
        isOpen={isPdfModalOpen}
        onClose={() => setIsPdfModalOpen(false)}
        language={language}
      />

      <ApiConfigModal
        isOpen={isApiConfigOpen}
        onClose={() => setIsApiConfigOpen(false)}
      />

      {/* Footer */}
      <footer className="border-t border-slate-900 bg-slate-950/80 py-8 mt-20 relative z-10 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>
            <span className="font-bold text-slate-300">WINTERLENS AI PRO</span> — India Weather Intelligence & Fog Monitoring Platform
          </div>
          <div className="flex items-center space-x-6 text-slate-400">
            <span>IMD AWS Telemetry</span>
            <span>•</span>
            <span>Open-Meteo Live Weather</span>
            <span>•</span>
            <span>AWS Serverless Architecture</span>
          </div>
        </div>
      </footer>

    </div>
  );
}
