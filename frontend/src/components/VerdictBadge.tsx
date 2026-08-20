import React from 'react';
import { VerificationStatus } from '../types/verification';
import { CheckCircle2, XCircle, AlertTriangle, HelpCircle, Clock } from 'lucide-react';

interface VerdictBadgeProps {
  status: VerificationStatus;
  size?: 'sm' | 'md' | 'lg';
  subtext?: string;
}

export const VerdictBadge: React.FC<VerdictBadgeProps> = ({ status, size = 'md', subtext }) => {
  const getConfig = () => {
    switch (status) {
      case 'REAL':
        return {
          label: 'REAL NEWS',
          bg: 'bg-emerald-950/60',
          border: 'border-emerald-500/40',
          text: 'text-emerald-400',
          glow: 'shadow-[0_0_20px_rgba(16,185,129,0.2)]',
          icon: CheckCircle2,
        };
      case 'FAKE':
        return {
          label: 'FALSE / FABRICATED',
          bg: 'bg-rose-950/60',
          border: 'border-rose-500/40',
          text: 'text-rose-400',
          glow: 'shadow-[0_0_20px_rgba(244,63,94,0.2)]',
          icon: XCircle,
        };
      case 'MISLEADING':
        return {
          label: 'MISLEADING / OUT OF CONTEXT',
          bg: 'bg-amber-950/60',
          border: 'border-amber-500/40',
          text: 'text-amber-400',
          glow: 'shadow-[0_0_20px_rgba(245,158,11,0.2)]',
          icon: AlertTriangle,
        };
      case 'UNVERIFIED':
        return {
          label: 'UNVERIFIED / PENDING EVIDENCE',
          bg: 'bg-slate-900/80',
          border: 'border-slate-700',
          text: 'text-slate-300',
          glow: 'shadow-[0_0_15px_rgba(148,163,184,0.1)]',
          icon: HelpCircle,
        };
      case 'PENDING':
      default:
        return {
          label: 'AWAITING VERIFICATION ENGINE',
          bg: 'bg-cyan-950/60',
          border: 'border-cyan-500/40',
          text: 'text-cyan-300',
          glow: 'shadow-[0_0_20px_rgba(6,182,212,0.2)]',
          icon: Clock,
        };
    }
  };

  const config = getConfig();
  const Icon = config.icon;

  const sizeClasses = {
    sm: 'px-3 py-1 text-xs gap-1.5',
    md: 'px-4 py-2 text-sm gap-2',
    lg: 'px-6 py-3 text-base sm:text-lg gap-3 font-extrabold tracking-wider',
  };

  return (
    <div className="flex flex-col items-start gap-1">
      <div
        className={`inline-flex items-center rounded-xl font-mono font-bold border backdrop-blur-md transition-all duration-300 ${config.bg} ${config.border} ${config.text} ${config.glow} ${sizeClasses[size]}`}
      >
        <Icon className={size === 'lg' ? 'w-6 h-6' : size === 'sm' ? 'w-3.5 h-3.5' : 'w-5 h-5'} />
        <span>{config.label}</span>
      </div>
      {subtext && <p className="text-xs text-slate-400 font-sans ml-1">{subtext}</p>}
    </div>
  );
};
