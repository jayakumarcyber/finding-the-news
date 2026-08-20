import React, { useState } from 'react';
import { Source, SourceStanceAnalysis } from '../types/verification';
import {
  ExternalLink,
  ShieldCheck,
  CheckCircle2,
  XCircle,
  HelpCircle,
  Globe,
  Award,
  Sparkles,
  FileText,
  AlertTriangle,
  Clock,
  ChevronDown,
  ChevronUp,
  Quote,
} from 'lucide-react';

interface SourceCardProps {
  source?: Source;
  stanceAnalysis?: SourceStanceAnalysis;
  isEmpty?: boolean;
}

export const SourceCard: React.FC<SourceCardProps> = ({ source, stanceAnalysis, isEmpty = false }) => {
  const [showPassages, setShowPassages] = useState<boolean>(false);

  if (isEmpty || !source) {
    return (
      <div className="glass-panel p-6 rounded-2xl border border-slate-800/80 text-center py-10">
        <Globe className="w-10 h-10 text-slate-600 mx-auto mb-3" />
        <h4 className="text-sm font-mono font-bold text-slate-300 uppercase tracking-wider mb-2">
          No Reliable Search Results Found
        </h4>
        <p className="text-xs text-slate-400 max-w-md mx-auto leading-relaxed">
          No reliable search results were returned for this claim. This does not mean the claim is false. The verification engine requires sufficient evidence before producing a verdict.
        </p>
      </div>
    );
  }

  const getSourceTypeBadge = () => {
    const typeStr = (source.source_type || source.sourceType || 'SECONDARY').toUpperCase();
    switch (typeStr) {
      case 'OFFICIAL':
        return { label: 'OFFICIAL DOMAIN', bg: 'bg-emerald-950/60 text-emerald-300 border-emerald-500/40', icon: Award };
      case 'FACT_CHECK':
        return { label: 'FACT CHECK', bg: 'bg-cyan-950/60 text-cyan-300 border-cyan-500/40', icon: ShieldCheck };
      case 'MAJOR_NEWS':
        return { label: 'MAJOR NEWS', bg: 'bg-blue-950/60 text-blue-300 border-blue-500/40', icon: Globe };
      case 'SPECIALIZED':
        return { label: 'SPECIALIZED', bg: 'bg-indigo-950/60 text-indigo-300 border-indigo-500/40', icon: Sparkles };
      case 'SECONDARY':
      default:
        return { label: 'SECONDARY SOURCE', bg: 'bg-slate-900 text-slate-400 border-slate-800', icon: HelpCircle };
    }
  };

  const getRelationBadge = () => {
    const rel = stanceAnalysis?.relation || source.relation;
    if (!rel) return null;
    switch (rel) {
      case 'SUPPORTS':
        return { label: 'SUPPORTS CLAIM', bg: 'bg-emerald-950/60 text-emerald-300 border-emerald-500/30', icon: CheckCircle2 };
      case 'CONTRADICTS':
        return { label: 'CONTRADICTS CLAIM', bg: 'bg-rose-950/60 text-rose-300 border-rose-500/30', icon: XCircle };
      case 'UNCLEAR':
      default:
        return { label: 'UNCLEAR', bg: 'bg-slate-900 text-slate-300 border-slate-700', icon: HelpCircle };
    }
  };

  const getRetrievalStatusBadge = () => {
    const status = source.retrieval_status || 'PENDING';
    switch (status) {
      case 'FETCHED':
        return { label: '✓ Content Retrieved', bg: 'bg-emerald-950/50 text-emerald-400 border-emerald-500/30', icon: FileText };
      case 'BLOCKED':
        return { label: '⚠ Content Unavailable', bg: 'bg-amber-950/50 text-amber-300 border-amber-500/30', icon: AlertTriangle };
      case 'TIMEOUT':
        return { label: '⏱ Timed Out', bg: 'bg-amber-950/50 text-amber-300 border-amber-500/30', icon: Clock };
      case 'TOO_LARGE':
        return { label: '⚠ Exceeds Size Limit', bg: 'bg-amber-950/50 text-amber-300 border-amber-500/30', icon: AlertTriangle };
      case 'UNSUPPORTED_CONTENT':
        return { label: '⚠ Non-HTML Source', bg: 'bg-slate-900 text-slate-400 border-slate-800', icon: FileText };
      case 'NOT_FOUND':
      case 'ERROR':
      default:
        return { label: '✕ Access Failed', bg: 'bg-rose-950/50 text-rose-300 border-rose-500/30', icon: XCircle };
    }
  };

  const typeBadge = getSourceTypeBadge();
  const relBadge = getRelationBadge();
  const retBadge = getRetrievalStatusBadge();
  const TypeIcon = typeBadge.icon;
  const RelIcon = relBadge?.icon || HelpCircle;
  const RetIcon = retBadge.icon;

  const relevancePct = Math.round((source.relevance_score || 0.5) * 100);
  const qualityTag = stanceAnalysis?.quality || source.quality || 'MEDIUM';
  const passages = source.evidence_passages || [];

  return (
    <div className="glass-panel p-5 rounded-2xl border border-slate-800/80 hover:border-cyan-500/30 transition-all duration-200 space-y-3">
      
      {/* Top Header: Publisher & Badges */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-800/60">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-mono text-xs font-bold text-cyan-400 flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-cyan-400" />
            {source.publisher || 'Publisher'}
          </span>

          <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-mono font-semibold border ${typeBadge.bg}`}>
            <TypeIcon className="w-3 h-3" />
            <span>{typeBadge.label}</span>
          </span>

          <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-900 text-slate-400 border border-slate-800">
            {qualityTag} QUALITY
          </span>

          {/* Phase 5 Content Retrieval Status Pill */}
          <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-mono font-semibold border ${retBadge.bg}`}>
            <RetIcon className="w-3 h-3" />
            <span>{retBadge.label}</span>
          </span>
        </div>

        <div className="flex items-center gap-3">
          {relBadge && (
            <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded text-[11px] font-mono font-semibold border ${relBadge.bg}`}>
              <RelIcon className="w-3 h-3" />
              <span>{relBadge.label}</span>
            </span>
          )}

          {/* Relevance Bar */}
          <div className="flex items-center gap-2 text-[11px] font-mono text-slate-400">
            <span>Relevance:</span>
            <div className="w-14 bg-slate-900 h-2 rounded-full overflow-hidden border border-slate-800">
              <div
                className="bg-cyan-400 h-full rounded-full"
                style={{ width: `${relevancePct}%` }}
              ></div>
            </div>
            <span className="text-cyan-300 font-bold">{relevancePct}%</span>
          </div>
        </div>
      </div>

      {/* Title */}
      <h4 className="text-base font-bold text-white leading-snug font-sans">
        {source.title}
      </h4>

      {/* Snippet / AI Evidence Summary */}
      <p className="text-xs text-slate-300 leading-relaxed font-sans line-clamp-3">
        {stanceAnalysis?.evidence_summary || source.snippet || source.summary || 'No snippet available.'}
      </p>

      {/* Phase 5 Extracted Evidence Passages Drawer */}
      {passages.length > 0 && (
        <div className="pt-2">
          <button
            onClick={() => setShowPassages(!showPassages)}
            className="w-full flex items-center justify-between p-2.5 rounded-xl bg-slate-950/80 border border-slate-800/80 hover:border-cyan-500/30 text-xs font-mono text-cyan-300 transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-2">
              <Quote className="w-3.5 h-3.5 text-cyan-400" />
              <span>Extracted Article Passages ({passages.length})</span>
            </div>
            {showPassages ? <ChevronUp className="w-4 h-4 text-cyan-400" /> : <ChevronDown className="w-4 h-4 text-cyan-400" />}
          </button>

          {showPassages && (
            <div className="mt-2 space-y-2.5 p-3 rounded-xl bg-slate-950/90 border border-slate-800 animate-fadeIn">
              {passages.map((p, idx) => {
                const passRelPct = Math.round((p.relevance_score || 0.8) * 100);
                return (
                  <div key={idx} className="p-2.5 rounded-lg bg-slate-900/80 border border-slate-800/60 space-y-1.5">
                    <div className="flex items-center justify-between text-[10px] font-mono text-slate-400">
                      <span className="text-cyan-400 font-bold">Passage #{idx + 1}</span>
                      <span className="text-slate-300 font-bold">Evidence Relevance: {passRelPct}%</span>
                    </div>
                    <p className="text-xs font-sans italic text-slate-200 leading-relaxed">
                      "{p.passage}"
                    </p>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Footer Details */}
      <div className="flex items-center justify-between pt-3 border-t border-slate-800/60 text-xs font-mono text-slate-500">
        <span>Published: {source.published_at || source.publishedDate || 'Date unavailable'}</span>
        {source.url && (
          <a
            href={source.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-cyan-950/60 border border-cyan-500/30 text-cyan-300 hover:text-cyan-200 hover:border-cyan-400 text-xs font-mono transition-colors"
          >
            <span>Read Source</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        )}
      </div>

    </div>
  );
};
