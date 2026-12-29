import React, { useState, useEffect } from 'react';
import { 
  Presentation, 
  FileSpreadsheet, 
  Plus, 
  ExternalLink, 
  LogOut, 
  Loader2, 
  CloudFog, 
  CheckCircle2, 
  ShieldAlert, 
  RefreshCw,
  Sparkles
} from 'lucide-react';
import { User } from 'firebase/auth';
import { WeatherLocation } from '../data/weatherData';
import {
  initAuth,
  googleSignIn,
  logout,
  fetchUserPresentations,
  createWinterPresentation,
  exportToGoogleSheet,
  type DrivePresentationItem,
} from '../services/workspaceService';

interface GoogleSlidesTabProps {
  location: WeatherLocation;
  language: 'en' | 'hi';
}

export const GoogleSlidesTab: React.FC<GoogleSlidesTabProps> = ({ location, language }) => {
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);
  const [needsAuth, setNeedsAuth] = useState(true);
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [authNotice, setAuthNotice] = useState<string | null>(null);

  const [presentations, setPresentations] = useState<DrivePresentationItem[]>([]);
  const [loadingList, setLoadingList] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [notice, setNotice] = useState<{ success: boolean; text: string; link?: string } | null>(null);

  useEffect(() => {
    const unsubscribe = initAuth(
      (signedInUser, accessToken) => {
        setUser(signedInUser);
        setToken(accessToken);
        setNeedsAuth(false);
        setIsCheckingAuth(false);
        loadPresentations(accessToken);
      },
      () => {
        setUser(null);
        setToken(null);
        setNeedsAuth(true);
        setIsCheckingAuth(false);
      }
    );
    return unsubscribe;
  }, []);

  const loadPresentations = async (accessToken: string) => {
    setLoadingList(true);
    try {
      const items = await fetchUserPresentations(accessToken);
      setPresentations(items);
    } catch (err: any) {
      console.error('Failed to load presentations:', err);
    } finally {
      setLoadingList(false);
    }
  };

  const handleLogin = async () => {
    setIsLoggingIn(true);
    setAuthNotice(null);
    try {
      const result = await googleSignIn();
      if (result) {
        setUser(result.user);
        setToken(result.accessToken);
        setNeedsAuth(false);
        loadPresentations(result.accessToken);
      } else {
        setAuthNotice(
          language === 'hi'
            ? 'साइन-इन विंडो बंद कर दी गई थी। पुनः प्रयास करें।'
            : 'Sign-in window was closed. Please try again when ready.'
        );
      }
    } catch (err: any) {
      console.error('Sign-in failed:', err);
      setAuthNotice(
        language === 'hi'
          ? 'साइन-इन रद्द हो गया या पॉप-अप ब्लॉक हो गया। कृपया अनुमति दें और पुनः प्रयास करें।'
          : 'Sign-in was cancelled or blocked. Please allow pop-ups and try again.'
      );
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    setUser(null);
    setToken(null);
    setNeedsAuth(true);
    setPresentations([]);
  };

  const handleCreatePresentation = async () => {
    if (!token) return;
    const confirmed = window.confirm(
      language === 'hi'
        ? `क्या आप ${location.name} के लिए Google Slides पर नई विंटर ब्रीफिंग प्रेजेंटेशन बनाना चाहते हैं?`
        : `Create a new Google Slides Winter Briefing presentation for ${location.name}?`
    );
    if (!confirmed) return;

    setActionLoading(true);
    setNotice(null);
    try {
      const result = await createWinterPresentation(
        token,
        location.name,
        location.temp,
        location.visibility,
        location.fogRisk
      );
      setNotice({
        success: true,
        text: language === 'hi' ? 'प्रेजेंटेशन सफलतापूर्वक बनाई गई!' : 'Presentation created successfully!',
        link: result.presentationUrl,
      });
      loadPresentations(token);
    } catch (err: any) {
      setNotice({ success: false, text: err.message || 'Failed to create presentation.' });
    } finally {
      setActionLoading(false);
    }
  };

  const handleExportSheet = async () => {
    if (!token) return;
    const confirmed = window.confirm(
      language === 'hi'
        ? `क्या आप ${location.name} के मौसम डेटा को Google Sheets में एक्सपोर्ट करना चाहते हैं?`
        : `Export weather telemetry for ${location.name} to a new Google Sheet?`
    );
    if (!confirmed) return;

    setActionLoading(true);
    setNotice(null);
    try {
      const rows = [
        ['Metric', 'Value', 'Unit / Details'],
        ['Location', location.name, `${location.region}, ${location.country}`],
        ['Temperature', location.temp, '°C'],
        ['Feels Like', location.feelsLike, '°C'],
        ['Visibility', location.visibility, 'meters'],
        ['Humidity', location.humidity, '%'],
        ['Wind Speed', location.windSpeed, `km/h (${location.windDirection})`],
        ['Fog Risk', location.fogRisk, location.condition],
        ['Last Updated', location.lastUpdated, new Date().toISOString()],
      ];
      const result = await exportToGoogleSheet(token, location.name, rows);
      setNotice({
        success: true,
        text: language === 'hi' ? 'Google Sheet सफलतापूर्वक एक्सपोर्ट हो गई!' : 'Google Sheet exported successfully!',
        link: result.spreadsheetUrl,
      });
    } catch (err: any) {
      setNotice({ success: false, text: err.message || 'Failed to export spreadsheet.' });
    } finally {
      setActionLoading(false);
    }
  };

  if (isCheckingAuth) {
    return (
      <div className="flex items-center justify-center py-32">
        <Loader2 className="w-8 h-8 text-cyan-400 animate-spin" />
      </div>
    );
  }

  // Signed-out landing view adhering to Workspace integration rules
  if (needsAuth) {
    return (
      <div className="max-w-3xl mx-auto rounded-3xl bg-slate-900/90 border border-cyan-500/30 p-8 sm:p-12 backdrop-blur-xl text-center shadow-2xl relative overflow-hidden animate-fadeIn my-12">
        <div className="absolute top-0 right-0 w-80 h-80 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="w-16 h-16 rounded-3xl bg-gradient-to-br from-cyan-500/20 to-blue-600/20 border border-cyan-400/40 flex items-center justify-center mx-auto mb-6 text-cyan-400 shadow-lg shadow-cyan-500/20">
          <Presentation className="w-8 h-8" />
        </div>

        <h2 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight mb-3">
          Google Slides &amp; Sheets Workspace Hub
        </h2>
        <p className="text-slate-300 text-sm sm:text-base max-w-xl mx-auto leading-relaxed mb-8">
          Connect your Google account with permission to automatically generate winter weather briefing presentations in Google Slides and export real-time telemetry to Google Sheets.
        </p>

        {authNotice && (
          <div className="mb-6 p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-200 text-xs sm:text-sm">
            {authNotice}
          </div>
        )}

        {/* Official-style Sign in with Google Button */}
        <button
          onClick={handleLogin}
          disabled={isLoggingIn}
          className="gsi-material-button inline-flex items-center justify-center space-x-3 px-6 py-3.5 rounded-2xl bg-white hover:bg-slate-100 text-slate-900 font-bold text-sm shadow-xl transition-all cursor-pointer disabled:opacity-50 mx-auto"
        >
          {isLoggingIn ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin text-blue-600" />
              <span>Connecting to Google...</span>
            </>
          ) : (
            <>
              <svg version="1.1" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" className="w-5 h-5">
                <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"></path>
                <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"></path>
                <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"></path>
                <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"></path>
                <path fill="none" d="M0 0h48v48H0z"></path>
              </svg>
              <span>Sign in with Google</span>
            </>
          )}
        </button>
      </div>
    );
  }

  // Authenticated Workspace view
  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Header Bar */}
      <div className="rounded-3xl bg-slate-900/80 border border-cyan-500/30 p-6 sm:p-8 backdrop-blur-xl relative overflow-hidden flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="absolute right-0 top-0 w-72 h-72 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10">
          <div className="flex items-center space-x-2 text-cyan-400 text-xs font-semibold uppercase tracking-wider mb-1">
            <Presentation className="w-4 h-4" />
            <span>Google Slides &amp; Sheets Integration</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white">
            Workspace Presentation Hub
          </h2>
          <p className="text-slate-300 text-sm mt-1">
            Connected as <strong className="text-white">{user?.email || user?.displayName}</strong>. Create briefings or export telemetry instantly.
          </p>
        </div>

        <div className="flex items-center space-x-3 relative z-10">
          <button
            onClick={() => token && loadPresentations(token)}
            className="px-3.5 py-2 rounded-2xl bg-slate-800 hover:bg-slate-700 text-cyan-300 font-bold text-xs border border-slate-700 transition-all cursor-pointer flex items-center space-x-1.5"
            title="Refresh Presentations"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Refresh</span>
          </button>
          <button
            onClick={handleLogout}
            className="px-3.5 py-2 rounded-2xl bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 font-bold text-xs border border-rose-500/40 transition-all cursor-pointer flex items-center space-x-1.5"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>

      {/* Action Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Create Slides Card */}
        <div className="rounded-3xl bg-slate-900/70 border border-slate-800 p-6 sm:p-8 backdrop-blur-xl flex flex-col justify-between relative overflow-hidden shadow-xl">
          <div className="absolute top-0 right-0 w-48 h-48 bg-cyan-500/10 rounded-full blur-2xl pointer-events-none" />
          <div>
            <div className="w-12 h-12 rounded-2xl bg-cyan-500/15 border border-cyan-400/30 flex items-center justify-center text-cyan-400 mb-4">
              <Presentation className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold text-white mb-2">Create Weather Briefing Presentation</h3>
            <p className="text-slate-300 text-sm leading-relaxed mb-6">
              Instantly generate a new Google Slides presentation titled for <strong className="text-cyan-300">{location.name}</strong> containing live winter telemetry and fog intelligence data.
            </p>
          </div>
          <button
            onClick={handleCreatePresentation}
            disabled={actionLoading}
            className="w-full py-3 rounded-2xl bg-gradient-to-r from-cyan-500 to-blue-600 text-slate-950 font-extrabold text-sm hover:opacity-90 disabled:opacity-50 transition-all shadow-lg shadow-cyan-500/20 cursor-pointer flex items-center justify-center space-x-2"
          >
            {actionLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
            <span>Create Slides Presentation</span>
          </button>
        </div>

        {/* Export to Sheets Card */}
        <div className="rounded-3xl bg-slate-900/70 border border-slate-800 p-6 sm:p-8 backdrop-blur-xl flex flex-col justify-between relative overflow-hidden shadow-xl">
          <div className="absolute top-0 right-0 w-48 h-48 bg-emerald-500/10 rounded-full blur-2xl pointer-events-none" />
          <div>
            <div className="w-12 h-12 rounded-2xl bg-emerald-500/15 border border-emerald-400/30 flex items-center justify-center text-emerald-400 mb-4">
              <FileSpreadsheet className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold text-white mb-2">Export Telemetry to Google Sheets</h3>
            <p className="text-slate-300 text-sm leading-relaxed mb-6">
              Export current weather telemetry metrics (temperature, visibility, humidity, wind, and risk level) for <strong className="text-emerald-300">{location.name}</strong> to a new Google Sheet.
            </p>
          </div>
          <button
            onClick={handleExportSheet}
            disabled={actionLoading}
            className="w-full py-3 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-600 text-slate-950 font-extrabold text-sm hover:opacity-90 disabled:opacity-50 transition-all shadow-lg shadow-emerald-500/20 cursor-pointer flex items-center justify-center space-x-2"
          >
            {actionLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
            <span>Export to Google Sheet</span>
          </button>
        </div>
      </div>

      {/* Success / Error Notice Banner */}
      {notice && (
        <div className={`p-5 rounded-2xl border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 ${
          notice.success ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-200' : 'bg-rose-500/15 border-rose-500/40 text-rose-200'
        }`}>
          <div className="flex items-center space-x-3">
            {notice.success ? <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" /> : <ShieldAlert className="w-5 h-5 text-rose-400 shrink-0" />}
            <span className="text-sm font-medium">{notice.text}</span>
          </div>
          {notice.link && (
            <a
              href={notice.link}
              target="_blank"
              rel="noopener noreferrer"
              className="px-4 py-2 rounded-xl bg-cyan-500 text-slate-950 font-bold text-xs hover:bg-cyan-400 transition-all flex items-center space-x-1.5 shrink-0"
            >
              <span>Open in Google Drive</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          )}
        </div>
      )}

      {/* Presentations List */}
      <div className="rounded-3xl bg-slate-900/60 border border-slate-800 p-6 sm:p-8 backdrop-blur-xl">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-bold text-white flex items-center space-x-2">
            <Presentation className="w-5 h-5 text-cyan-400" />
            <span>Your Google Slides Presentations</span>
          </h3>
          <span className="text-xs text-slate-400">{presentations.length} found</span>
        </div>

        {loadingList ? (
          <div className="flex items-center justify-center py-16">
            <Loader2 className="w-6 h-6 text-cyan-400 animate-spin" />
          </div>
        ) : presentations.length === 0 ? (
          <div className="text-center py-16 text-slate-400 text-sm">
            No Google Slides presentations found in your Google Drive. Click <strong className="text-white">Create Weather Briefing Presentation</strong> above to create your first one!
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {presentations.map((item) => (
              <div
                key={item.id}
                className="bg-slate-950/60 border border-slate-800 hover:border-cyan-500/40 rounded-2xl p-4 flex flex-col justify-between transition-all"
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <h4 className="font-semibold text-white text-sm line-clamp-2">{item.name}</h4>
                    <div className="w-8 h-8 rounded-xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400 shrink-0">
                      <Presentation className="w-4 h-4" />
                    </div>
                  </div>
                  {item.modifiedTime && (
                    <p className="text-[11px] text-slate-400">
                      Modified: {new Date(item.modifiedTime).toLocaleDateString()}
                    </p>
                  )}
                </div>

                {item.webViewLink && (
                  <a
                    href={item.webViewLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-4 pt-3 border-t border-slate-800 text-xs font-semibold text-cyan-400 hover:text-cyan-300 flex items-center justify-between"
                  >
                    <span>Open Presentation</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
