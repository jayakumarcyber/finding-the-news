import React from 'react';
import { HistoryItem } from '../types/verification';
import { VerdictBadge } from './VerdictBadge';
import {
  FileText,
  Mic,
  Image,
  FileCode,
  ExternalLink,
  Trash2,
  ShieldCheck,
  Clock,
} from 'lucide-react';

interface HistoryCardProps {
  item: HistoryItem;
  onOpen: (id: string) => void;
  onDeleteRequest: (item: HistoryItem) => void;
}

export const HistoryCard: React.FC<HistoryCardProps> = ({ item, onOpen, onDeleteRequest }) => {
  const getInputIcon = (type: string) => {
    switch (type.toUpperCase()) {
      case 'VOICE':
        return <Mic className="w-3.5 h-3.5 text-cyan-400" />;
      case 'IMAGE':
        return <Image className="w-3.5 h-3.5 text-sky-400" />;
      case 'PDF':
      case 'DOCX':
      case 'PPTX':
      case 'TXT':
        return <FileCode className="w-3.5 h-3.5 text-amber-400" />;
      default:
        return <FileText className="w-3.5 h-3.5 text-slate-400" />;
    }
  };

  const formatDate = (dateStr: string) => {
    try {
      const date = new Date(dateStr);
      return date.toLocaleDateString(undefined, {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return dateStr;
    }
  };

  return (
    <div className="glass-panel p-5 rounded-2xl border border-slate-800/80 hover:border-cyan-500/40 transition-all duration-300 space-y-4 group">
      
      {/* Top Bar: Verdict Badge, Input Type, Date */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-800/60">
        <div className="flex items-center gap-2">
          <VerdictBadge status={item.verdict} size="sm" />
          
          {/* Input Type Badge */}
          <span className="px-2.5 py-1 rounded-lg bg-slate-950/80 border border-slate-800 text-[10px] font-mono text-slate-300 flex items-center gap-1.5 font-bold uppercase">
            {getInputIcon(item.input_type)}
            {item.input_type}
          </span>
        </div>

        {/* Timestamp */}
        <div className="flex items-center gap-1 text-[11px] font-mono text-slate-400">
          <Clock className="w-3.5 h-3.5 text-slate-500" />
          <span>{formatDate(item.created_at)}</span>
        </div>
      </div>

      {/* Claim Title Preview */}
      <div className="space-y-1">
        <h4 className="text-sm font-bold text-white font-sans line-clamp-2 leading-relaxed group-hover:text-cyan-300 transition-colors">
          "{item.claim}"
        </h4>
        {item.extracted_claim && item.extracted_claim !== item.claim && (
          <p className="text-xs text-slate-400 font-mono truncate">
            Extracted: {item.extracted_claim}
          </p>
        )}
      </div>

      {/* Footer: Confidence Meter & Actions */}
      <div className="flex items-center justify-between pt-2">
        <div className="flex items-center gap-2 text-xs font-mono text-slate-300">
          <ShieldCheck className="w-3.5 h-3.5 text-cyan-400" />
          <span>Confidence: <strong className="text-cyan-300">{item.confidence_score}%</strong> ({item.confidence_level})</span>
        </div>

        <div className="flex items-center gap-2">
          {/* Delete Button */}
          <button
            onClick={() => onDeleteRequest(item)}
            className="p-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-400 hover:text-rose-400 hover:border-rose-500/40 transition-colors cursor-pointer"
            title="Delete History Entry"
          >
            <Trash2 className="w-4 h-4" />
          </button>

          {/* Open Result Button */}
          <button
            onClick={() => onOpen(item.id)}
            className="px-3.5 py-1.5 rounded-xl bg-cyan-950/80 border border-cyan-500/40 text-cyan-300 hover:bg-cyan-900/80 text-xs font-mono font-bold transition-all flex items-center gap-1.5 cursor-pointer shadow-[0_0_10px_rgba(6,182,212,0.2)]"
          >
            <span>OPEN RESULT</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

    </div>
  );
};
