import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { VerificationResult } from '../types/verification';
import { fetchHistoryById } from '../services/api';
import { ResultScreen } from '../components/ResultScreen';
import { ArrowLeft, Clock, AlertTriangle } from 'lucide-react';

export const HistoryDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [result, setResult] = useState<VerificationResult | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    setError(null);

    fetchHistoryById(id).then(({ data, error: err }) => {
      if (err) {
        setError(err);
      } else if (data) {
        setResult(data);
      }
      setLoading(false);
    });
  }, [id]);

  const handleBackToHistory = () => {
    navigate('/history');
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto my-12 p-8 text-center space-y-4">
        <div className="w-10 h-10 border-4 border-cyan-500/30 border-t-cyan-400 rounded-full animate-spin mx-auto" />
        <h3 className="text-sm font-mono font-bold text-slate-300 uppercase">
          Loading Stored Verification...
        </h3>
      </div>
    );
  }

  if (error || !result) {
    return (
      <div className="max-w-4xl mx-auto my-12 space-y-6">
        <button
          onClick={handleBackToHistory}
          className="px-4 py-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 hover:text-white text-xs font-mono font-bold flex items-center gap-2 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4 text-cyan-400" />
          <span>Back to Verification History</span>
        </button>

        <div className="glass-panel p-8 rounded-3xl border border-rose-500/40 text-center space-y-3">
          <AlertTriangle className="w-8 h-8 text-rose-400 mx-auto" />
          <h3 className="text-sm font-mono font-bold text-rose-300 uppercase">Verification Not Found</h3>
          <p className="text-xs text-slate-400 font-mono">
            {error || 'The requested verification session ID does not exist or has been deleted.'}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-4xl mx-auto my-6">
      
      {/* Back Button Bar */}
      <div className="flex items-center justify-between">
        <button
          onClick={handleBackToHistory}
          className="px-4 py-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 hover:text-white hover:border-cyan-500/40 text-xs font-mono font-bold transition-all flex items-center gap-2 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4 text-cyan-400" />
          <span>Back to Verification History</span>
        </button>

        <span className="text-xs font-mono text-slate-400 flex items-center gap-1.5">
          <Clock className="w-3.5 h-3.5 text-cyan-400" /> Stored Result Log
        </span>
      </div>

      {/* Reuse ResultScreen Component */}
      <ResultScreen result={result} onReset={handleBackToHistory} />

    </div>
  );
};
