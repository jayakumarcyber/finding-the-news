import React from 'react';
import { Source } from '../types/verification';
import { Network, CheckCircle2, XCircle, HelpCircle } from 'lucide-react';

interface SourceGraphProps {
  claimText: string;
  sources: Source[];
}

export const SourceGraph: React.FC<SourceGraphProps> = ({ claimText, sources }) => {
  if (!sources || sources.length === 0) return null;

  const supportingSources = sources.filter((s) => s.relation === 'SUPPORTS');
  const contradictingSources = sources.filter((s) => s.relation === 'CONTRADICTS');
  const unclearSources = sources.filter((s) => s.relation === 'UNCLEAR' || !s.relation);

  return (
    <div className="glass-panel p-6 rounded-3xl border border-slate-800 space-y-5">
      
      {/* Header */}
      <div className="flex items-center justify-between pb-3 border-b border-slate-800">
        <h4 className="text-xs font-mono font-bold text-cyan-400 uppercase tracking-wider flex items-center gap-2">
          <Network className="w-4 h-4 text-cyan-400" /> Evidence Flow & Stance Topology
        </h4>
        <span className="text-[11px] font-mono text-slate-400">
          {sources.length} Evaluated Node(s)
        </span>
      </div>

      {/* Visual Flow Diagram */}
      <div className="space-y-6">
        
        {/* Claim Root Node */}
        <div className="flex justify-center">
          <div className="p-3.5 rounded-2xl bg-cyan-950/80 border border-cyan-500/50 text-cyan-200 text-xs font-mono font-bold max-w-md text-center shadow-[0_0_15px_rgba(6,182,212,0.2)]">
            <span className="text-[10px] text-cyan-400 uppercase block mb-1">Target News Claim</span>
            "{claimText.length > 60 ? claimText.slice(0, 60) + '...' : claimText}"
          </div>
        </div>

        {/* Connecting Lines */}
        <div className="w-0.5 h-6 bg-linear-to-b from-cyan-500/50 to-slate-800 mx-auto" />

        {/* Stance Group Clusters */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          
          {/* Supporting Cluster */}
          <div className="p-4 rounded-2xl bg-emerald-950/40 border border-emerald-500/30 space-y-3">
            <div className="flex items-center justify-between text-xs font-mono font-bold text-emerald-300">
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" /> SUPPORTING
              </span>
              <span>({supportingSources.length})</span>
            </div>

            <div className="space-y-1.5">
              {supportingSources.length === 0 ? (
                <span className="text-[11px] font-mono text-slate-500 italic block">No supporting sources</span>
              ) : (
                supportingSources.slice(0, 3).map((src, idx) => (
                  <div key={idx} className="p-2 rounded-xl bg-slate-950/80 border border-emerald-500/20 text-[11px] font-mono text-emerald-200 truncate">
                    {src.publisher || src.title}
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Contradicting Cluster */}
          <div className="p-4 rounded-2xl bg-rose-950/40 border border-rose-500/30 space-y-3">
            <div className="flex items-center justify-between text-xs font-mono font-bold text-rose-300">
              <span className="flex items-center gap-1.5">
                <XCircle className="w-4 h-4 text-rose-400" /> CONTRADICTING
              </span>
              <span>({contradictingSources.length})</span>
            </div>

            <div className="space-y-1.5">
              {contradictingSources.length === 0 ? (
                <span className="text-[11px] font-mono text-slate-500 italic block">No contradicting sources</span>
              ) : (
                contradictingSources.slice(0, 3).map((src, idx) => (
                  <div key={idx} className="p-2 rounded-xl bg-slate-950/80 border border-rose-500/20 text-[11px] font-mono text-rose-200 truncate">
                    {src.publisher || src.title}
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Unclear Cluster */}
          <div className="p-4 rounded-2xl bg-amber-950/40 border border-amber-500/30 space-y-3">
            <div className="flex items-center justify-between text-xs font-mono font-bold text-amber-300">
              <span className="flex items-center gap-1.5">
                <HelpCircle className="w-4 h-4 text-amber-400" /> UNCLEAR / NEUTRAL
              </span>
              <span>({unclearSources.length})</span>
            </div>

            <div className="space-y-1.5">
              {unclearSources.length === 0 ? (
                <span className="text-[11px] font-mono text-slate-500 italic block">No unclear sources</span>
              ) : (
                unclearSources.slice(0, 3).map((src, idx) => (
                  <div key={idx} className="p-2 rounded-xl bg-slate-950/80 border border-amber-500/20 text-[11px] font-mono text-amber-200 truncate">
                    {src.publisher || src.title}
                  </div>
                ))
              )}
            </div>
          </div>

        </div>

      </div>

    </div>
  );
};
