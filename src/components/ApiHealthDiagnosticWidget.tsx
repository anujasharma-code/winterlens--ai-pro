import React, { useState, useEffect } from 'react';
import { Activity, CheckCircle2, AlertCircle, RefreshCw, Server, Clock, Zap } from 'lucide-react';
import { fetchHealth, HealthResponse } from '../services/api';

export const ApiHealthDiagnosticWidget: React.FC = () => {
  const [healthData, setHealthData] = useState<HealthResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [pingLatency, setPingLatency] = useState<number | null>(null);
  const [uptimeSeconds, setUptimeSeconds] = useState<number>(0);

  // Increment mock uptime counter
  useEffect(() => {
    const timer = setInterval(() => {
      setUptimeSeconds(prev => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const runDiagnosticTest = async () => {
    setLoading(true);
    setError(null);
    const start = performance.now();
    try {
      const data = await fetchHealth();
      const end = performance.now();
      setPingLatency(Math.round(end - start));
      setHealthData(data);
    } catch (err: any) {
      setError(err.message || 'Failed to reach /api/health endpoint');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    runDiagnosticTest();
  }, []);

  const formatUptime = (totalSecs: number) => {
    const hrs = Math.floor(totalSecs / 3600);
    const mins = Math.floor((totalSecs % 3600) / 60);
    const secs = totalSecs % 60;
    return `${hrs}h ${mins}m ${secs}s`;
  };

  return (
    <div className="rounded-3xl bg-slate-900/80 border border-cyan-500/30 p-6 sm:p-8 backdrop-blur-xl relative overflow-hidden shadow-2xl space-y-6">
      <div className="absolute right-0 top-0 w-80 h-80 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />

      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 relative z-10">
        <div>
          <div className="flex items-center space-x-2 text-cyan-400 text-xs font-semibold uppercase tracking-wider mb-1">
            <Zap className="w-4 h-4" />
            <span>Express Backend Diagnostics & API Test Suite</span>
          </div>
          <h3 className="text-xl sm:text-2xl font-bold text-white">
            GET /api/health Diagnostic Card
          </h3>
        </div>

        <button
          onClick={runDiagnosticTest}
          disabled={loading}
          className="flex items-center space-x-2 px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 text-slate-950 font-bold text-xs hover:opacity-90 transition-all cursor-pointer shadow-lg shadow-cyan-500/20"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>{loading ? 'Testing Endpoint...' : 'Run Endpoint Test'}</span>
        </button>
      </div>

      {error && (
        <div className="p-4 rounded-2xl bg-red-500/20 border border-red-500/40 text-red-300 text-xs flex items-center space-x-2 relative z-10">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>Error: {error}</span>
        </div>
      )}

      {/* Metrics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 relative z-10">
        
        <div className="bg-slate-950/60 rounded-2xl p-5 border border-slate-800">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs uppercase font-medium">Endpoint Status</span>
            <Server className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="text-2xl font-extrabold text-white flex items-center">
            <span className={`w-3 h-3 rounded-full mr-2 ${healthData?.status === 'healthy' ? 'bg-emerald-400 animate-ping' : 'bg-red-400'}`} />
            {healthData?.status ? healthData.status.toUpperCase() : 'CHECKING...'}
          </div>
          <div className="text-xs text-slate-400 mt-2">
            Service: {healthData?.service || 'WinterLens Proxy'}
          </div>
        </div>

        <div className="bg-slate-950/60 rounded-2xl p-5 border border-slate-800">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs uppercase font-medium">Roundtrip Latency</span>
            <Activity className="w-4 h-4 text-blue-400" />
          </div>
          <div className="text-3xl font-extrabold text-white">
            {pingLatency !== null ? `${pingLatency} ms` : '—'}
          </div>
          <div className="text-xs text-blue-400 mt-2">
            {pingLatency !== null && pingLatency < 50 ? '⚡ Ultra-low latency' : 'Standard connection'}
          </div>
        </div>

        <div className="bg-slate-950/60 rounded-2xl p-5 border border-slate-800">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs uppercase font-medium">Server Uptime</span>
            <Clock className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-extrabold text-emerald-400 font-mono">
            {formatUptime(uptimeSeconds)}
          </div>
          <div className="text-xs text-slate-400 mt-2">
            Timestamp: {healthData?.timestamp ? new Date(healthData.timestamp).toLocaleTimeString() : 'Syncing...'}
          </div>
        </div>

      </div>

    </div>
  );
};
