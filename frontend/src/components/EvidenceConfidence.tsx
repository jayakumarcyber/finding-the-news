import React from 'react';
import { ConfidenceLevelType } from '../types/verification';
import { ShieldCheck, ShieldAlert, Shield } from 'lucide-react';

interface EvidenceConfidenceProps {
  score: number;
  level: ConfidenceLevelType;
}

export const EvidenceConfidence: React.FC<EvidenceConfidenceProps> = ({ score, level }) => {
  const getLevelConfig = () => {
    switch (level) {
      case 'HIGH':
        return {
          label: 'HIGH CONFIDENCE',
          bg: 'bg-emerald-950/60',
          border: 'border-emerald-500/40',
          text: 'text-emerald-300',
          bar: 'bg-emerald-400',
          icon: ShieldCheck,
        };
      case 'MEDIUM':
        return {
          label: 'MEDIUM CONFIDENCE',
          bg: 'bg-amber-950/60',
          border: 'border-amber-500/40',
          text: 'text-amber-300',
          bar: 'bg-amber-400',
          icon: Shield,
        };
      case 'LOW':
      default:
        return {
          label: 'LOW CONFIDENCE',
          bg: 'bg-slate-900',
          border: 'border-slate-700',
          text: 'text-slate-300',
          bar: 'bg-slate-500',
          icon: ShieldAlert,
        };
    }
  };

  const config = getLevelConfig();
  const Icon = config.icon;

  return (
    <div className="glass-panel p-5 rounded-2xl border border-slate-800/80 space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Icon className={`w-4 h-4 ${config.text}`} />
          <h3 className="text-xs font-mono font-bold text-slate-200 uppercase tracking-wider">
            Evidence Confidence
          </h3>
        </div>
        <span className={`inline-flex items-center px-2.5 py-0.5 rounded text-[11px] font-mono font-bold border ${config.bg} ${config.border} ${config.text}`}>
          {config.label}
        </span>
      </div>

      {/* Score Progress Bar */}
      <div className="space-y-1">
        <div className="flex items-center justify-between text-xs font-mono">
          <span className="text-slate-400">Grounded Evidence Strength</span>
          <span className={`font-bold ${config.text}`}>{score}%</span>
        </div>
        <div className="w-full bg-slate-900 h-2.5 rounded-full overflow-hidden border border-slate-800">
          <div
            className={`h-full rounded-full transition-all duration-500 ${config.bar}`}
            style={{ width: `${score}%` }}
          ></div>
        </div>
      </div>
      
      <p className="text-[11px] font-mono text-slate-500">
        Score reflects multi-source agreement, reporting directness, and evidence quality.
      </p>
    </div>
  );
};
