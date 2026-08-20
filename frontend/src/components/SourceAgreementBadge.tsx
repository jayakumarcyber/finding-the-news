import React from 'react';
import { AgreementLevel } from '../types/verification';
import { ShieldCheck, AlertTriangle, CheckCircle2, Info, HelpCircle } from 'lucide-react';

interface SourceAgreementBadgeProps {
  level: AgreementLevel;
  possibleSameOrigin?: boolean;
}

export const SourceAgreementBadge: React.FC<SourceAgreementBadgeProps> = ({
  level = 'HIGH_AGREEMENT',
  possibleSameOrigin = false,
}) => {
  const getBadgeConfig = () => {
    switch (level) {
      case 'HIGH_AGREEMENT':
        return {
          label: 'HIGH SOURCE CONSENSUS',
          color: 'bg-emerald-950/80 border-emerald-500/40 text-emerald-300',
          icon: CheckCircle2,
        };
      case 'MODERATE_AGREEMENT':
        return {
          label: 'MODERATE CONSENSUS',
          color: 'bg-cyan-950/80 border-cyan-500/40 text-cyan-300',
          icon: ShieldCheck,
        };
      case 'LOW_AGREEMENT':
        return {
          label: 'LOW CONSENSUS',
          color: 'bg-amber-950/80 border-amber-500/40 text-amber-300',
          icon: AlertTriangle,
        };
      case 'UNRESOLVED':
        return {
          label: 'UNRESOLVED DISPUTE',
          color: 'bg-rose-950/80 border-rose-500/40 text-rose-300',
          icon: HelpCircle,
        };
      default:
        return {
          label: 'CONSENSUS EVALUATED',
          color: 'bg-slate-900 border-slate-800 text-slate-300',
          icon: Info,
        };
    }
  };

  const config = getBadgeConfig();
  const IconComponent = config.icon;

  return (
    <div className="space-y-1.5">
      <div className="flex flex-wrap items-center gap-2">
        <div className={`px-3.5 py-1.5 rounded-xl border text-xs font-mono font-bold flex items-center gap-2 shadow-sm ${config.color}`}>
          <IconComponent className="w-4 h-4 shrink-0" />
          <span>{config.label}</span>
        </div>

        {possibleSameOrigin && (
          <span className="px-2.5 py-1 rounded-xl bg-slate-900 border border-slate-800 text-[11px] font-mono text-cyan-400">
            ⚠ Possible Same-Origin Wire Copy
          </span>
        )}
      </div>

      <p className="text-[11px] font-mono text-slate-400">
        This indicates reporting consistency across evaluated sources. It represents evidence agreement, not a simple source count.
      </p>
    </div>
  );
};
