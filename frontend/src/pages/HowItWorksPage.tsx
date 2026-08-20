import React from 'react';
import { Link } from 'react-router-dom';
import { Type, Globe, GitCompare, Cpu, Scale, ArrowRight, ShieldCheck } from 'lucide-react';

export const HowItWorksPage: React.FC = () => {
  const steps = [
    {
      number: 'STEP 01',
      title: 'Submit a Claim',
      icon: Type,
      color: 'text-cyan-400',
      border: 'border-cyan-500/30',
      bg: 'bg-cyan-950/40',
      description:
        'Enter any headline, viral social media statement, audio snippet, or news document into the verification workspace.',
    },
    {
      number: 'STEP 02',
      title: 'Search Real-Time Evidence',
      icon: Globe,
      color: 'text-blue-400',
      border: 'border-blue-500/30',
      bg: 'bg-blue-950/40',
      description:
        'Algorithmic query formulation searches breaking global news streams, primary databases, and verified archives in real time.',
    },
    {
      number: 'STEP 03',
      title: 'Compare Reliable Sources',
      icon: GitCompare,
      color: 'text-sky-400',
      border: 'border-sky-500/30',
      bg: 'bg-sky-950/40',
      description:
        'Evaluates publisher authority, domain credibility score, author background, and quote alignment across reporting agencies.',
    },
    {
      number: 'STEP 04',
      title: 'Analyse the Evidence',
      icon: Cpu,
      color: 'text-indigo-400',
      border: 'border-indigo-500/30',
      bg: 'bg-indigo-950/40',
      description:
        'Deconstructs statement assertions into sub-claims, highlights conflicting statistics, and evaluates semantic stance.',
    },
    {
      number: 'STEP 05',
      title: 'Receive a Verdict',
      icon: Scale,
      color: 'text-emerald-400',
      border: 'border-emerald-500/30',
      bg: 'bg-emerald-950/40',
      description:
        'Delivers a transparent verdict (REAL, FAKE, MISLEADING, UNVERIFIED) backed by direct source citations.',
    },
  ];

  return (
    <div className="py-12 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto space-y-16">
      
      {/* Header */}
      <div className="text-center max-w-3xl mx-auto space-y-4">
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-slate-900 border border-slate-800 text-xs font-mono text-cyan-400">
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>VERIFICATION METHODOLOGY</span>
        </div>
        <h1 className="text-4xl sm:text-5xl font-extrabold text-white tracking-tight">
          How Finding the News Works
        </h1>
        <p className="text-slate-300 text-base leading-relaxed">
          A transparent 5-step pipeline designed to cross-evaluate online claims using real-time primary sources.
        </p>
      </div>

      {/* 5-Step Vertical Timeline */}
      <div className="space-y-8 relative before:absolute before:inset-0 before:left-8 md:before:left-1/2 before:-translate-x-1/2 before:w-0.5 before:bg-linear-to-b before:from-cyan-500/50 before:via-blue-500/30 before:to-transparent">
        {steps.map((step, idx) => {
          const Icon = step.icon;
          const isEven = idx % 2 === 0;

          return (
            <div
              key={step.number}
              className={`relative flex flex-col md:flex-row items-center gap-8 ${
                isEven ? 'md:flex-row-reverse' : ''
              }`}
            >
              {/* Card Container */}
              <div className="w-full md:w-1/2 pl-16 md:pl-0">
                <div
                  className={`glass-panel p-6 sm:p-8 rounded-3xl border border-slate-800/80 hover:border-cyan-500/40 transition-all duration-300 ${
                    isEven ? 'md:text-right' : 'md:text-left'
                  }`}
                >
                  <span className="text-xs font-mono font-bold text-cyan-400 uppercase tracking-widest block mb-1">
                    {step.number}
                  </span>
                  <h3 className="text-xl font-bold text-white mb-3 font-mono">
                    {step.title}
                  </h3>
                  <p className="text-sm text-slate-300 leading-relaxed font-sans">
                    {step.description}
                  </p>
                </div>
              </div>

              {/* Center Timeline Icon Node */}
              <div className="absolute left-0 md:left-1/2 translate-x-0 md:-translate-x-1/2 w-16 h-16 rounded-2xl bg-slate-950 border border-cyan-500/40 flex items-center justify-center text-cyan-400 shadow-xl z-10">
                <Icon className={`w-8 h-8 ${step.color}`} />
              </div>

              {/* Empty space for opposite column */}
              <div className="hidden md:block w-1/2"></div>
            </div>
          );
        })}
      </div>

      {/* Bottom Callout */}
      <div className="glass-panel-glow rounded-3xl p-8 text-center max-w-3xl mx-auto space-y-4">
        <h3 className="text-2xl font-bold text-white font-mono">
          Ready to verify a headline?
        </h3>
        <p className="text-xs sm:text-sm text-slate-300">
          Try the Phase 2 verification workspace now and explore the UI pipeline.
        </p>
        <div className="pt-2">
          <Link
            to="/verify"
            className="inline-flex items-center gap-2 px-8 py-3.5 rounded-xl bg-linear-to-r from-cyan-500 to-blue-600 text-slate-950 font-bold text-sm hover:from-cyan-400 hover:to-blue-500 transition-all font-mono"
          >
            <span>Launch Workspace</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>

    </div>
  );
};
