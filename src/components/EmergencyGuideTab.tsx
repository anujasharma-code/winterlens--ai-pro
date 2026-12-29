import React from 'react';
import { ShieldAlert, PhoneCall, Snowflake, CloudFog, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { EMERGENCY_GUIDES } from '../data/weatherData';

interface EmergencyGuideTabProps {
  language: 'en' | 'hi';
}

export const EmergencyGuideTab: React.FC<EmergencyGuideTabProps> = ({ language }) => {
  return (
    <div className="space-y-6 animate-fadeIn">
      
      {/* Header */}
      <div className="rounded-3xl bg-slate-900/80 border border-cyan-500/30 p-6 sm:p-8 backdrop-blur-xl relative overflow-hidden">
        <div className="absolute right-0 top-0 w-80 h-80 bg-red-500/10 rounded-full blur-3xl pointer-events-none" />
        
        <div className="relative z-10">
          <div className="flex items-center space-x-2 text-red-400 text-xs font-semibold uppercase tracking-wider mb-2">
            <ShieldAlert className="w-4 h-4" />
            <span>Lifesaving Winter Safety Protocols</span>
          </div>
          <h2 className="text-2xl sm:text-4xl font-extrabold text-white">
            Emergency & Survival Guide
          </h2>
          <p className="text-slate-300 text-sm mt-1 max-w-2xl">
            Critical safety protocols for severe fog driving, black ice navigation, frostbite first aid, and emergency response directories.
          </p>
        </div>
      </div>

      {/* Guides Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {EMERGENCY_GUIDES.map((guide, idx) => (
          <div key={idx} className="rounded-3xl bg-slate-900/60 border border-slate-800 p-6 sm:p-8 backdrop-blur-xl hover:border-cyan-500/40 transition-all flex flex-col justify-between">
            <div>
              <div className="flex items-center space-x-3 mb-4">
                <div className="w-12 h-12 rounded-2xl bg-cyan-500/20 border border-cyan-400/40 flex items-center justify-center text-cyan-400">
                  {guide.icon === 'CloudFog' ? <CloudFog className="w-6 h-6" /> :
                   guide.icon === 'Snowflake' ? <Snowflake className="w-6 h-6" /> :
                   guide.icon === 'ShieldAlert' ? <ShieldAlert className="w-6 h-6" /> :
                   <PhoneCall className="w-6 h-6" />}
                </div>
                <h3 className="text-xl font-bold text-white">{guide.category}</h3>
              </div>

              {guide.items ? (
                <ul className="space-y-3">
                  {guide.items.map((item, i) => (
                    <li key={i} className="flex items-start space-x-3 text-sm text-slate-300">
                      <CheckCircle2 className="w-4 h-4 text-cyan-400 shrink-0 mt-1" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="space-y-3">
                  {guide.contacts?.map((contact, i) => (
                    <div key={i} className="bg-slate-950/50 p-4 rounded-2xl border border-slate-800 flex items-center justify-between">
                      <div>
                        <div className="text-sm font-bold text-white">{contact.name}</div>
                        <div className="text-xs text-slate-400">{contact.region}</div>
                      </div>
                      <a
                        href={`tel:${contact.number}`}
                        className="px-4 py-2 rounded-xl bg-cyan-500/20 border border-cyan-400/40 text-cyan-300 font-bold text-sm hover:bg-cyan-500/30 transition-all"
                      >
                        📞 {contact.number}
                      </a>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

    </div>
  );
};
