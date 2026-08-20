import React from 'react';
import { TimelineEvent } from '../types/verification';
import { Clock, Calendar, AlertTriangle, Tag } from 'lucide-react';

interface EventTimelineProps {
  timeline: TimelineEvent[];
}

export const EventTimeline: React.FC<EventTimelineProps> = ({ timeline }) => {
  if (!timeline || timeline.length === 0) return null;

  const hasDateConflicts = timeline.some((e) => e.has_date_conflict);

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'IMPLEMENTED':
      case 'COMPLETED':
        return 'bg-emerald-950/80 border-emerald-500/40 text-emerald-300';
      case 'APPROVED':
      case 'ANNOUNCED':
        return 'bg-cyan-950/80 border-cyan-500/40 text-cyan-300';
      case 'PROPOSED':
        return 'bg-amber-950/80 border-amber-500/40 text-amber-300';
      case 'DENIED':
      case 'REJECTED':
      case 'CANCELLED':
        return 'bg-rose-950/80 border-rose-500/40 text-rose-300';
      default:
        return 'bg-slate-900 border-slate-800 text-slate-400';
    }
  };

  return (
    <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-slate-800 space-y-6">
      
      {/* Header */}
      <div className="flex items-center justify-between pb-3 border-b border-slate-800">
        <h4 className="text-xs font-mono font-bold text-cyan-400 uppercase tracking-wider flex items-center gap-2">
          <Clock className="w-4 h-4 text-cyan-400" /> Reconstructed Event Timeline
        </h4>
        <span className="text-[11px] font-mono text-slate-400">
          {timeline.length} Chronological Event(s)
        </span>
      </div>

      {/* Date Conflict Alert Banner */}
      {hasDateConflicts && (
        <div className="p-3.5 rounded-2xl bg-amber-950/40 border border-amber-500/40 text-amber-200 text-xs font-mono flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
          <span>Conflicting event dates were reported across sources. Discrepancies are preserved.</span>
        </div>
      )}

      {/* Vertical Timeline List */}
      <div className="relative pl-6 space-y-8 before:absolute before:left-2.5 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-800">
        {timeline.map((evt, idx) => (
          <div key={evt.id || idx} className="relative group">
            
            {/* Timeline Node Icon */}
            <div className="absolute -left-6 top-1.5 w-5 h-5 rounded-full bg-slate-950 border-2 border-cyan-500/60 flex items-center justify-center shadow-[0_0_10px_rgba(6,182,212,0.4)]">
              <div className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
            </div>

            {/* Event Card */}
            <div className="glass-panel p-5 rounded-2xl border border-slate-800/80 space-y-3">
              
              {/* Event Header */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-lg bg-cyan-950/60 border border-cyan-500/30 text-cyan-300 text-[11px] font-mono font-bold flex items-center gap-1">
                    <Calendar className="w-3 h-3 text-cyan-400" />
                    {evt.date || evt.original_date_expression || 'DATE UNKNOWN'}
                  </span>

                  <span className={`px-2.5 py-0.5 rounded-lg border text-[10px] font-mono font-bold ${getStatusBadge(evt.status)}`}>
                    {evt.status}
                  </span>
                </div>

                <span className="text-[10px] font-mono text-slate-500 uppercase tracking-wider">
                  Type: {evt.type}
                </span>
              </div>

              {/* Title & Description */}
              <div className="space-y-1">
                <h5 className="text-sm font-bold text-white font-sans">{evt.title}</h5>
                <p className="text-xs text-slate-300 font-sans leading-relaxed">{evt.description}</p>
              </div>

              {/* Location & Organization Tags */}
              <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-slate-800/60 text-[10px] font-mono text-slate-400">
                {evt.location && (
                  <span className="px-2 py-0.5 rounded bg-slate-950 border border-slate-800 text-slate-300">
                    📍 {evt.location}
                  </span>
                )}
                {evt.organizations && evt.organizations.length > 0 && (
                  <span className="px-2 py-0.5 rounded bg-slate-950 border border-slate-800 text-cyan-300">
                    🏢 {evt.organizations.join(', ')}
                  </span>
                )}
                {evt.evidence_refs && evt.evidence_refs.length > 0 && (
                  <span className="px-2 py-0.5 rounded bg-slate-950 border border-slate-800 text-slate-400 flex items-center gap-1">
                    <Tag className="w-3 h-3 text-slate-500" /> Evidence Grounded
                  </span>
                )}
              </div>

            </div>

          </div>
        ))}
      </div>

    </div>
  );
};
