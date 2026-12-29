import React, { useState, useEffect } from 'react';
import { Users, Plus, ThumbsUp, ShieldCheck, AlertCircle, CheckCircle2, MapPin, Clock, Loader2, Mic, MicOff } from 'lucide-react';
import { WeatherLocation } from '../data/weatherData';

interface Report {
  id: string;
  location: string;
  condition: 'Dense Fog' | 'Moderate Fog' | 'Clear' | 'Snow / Ice' | 'Freezing Rain';
  visibility: number;
  comment: string;
  author: string;
  timestamp: string;
  verified: boolean;
  upvotes: number;
}

interface CommunityReportsTabProps {
  currentLocation: WeatherLocation;
  language: 'en' | 'hi';
}

export const CommunityReportsTab: React.FC<CommunityReportsTabProps> = ({ currentLocation, language }) => {
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);

  // New report form state
  const [condition, setCondition] = useState<'Dense Fog' | 'Moderate Fog' | 'Clear' | 'Snow / Ice' | 'Freezing Rain'>('Dense Fog');
  const [visibility, setVisibility] = useState(50);
  const [comment, setComment] = useState('');
  const [author, setAuthor] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [isRecording, setIsRecording] = useState(false);

  const fetchReports = async () => {
    try {
      const res = await fetch('/api/reports');
      const data = await res.json();
      setReports(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
  }, []);

  const handleUpvote = async (id: string) => {
    try {
      const res = await fetch(`/api/reports/${id}/upvote`, { method: 'POST' });
      if (res.ok) {
        const updated = await res.json();
        setReports(prev => prev.map(r => r.id === id ? updated : r));
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Web Speech API Voice-to-Text Dictation for Drivers
  const toggleSpeechRecognition = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert('Speech Recognition is not supported in this browser. Please use Google Chrome or Safari.');
      return;
    }

    if (isRecording) {
      setIsRecording(false);
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = language === 'hi' ? 'hi-IN' : 'en-IN';
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => {
      setIsRecording(true);
    };

    recognition.onresult = (event: any) => {
      let transcript = '';
      for (let i = event.resultIndex; i < event.results.length; i++) {
        transcript += event.results[i][0].transcript;
      }
      setComment(transcript);
    };

    recognition.onerror = (event: any) => {
      console.error('Speech recognition error', event.error);
      setIsRecording(false);
    };

    recognition.onend = () => {
      setIsRecording(false);
    };

    recognition.start();
  };

  const handleSubmitReport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!comment.trim()) return;

    setSubmitting(true);
    try {
      const res = await fetch('/api/reports', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          location: currentLocation.name,
          condition,
          visibility,
          comment,
          author: author.trim() || 'Anonymous Traveler'
        })
      });

      if (res.ok) {
        const newRep = await res.json();
        setReports(prev => [newRep, ...prev]);
        setShowModal(false);
        setComment('');
        setAuthor('');
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      
      {/* Header */}
      <div className="rounded-3xl bg-slate-900/80 border border-cyan-500/30 p-6 sm:p-8 backdrop-blur-xl relative overflow-hidden">
        <div className="absolute right-0 top-0 w-80 h-80 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />
        
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 relative z-10">
          <div>
            <div className="flex items-center space-x-2 text-cyan-400 text-xs font-semibold uppercase tracking-wider mb-2">
              <Users className="w-4 h-4" />
              <span>Crowdsourced Winter Safety Network</span>
            </div>
            <h2 className="text-2xl sm:text-4xl font-extrabold text-white">
              Community Visibility Reports
            </h2>
            <p className="text-slate-300 text-sm mt-1 max-w-2xl">
              Real-time eyewitness ground reports submitted by travelers and highway drivers. Dictate reports hands-free using voice recognition.
            </p>
          </div>

          <button
            onClick={() => setShowModal(true)}
            className="px-5 py-3 rounded-2xl bg-gradient-to-r from-cyan-500 to-blue-600 text-slate-950 font-bold text-sm shadow-lg shadow-cyan-500/20 hover:opacity-90 transition-all cursor-pointer flex items-center space-x-2"
          >
            <Plus className="w-4 h-4" />
            <span>Submit Ground Report</span>
          </button>
        </div>
      </div>

      {/* Reports Feed */}
      {loading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="w-8 h-8 text-cyan-400 animate-spin" />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {reports.map((report) => (
            <div key={report.id} className="rounded-3xl bg-slate-900/60 border border-slate-800 p-6 backdrop-blur-xl hover:border-cyan-500/40 transition-all flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center space-x-2 text-xs font-semibold text-cyan-400">
                    <MapPin className="w-3.5 h-3.5" />
                    <span>{report.location}</span>
                  </div>

                  {report.verified ? (
                    <span className="flex items-center text-[11px] px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                      <ShieldCheck className="w-3 h-3 mr-1" />
                      Verified Official
                    </span>
                  ) : (
                    <span className="flex items-center text-[11px] px-2.5 py-1 rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/30">
                      <AlertCircle className="w-3 h-3 mr-1" />
                      Unverified Crowdsource
                    </span>
                  )}
                </div>

                <div className="flex items-center justify-between mb-3">
                  <span className="text-lg font-bold text-white">{report.condition}</span>
                  <span className="text-xs font-semibold px-3 py-1 rounded-xl bg-cyan-500/10 text-cyan-300 border border-cyan-500/20">
                    Visibility: {report.visibility}m
                  </span>
                </div>

                <p className="text-slate-300 text-sm leading-relaxed bg-slate-950/40 p-4 rounded-2xl border border-slate-800/80 mb-4">
                  "{report.comment}"
                </p>
              </div>

              <div className="flex items-center justify-between pt-4 border-t border-slate-800 text-xs text-slate-400">
                <div className="flex items-center space-x-2">
                  <span className="font-semibold text-slate-300">{report.author}</span>
                  <span>•</span>
                  <span className="flex items-center">
                    <Clock className="w-3 h-3 mr-1" />
                    {report.timestamp}
                  </span>
                </div>

                <button
                  onClick={() => handleUpvote(report.id)}
                  className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-800 hover:border-cyan-500/50 text-cyan-300 transition-all cursor-pointer"
                >
                  <ThumbsUp className="w-3.5 h-3.5" />
                  <span className="font-bold">{report.upvotes}</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Submit Report Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
          <div className="w-full max-w-lg rounded-3xl bg-slate-900 border border-cyan-500/40 p-6 sm:p-8 shadow-2xl">
            <h3 className="text-xl font-bold text-white mb-2">Submit Community Visibility Report</h3>
            <p className="text-slate-400 text-xs mb-6">Use voice dictation to speak your hazard description hands-free while driving.</p>

            <form onSubmit={handleSubmitReport} className="space-y-4">
              <div>
                <label className="text-xs uppercase font-semibold text-slate-400 block mb-1.5">Weather Condition</label>
                <select
                  value={condition}
                  onChange={(e: any) => setCondition(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-2xl px-4 py-3 text-sm text-white focus:outline-none focus:border-cyan-500"
                >
                  <option value="Dense Fog">Dense Fog (&lt;50m)</option>
                  <option value="Moderate Fog">Moderate Fog (50-200m)</option>
                  <option value="Clear">Clear Haze</option>
                  <option value="Snow / Ice">Snow / Ice on Road</option>
                  <option value="Freezing Rain">Freezing Rain</option>
                </select>
              </div>

              <div>
                <label className="text-xs uppercase font-semibold text-slate-400 block mb-1.5">Estimated Visibility (Meters)</label>
                <input
                  type="number"
                  min="10"
                  max="2000"
                  value={visibility}
                  onChange={(e) => setVisibility(Number(e.target.value))}
                  className="w-full bg-slate-950 border border-slate-700 rounded-2xl px-4 py-3 text-sm text-white focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs uppercase font-semibold text-slate-400">Eyewitness Observation</label>
                  <button
                    type="button"
                    onClick={toggleSpeechRecognition}
                    className={`flex items-center space-x-1.5 px-3 py-1 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                      isRecording 
                        ? 'bg-red-500 text-white animate-pulse' 
                        : 'bg-cyan-500/20 text-cyan-300 border border-cyan-400/40 hover:bg-cyan-500/30'
                    }`}
                  >
                    <Mic className="w-3.5 h-3.5" />
                    <span>{isRecording ? 'Listening (Speak now)...' : 'Dictate (Voice)'}</span>
                  </button>
                </div>
                <textarea
                  rows={3}
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="e.g. Traffic crawling on flyover, headlights essential... or click Dictate"
                  className="w-full bg-slate-950 border border-slate-700 rounded-2xl px-4 py-3 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
                  required
                />
              </div>

              <div>
                <label className="text-xs uppercase font-semibold text-slate-400 block mb-1.5">Your Name (Optional)</label>
                <input
                  type="text"
                  value={author}
                  onChange={(e) => setAuthor(e.target.value)}
                  placeholder="e.g. Rohit Sharma"
                  className="w-full bg-slate-950 border border-slate-700 rounded-2xl px-4 py-3 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div className="flex justify-end space-x-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-5 py-2.5 rounded-2xl bg-slate-800 text-slate-300 text-sm font-semibold hover:bg-slate-700 transition-all cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-6 py-2.5 rounded-2xl bg-gradient-to-r from-cyan-500 to-blue-600 text-slate-950 font-bold text-sm hover:opacity-90 transition-all shadow-lg shadow-cyan-500/20 cursor-pointer flex items-center space-x-2"
                >
                  {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                  <span>Post Report</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
