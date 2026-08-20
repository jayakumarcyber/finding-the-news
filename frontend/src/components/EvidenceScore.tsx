import React from 'react';
import { EvidenceSummary } from '../types/verification';
import { Database, CheckCircle2, XCircle, HelpCircle, ShieldAlert } from 'lucide-react';

interface EvidenceScoreProps {
  summary: EvidenceSummary;
  isEngineConnected?: boolean;
}

export const EvidenceScore: React.FC<EvidenceScoreProps> = ({ summary, isEngineConnected = false }) => {
  const sourcesCount = summary.sourcesChecked ?? summary.sources_checked ?? 0;
  const supportingVal = summary.supporting ?? 0;
  const contradictingVal = summary.contradicting ?? 0;
  const unclearVal = summary.unclear ?? 0;
  const hasData = sourcesCount > 0;

  return (
    <div className="glass-panel p-6 rounded-2xl border border-slate-800/80">
      <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-800/80">
        <h3 className="text-sm font-mono font-bold text-slate-200 uppercase tracking-wider flex items-center gap-2">
          <Database className="w-4 h-4 text-cyan-400" />
          <span>Evidence Summary</span>
        </h3>
        <span className="text-xs font-mono px-2 py-0.5 rounded bg-slate-900 border border-slate-800 text-slate-400">
          {hasData ? `${sourcesCount} Sources Evaluated` : 'Awaiting Evidence'}
        </span>
      </div>

      {!hasData && (
        <div className="py-6 text-center bg-slate-950/60 rounded-xl border border-dashed border-slate-800 p-4">
          <ShieldAlert className="w-8 h-8 text-slate-600 mx-auto mb-2" />
          <p className="text-xs font-mono text-slate-400">
            {isEngineConnected
              ? 'No search evidence sources evaluated yet.'
              : 'Evidence collection and multi-source stance scoring active.'}
          </p>
        </div>
      )}

      {hasData && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-4">
          {/* Supporting */}
          <div className="p-3 rounded-xl bg-emerald-950/30 border border-emerald-500/20">
            <div className="flex items-center justify-between mb-1">
              <span className="text-xs text-slate-400">Supporting</span>
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
            </div>
            <span className="text-xl font-bold font-mono text-emerald-400">{supportingVal}</span>
          </div>

          {/* Contradicting */}
          <div className="p-3 rounded-xl bg-rose-950/30 border border-rose-500/20">
            <div className="flex items-center justify-between mb-1">
              <span className="text-xs text-slate-400">Contradicting</span>
              <XCircle className="w-3.5 h-3.5 text-rose-400" />
            </div>
            <span className="text-xl font-bold font-mono text-rose-400">{contradictingVal}</span>
          </div>

          {/* Unclear */}
          <div className="p-3 rounded-xl bg-slate-900 border border-slate-800">
            <div className="flex items-center justify-between mb-1">
              <span className="text-xs text-slate-400">Unclear</span>
              <HelpCircle className="w-3.5 h-3.5 text-slate-400" />
            </div>
            <span className="text-xl font-bold font-mono text-slate-300">{unclearVal}</span>
          </div>

          {/* Confidence Score */}
          <div className="p-3 rounded-xl bg-cyan-950/30 border border-cyan-500/20">
            <div className="flex items-center justify-between mb-1">
              <span className="text-xs text-slate-400">Confidence</span>
              <span className="text-[10px] font-mono text-cyan-400 uppercase">Score</span>
            </div>
            <span className="text-xl font-bold font-mono text-cyan-300">
              {summary.confidenceScore !== undefined && summary.confidenceScore !== null
                ? `${summary.confidenceScore}%`
                : 'N/A'}
            </span>
          </div>
        </div>
      )}
    </div>
  );
};
