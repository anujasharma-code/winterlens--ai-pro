import React, { useState, useEffect } from 'react';
import { Settings, X, CheckCircle2, ShieldAlert, Key, Globe, Loader2, Plus, Trash2 } from 'lucide-react';
import { getStoredApiKeys, saveStoredApiKeys } from '../services/geminiService';

interface ApiConfigModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ApiConfigModal: React.FC<ApiConfigModalProps> = ({ isOpen, onClose }) => {
  const [apiKeys, setApiKeys] = useState<string[]>(['', '', '', '']);
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<{ success: boolean; message: string } | null>(null);

  useEffect(() => {
    if (isOpen) {
      const stored = getStoredApiKeys();
      const padded = [0, 1, 2, 3].map((i) => stored[i] || '');
      setApiKeys(padded);
      setTestResult(null);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleKeyChange = (index: number, val: string) => {
    const updated = [...apiKeys];
    updated[index] = val;
    setApiKeys(updated);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    saveStoredApiKeys(apiKeys);
    onClose();
  };

  const handleTestConnection = async () => {
    setTesting(true);
    setTestResult(null);
    const validKeys = apiKeys.filter((k) => k.trim().length > 0);
    if (validKeys.length === 0) {
      setTestResult({ success: false, message: 'Please enter at least one Gemini API key.' });
      setTesting(false);
      return;
    }

    try {
      // Test first active key against gemini-1.5-flash
      const testKey = validKeys[0];
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${testKey}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ contents: [{ parts: [{ text: 'Ping' }] }] }),
        }
      );
      if (res.ok) {
        setTestResult({ success: true, message: `Connected successfully with gemini-1.5-flash! (${validKeys.length} key(s) configured for rotation)` });
      } else {
        const errJson = await res.json().catch(() => ({}));
        setTestResult({
          success: false,
          message: `API test failed (HTTP ${res.status}): ${errJson?.error?.message || res.statusText}`,
        });
      }
    } catch (err: any) {
      setTestResult({ success: false, message: err.message || 'Failed to reach Gemini API endpoint.' });
    } finally {
      setTesting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md">
      <div className="w-full max-w-lg rounded-3xl bg-slate-900 border border-cyan-500/40 p-6 sm:p-8 shadow-2xl relative animate-fadeIn">
        
        <div className="flex items-center justify-between pb-4 border-b border-slate-800 mb-6">
          <div className="flex items-center space-x-2 text-cyan-400">
            <Settings className="w-5 h-5 animate-spin-slow" />
            <h3 className="text-xl font-bold text-white">Gemini API Key Rotation Settings</h3>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-slate-800 text-slate-300 hover:bg-slate-700 transition-all cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSave} className="space-y-4">
          <p className="text-xs text-slate-300 leading-relaxed">
            Enter 3-4 Gemini API keys. If one key hits a rate limit (429 / quota exceeded), WinterLens AI automatically switches to the next key with exponential backoff and falls back to a built-in offline knowledge base if needed.
          </p>

          <div className="space-y-3">
            {apiKeys.map((keyVal, idx) => (
              <div key={idx}>
                <label className="text-[11px] uppercase font-semibold text-slate-400 block mb-1 flex items-center">
                  <Key className="w-3 h-3 text-cyan-400 mr-1.5" />
                  Gemini API Key #{idx + 1} {idx === 0 && '(Primary)'}
                </label>
                <input
                  type="password"
                  value={keyVal}
                  onChange={(e) => handleKeyChange(idx, e.target.value)}
                  placeholder={`AIzaSy... (Key #${idx + 1})`}
                  className="w-full bg-slate-950 border border-slate-700 rounded-2xl px-4 py-2.5 text-sm text-white placeholder-slate-600 focus:outline-none focus:border-cyan-500 transition-all font-mono"
                />
              </div>
            ))}
          </div>

          {testResult && (
            <div className={`p-4 rounded-2xl border text-xs flex items-start space-x-2 ${
              testResult.success 
                ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-300' 
                : 'bg-red-500/20 border-red-500/40 text-red-300'
            }`}>
              {testResult.success ? <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400 mt-0.5" /> : <ShieldAlert className="w-4 h-4 shrink-0 text-red-400 mt-0.5" />}
              <span className="leading-relaxed">{testResult.message}</span>
            </div>
          )}

          <div className="flex items-center justify-between pt-4 border-t border-slate-800">
            <button
              type="button"
              onClick={handleTestConnection}
              disabled={testing}
              className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-cyan-300 font-bold text-xs border border-slate-700 transition-all cursor-pointer flex items-center space-x-2"
            >
              {testing && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              <span>Test API Keys</span>
            </button>

            <div className="flex items-center space-x-3">
              <button
                type="button"
                onClick={onClose}
                className="px-5 py-2.5 rounded-xl bg-slate-800 text-slate-300 text-xs font-semibold hover:bg-slate-700 transition-all cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 text-slate-950 font-bold text-xs hover:opacity-90 transition-all shadow-lg shadow-cyan-500/20 cursor-pointer"
              >
                Save Keys
              </button>
            </div>
          </div>
        </form>

      </div>
    </div>
  );
};
