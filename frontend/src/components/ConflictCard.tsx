import React from 'react';
import { ConflictItem } from '../types/verification';
import { AlertCircle, CheckCircle2, GitCompare, ShieldAlert, ArrowRight } from 'lucide-react';

interface ConflictCardProps {
  conflict: ConflictItem;
}

export const ConflictCard: React.FC<ConflictCardProps> = ({ conflict }) => {
  const getSeverityStyle = () => {
    switch (conflict.severity) {
      case 'HIGH':
        return 'bg-rose-950/60 border-rose-500/40 text-rose-300';
      case 'MEDIUM':
        return 'bg-amber-950/60 border-amber-500/40 text-amber-300';
      default:
        return 'bg-blue-950/60 border-blue-500/40 text-blue-300';
    }
  };

  const formattedType = conflict.type.replace(/_/g, ' ');

  return (
    <div className="glass-panel p-5 rounded-2xl border border-slate-800 space-y-4">
      
      {/* Header Badges */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-800">
        <div className="flex flex-wrap items-center gap-2">
          <span className="px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-800 text-xs font-mono font-bold text-cyan-400 uppercase tracking-wider flex items-center gap-1.5">
            <GitCompare className="w-3.5 h-3.5 text-cyan-400" />
            {formattedType}
          </span>

          <span className={`px-2.5 py-0.5 rounded-lg border text-[11px] font-mono font-bold ${getSeverityStyle()}`}>
            {conflict.severity} SEVERITY
          </span>

          <span className="px-2 py-0.5 rounded-lg bg-slate-900 border border-slate-800 text-[10px] font-mono text-slate-400">
            {conflict.materiality}
          </span>
        </div>

        <div>
          {conflict.resolved ? (
            <span className="px-2.5 py-1 rounded-lg bg-emerald-950/80 border border-emerald-500/40 text-emerald-300 text-[11px] font-mono font-bold flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5" /> RESOLVED
            </span>
          ) : (
            <span className="px-2.5 py-1 rounded-lg bg-rose-950/80 border border-rose-500/40 text-rose-300 text-[11px] font-mono font-bold flex items-center gap-1">
              <ShieldAlert className="w-3.5 h-3.5" /> UNRESOLVED
            </span>
          )}
        </div>
      </div>

      {/* Description */}
      <p className="text-xs sm:text-sm font-sans text-slate-200 leading-relaxed">
        {conflict.description}
      </p>

      {/* Source A vs Source B Box */}
      <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800/80 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs font-mono">
        <div className="flex items-center gap-2 text-cyan-300 min-w-0 w-full sm:w-auto truncate">
          <span className="text-slate-400">Source A:</span>
          <span className="font-bold truncate">{conflict.source_a}</span>
        </div>

        <div className="hidden sm:flex items-center text-slate-600">
          <ArrowRight className="w-4 h-4" />
        </div>

        <div className="flex items-center gap-2 text-rose-300 min-w-0 w-full sm:w-auto truncate">
          <span className="text-slate-400">Source B:</span>
          <span className="font-bold truncate">{conflict.source_b}</span>
        </div>
      </div>

      {/* Resolution Explanation or Warning */}
      {conflict.resolved && conflict.resolution ? (
        <div className="p-3 rounded-xl bg-emerald-950/30 border border-emerald-500/30 text-emerald-200 text-xs font-mono flex items-start gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
          <span>Resolution: {conflict.resolution}</span>
        </div>
      ) : (
        <div className="p-3 rounded-xl bg-amber-950/30 border border-amber-500/30 text-amber-200 text-xs font-mono flex items-start gap-2">
          <AlertCircle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
          <span>This conflict remains unresolved. Evidence confidence has been reduced to preserve uncertainty.</span>
        </div>
      )}

    </div>
  );
};
