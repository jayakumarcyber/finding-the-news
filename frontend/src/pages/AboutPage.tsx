import React from 'react';
import { ShieldCheck, Cpu, Terminal, ExternalLink } from 'lucide-react';

export const AboutPage: React.FC = () => {
  const phases = [
    { num: '01', title: 'Project Foundation', status: 'Completed', desc: 'FastAPI + React architecture, design system & health API' },
    { num: '02', title: 'Professional Verification UI', status: 'Completed (Current)', desc: 'SPA routing, workspace loading workflow & result layouts' },
    { num: '03', title: 'Real-Time Search Ingestion', status: 'Upcoming', desc: 'Algorithmic query formulation & live web news indexing' },
    { num: '04', title: 'Source Reputation Collection', status: 'Upcoming', desc: 'Domain authority evaluation & article text extraction' },
    { num: '05', title: 'AI Evidence Analysis', status: 'Upcoming', desc: 'Semantic stance detection & sub-claim decomposition' },
    { num: '06', title: 'Verdict Synthesis Engine', status: 'Upcoming', desc: 'Multi-factor confidence scoring & transparent verdicts' },
    { num: '07', title: 'Evidence Breakdown Cards', status: 'Upcoming', desc: 'Detailed citation cards with quote verification' },
    { num: '08', title: 'Document & OCR Processing', status: 'Upcoming', desc: 'Image screenshot OCR & PDF news document analysis' },
    { num: '09', title: 'Voice Assistant Assistant', status: 'Upcoming', desc: 'Speech-to-text transcript processing for news streams' },
    { num: '10', title: 'Conflict & Disparity Detection', status: 'Upcoming', desc: 'Cross-outlet contradiction highlighting' },
    { num: '11', title: 'Security & Rate Limiting', status: 'Upcoming', desc: 'Enterprise security audits & API key management' },
    { num: '12', title: 'Production Polish & Deployment', status: 'Upcoming', desc: 'Cloud deployment, caching & performance optimization' },
  ];

  return (
    <div className="py-12 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto space-y-12">
      
      {/* Header */}
      <div className="text-center max-w-3xl mx-auto space-y-3">
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-slate-900 border border-slate-800 text-xs font-mono text-cyan-400">
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>ABOUT THE SYSTEM</span>
        </div>
        <h1 className="text-4xl sm:text-5xl font-extrabold text-white tracking-tight">
          Finding the News
        </h1>
        <p className="text-slate-300 text-base leading-relaxed">
          Combating digital misinformation with evidence-backed artificial intelligence.
        </p>
      </div>

      {/* Mission */}
      <div className="glass-panel p-8 rounded-3xl border border-slate-800 space-y-4">
        <h2 className="text-xl font-bold font-mono text-white flex items-center gap-2">
          <Cpu className="w-5 h-5 text-cyan-400" />
          <span>Platform Mission</span>
        </h2>
        <p className="text-sm text-slate-300 leading-relaxed font-sans">
          In an era of rapid digital information flow, false headlines and manipulated context spread faster than corrections. 
          <strong>Finding the News</strong> is designed to solve this by providing real-time multi-source evidence extraction, domain credibility evaluation, and transparent truth verdicts.
        </p>
      </div>

      {/* 12-Phase Development Roadmap */}
      <div className="space-y-6">
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <h2 className="text-xl font-bold font-mono text-white flex items-center gap-2">
            <Terminal className="w-5 h-5 text-cyan-400" />
            <span>Development Roadmap</span>
          </h2>
          <span className="text-xs font-mono px-3 py-1 rounded bg-cyan-950 text-cyan-300 border border-cyan-500/30">
            Phase 2 Active
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {phases.map((phase) => (
            <div
              key={phase.num}
              className={`p-4 rounded-2xl border transition-all ${
                phase.status.includes('Completed')
                  ? 'bg-slate-900/80 border-cyan-500/40'
                  : 'bg-slate-950/40 border-slate-800/80'
              }`}
            >
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-mono font-bold text-cyan-400">
                  Phase {phase.num}
                </span>
                <span
                  className={`text-[10px] font-mono font-semibold px-2 py-0.5 rounded ${
                    phase.status.includes('Completed')
                      ? 'bg-emerald-950 text-emerald-300 border border-emerald-500/30'
                      : 'bg-slate-900 text-slate-500 border border-slate-800'
                  }`}
                >
                  {phase.status}
                </span>
              </div>
              <h3 className="text-sm font-bold text-white mb-1 font-mono">{phase.title}</h3>
              <p className="text-xs text-slate-400">{phase.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Backend API Link */}
      <div className="glass-panel p-6 rounded-2xl border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h4 className="text-sm font-bold text-white font-mono">FastAPI Backend Diagnostics</h4>
          <p className="text-xs text-slate-400">Inspect real-time health check endpoints and OpenAPI schema.</p>
        </div>
        <a
          href="http://localhost:8000/docs"
          target="_blank"
          rel="noreferrer"
          className="px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-cyan-400 hover:text-cyan-300 text-xs font-mono flex items-center gap-1.5 self-start sm:self-auto"
        >
          <span>OpenAPI Specs</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </a>
      </div>

    </div>
  );
};
