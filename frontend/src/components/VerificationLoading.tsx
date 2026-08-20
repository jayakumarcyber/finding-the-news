import React, { useEffect, useState, useRef } from 'react';
import { VerificationStep, PipelineVerificationResponse } from '../types/verification';
import { verifyNewsClaimPipeline } from '../services/api';
import { Loader2, ShieldCheck, Check, Sparkles, AlertCircle, RefreshCw } from 'lucide-react';

interface VerificationLoadingProps {
  claimText: string;
  onComplete: (data: PipelineVerificationResponse | null) => void;
}

export const VerificationLoading: React.FC<VerificationLoadingProps> = ({ claimText, onComplete }) => {
  const [steps, setSteps] = useState<VerificationStep[]>([
    { id: '01', label: 'Claim received & validated', detail: 'Evaluating input length and claim syntax', status: 'active' },
    { id: '02', label: 'Searching real-time web sources', detail: 'Formulating verification queries and searching live streams', status: 'pending' },
    { id: '03', label: 'Normalizing & deduplicating citations', detail: 'Stripping tracking params and filtering unique articles', status: 'pending' },
    { id: '04', label: 'Analyzing evidence with AI engine', detail: 'Deconstructing sub-claims and checking source stance', status: 'pending' },
    { id: '05', label: 'Generating verdict report', detail: 'Synthesizing evidence metrics and evidence confidence score', status: 'pending' },
  ]);

  const [currentStepIndex, setCurrentStepIndex] = useState<number>(0);
  const [progressPercent, setProgressPercent] = useState<number>(15);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const pipelineResultRef = useRef<PipelineVerificationResponse | null>(null);
  const pipelineCompletedRef = useRef<boolean>(false);

  const startPipeline = async () => {
    setErrorMsg(null);
    const { data, error } = await verifyNewsClaimPipeline(claimText);
    if (error || !data) {
      setErrorMsg(error || 'Failed to complete verification pipeline.');
    } else {
      pipelineResultRef.current = data;
    }
    pipelineCompletedRef.current = true;
  };

  useEffect(() => {
    startPipeline();

    const totalSteps = steps.length;
    const intervalTime = 700;

    const timer = setInterval(() => {
      setCurrentStepIndex((prev) => {
        const next = prev + 1;

        if (next >= totalSteps) {
          if (pipelineCompletedRef.current) {
            clearInterval(timer);
            setTimeout(() => onComplete(pipelineResultRef.current), 300);
          }
          return prev;
        }

        setSteps((prevSteps) =>
          prevSteps.map((step, idx) => {
            if (idx < next) return { ...step, status: 'completed' };
            if (idx === next) return { ...step, status: 'active' };
            return { ...step, status: 'pending' };
          })
        );

        setProgressPercent(Math.round(((next + 1) / totalSteps) * 100));
        return next;
      });
    }, intervalTime);

    return () => clearInterval(timer);
  }, []);

  return (
    <div className="glass-panel-glow rounded-3xl p-6 sm:p-8 max-w-3xl mx-auto my-8 relative overflow-hidden">
      
      {/* Header */}
      <div className="flex items-center justify-between mb-6 pb-4 border-b border-slate-800/80">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-cyan-950/80 border border-cyan-500/40 flex items-center justify-center text-cyan-400">
            <Loader2 className="w-5 h-5 animate-spin text-cyan-400" />
          </div>
          <div>
            <h3 className="text-lg font-bold font-mono text-white tracking-wide flex items-center gap-2">
              <span>VERIFYING NEWS CLAIM</span>
              <Sparkles className="w-4 h-4 text-cyan-400 animate-pulse" />
            </h3>
            <p className="text-xs text-slate-400 font-mono">
              Running search retrieval & AI evidence analysis engine...
            </p>
          </div>
        </div>
        <span className="text-xs font-mono font-bold text-cyan-400 px-3 py-1 rounded-full bg-cyan-950 border border-cyan-500/30">
          {progressPercent}%
        </span>
      </div>

      {/* Input Claim Display */}
      <div className="mb-6 p-4 rounded-xl bg-slate-950/80 border border-slate-800 text-xs font-mono text-slate-300">
        <span className="text-cyan-400 block mb-1 text-[10px] uppercase tracking-wider">Target Statement:</span>
        <p className="italic font-sans text-sm text-slate-200 line-clamp-2">"{claimText}"</p>
      </div>

      {/* Progress Bar */}
      <div className="w-full bg-slate-900 rounded-full h-2 mb-8 overflow-hidden border border-slate-800">
        <div
          className="bg-linear-to-r from-cyan-500 via-sky-400 to-blue-600 h-2 rounded-full transition-all duration-500 shadow-[0_0_15px_rgba(6,182,212,0.5)]"
          style={{ width: `${progressPercent}%` }}
        ></div>
      </div>

      {/* Error State */}
      {errorMsg ? (
        <div className="p-4 rounded-2xl bg-rose-950/60 border border-rose-500/40 text-rose-300 text-sm space-y-3 mb-6">
          <div className="flex items-center gap-2 font-mono font-bold">
            <AlertCircle className="w-5 h-5 text-rose-400" />
            <span>Verification Pipeline Interrupted</span>
          </div>
          <p className="text-xs font-sans text-slate-300">{errorMsg}</p>
          <button
            onClick={startPipeline}
            className="px-4 py-2 rounded-xl bg-rose-900 text-rose-200 hover:bg-rose-800 text-xs font-mono flex items-center gap-2 cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" /> Retry Verification
          </button>
        </div>
      ) : (
        /* Animated Step List */
        <div className="space-y-4">
          {steps.map((step, idx) => {
            const isActive = idx === currentStepIndex;
            const isCompleted = step.status === 'completed';

            return (
              <div
                key={step.id}
                className={`flex items-start gap-4 p-3.5 rounded-xl border transition-all duration-300 ${
                  isActive
                    ? 'bg-cyan-950/40 border-cyan-500/40 shadow-sm'
                    : isCompleted
                    ? 'bg-slate-900/50 border-slate-800/80 text-slate-400'
                    : 'bg-slate-950/30 border-slate-900 opacity-50'
                }`}
              >
                <div
                  className={`w-7 h-7 rounded-lg flex items-center justify-center font-mono text-xs font-bold shrink-0 ${
                    isCompleted
                      ? 'bg-emerald-950 border border-emerald-500/40 text-emerald-400'
                      : isActive
                      ? 'bg-cyan-950 border border-cyan-400 text-cyan-300 shadow-[0_0_10px_rgba(6,182,212,0.3)]'
                      : 'bg-slate-900 border border-slate-800 text-slate-500'
                  }`}
                >
                  {isCompleted ? <Check className="w-3.5 h-3.5" /> : step.id}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <h4
                      className={`text-sm font-semibold font-mono ${
                        isActive ? 'text-cyan-300' : isCompleted ? 'text-slate-200' : 'text-slate-500'
                      }`}
                    >
                      {step.label}
                    </h4>
                    {isActive && (
                      <span className="text-[10px] font-mono text-cyan-400 animate-pulse flex items-center gap-1">
                        <Loader2 className="w-3 h-3 animate-spin" /> Processing
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-400 mt-0.5 font-sans truncate">{step.detail}</p>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <div className="mt-6 pt-4 border-t border-slate-800/80 text-center">
        <p className="text-[11px] font-mono text-slate-500">
          <ShieldCheck className="w-3.5 h-3.5 text-cyan-400 inline mr-1" />
          AI Evidence-First Verification Engine Active.
        </p>
      </div>

    </div>
  );
};
