import React from 'react';
import { Link } from 'react-router-dom';
import { Shield, ArrowRight, FileSearch, Sparkles, CheckCircle2, Lock, Radar } from 'lucide-react';

export const HeroSection: React.FC = () => {
  return (
    <section className="relative pt-12 pb-16 md:pt-20 md:pb-24 overflow-hidden">
      
      {/* Background Glows & Radar Visual Grid */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-162.5 h-95 bg-cyan-500/10 blur-[130px] rounded-full pointer-events-none"></div>
      <div className="absolute top-10 left-1/4 w-80 h-80 bg-blue-600/10 blur-[110px] rounded-full pointer-events-none"></div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 text-center relative z-10">
        
        {/* Shield + Radar Cybersecurity Visual Element */}
        <div className="flex justify-center mb-6">
          <div className="relative group">
            
            {/* Outer Rotating Radar Ring Visual */}
            <div className="absolute -inset-6 rounded-full border border-cyan-500/20 animate-[spin_12s_linear_infinite] pointer-events-none flex items-center justify-center">
              <div className="w-2 h-2 rounded-full bg-cyan-400 absolute -top-1"></div>
            </div>

            <div className="absolute -inset-1 bg-linear-to-r from-cyan-500 to-blue-600 rounded-2xl blur opacity-30 group-hover:opacity-75 transition duration-500"></div>
            
            <div className="relative w-20 h-20 md:w-24 md:h-24 rounded-2xl bg-slate-950 border border-cyan-500/40 flex items-center justify-center text-cyan-400 shadow-2xl">
              <Shield className="w-10 h-10 md:w-12 md:h-12 text-cyan-400 stroke-[1.5]" />
              <div className="absolute top-2 right-2 text-cyan-400/60">
                <Radar className="w-3.5 h-3.5 animate-spin" />
              </div>
            </div>

          </div>
        </div>

        {/* Badge */}
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-slate-900/90 border border-cyan-500/30 text-cyan-300 text-xs font-mono mb-6 shadow-[0_0_20px_rgba(6,182,212,0.15)]">
          <Sparkles className="w-3.5 h-3.5 text-cyan-400 animate-pulse" />
          <span>AI-POWERED REAL-TIME EVIDENCE SYSTEM</span>
          <span className="w-1.5 h-1.5 rounded-full bg-cyan-400"></span>
          <span className="text-slate-400">Phase 2 UI</span>
        </div>

        {/* Headline */}
        <h1 className="text-4xl sm:text-6xl md:text-7xl font-extrabold tracking-tight text-white mb-5 leading-tight">
          Don't Just Read the News.<br />
          <span className="text-transparent bg-clip-text bg-linear-to-r from-cyan-400 via-sky-300 to-blue-500 text-glow">
            Verify It.
          </span>
        </h1>

        {/* Subheadline */}
        <p className="max-w-2xl mx-auto text-base sm:text-xl text-slate-300 font-medium leading-relaxed mb-10">
          AI-powered real-time news verification using evidence from reliable sources.
        </p>

        {/* CTA Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-12">
          <Link
            to="/verify"
            className="w-full sm:w-auto px-8 py-4 rounded-xl bg-linear-to-r from-cyan-500 to-blue-600 text-slate-950 font-bold text-base hover:from-cyan-400 hover:to-blue-500 transition-all duration-200 shadow-[0_0_25px_rgba(6,182,212,0.3)] hover:shadow-[0_0_35px_rgba(6,182,212,0.5)] flex items-center justify-center gap-2 group cursor-pointer"
          >
            <FileSearch className="w-5 h-5 text-slate-950" />
            <span>Verify a News Claim</span>
            <ArrowRight className="w-4 h-4 text-slate-950 group-hover:translate-x-1 transition-transform" />
          </Link>

          <Link
            to="/how-it-works"
            className="w-full sm:w-auto px-8 py-4 rounded-xl bg-slate-900/90 border border-slate-700/80 text-slate-200 hover:text-white hover:bg-slate-800 hover:border-cyan-500/40 font-semibold text-base transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer"
          >
            <span>How It Works</span>
          </Link>
        </div>

        {/* Key Pillars */}
        <div className="pt-6 border-t border-slate-800/60 grid grid-cols-2 md:grid-cols-3 gap-4 text-left max-w-3xl mx-auto">
          <div className="flex items-center gap-2.5 text-xs text-slate-400 font-mono">
            <CheckCircle2 className="w-4 h-4 text-cyan-400 shrink-0" />
            <span>Zero Hallucinated Data</span>
          </div>
          <div className="flex items-center gap-2.5 text-xs text-slate-400 font-mono">
            <CheckCircle2 className="w-4 h-4 text-cyan-400 shrink-0" />
            <span>Source Transparency</span>
          </div>
          <div className="col-span-2 md:col-span-1 flex items-center gap-2.5 text-xs text-slate-400 font-mono">
            <Lock className="w-4 h-4 text-cyan-400 shrink-0" />
            <span>Production API Verified</span>
          </div>
        </div>

      </div>
    </section>
  );
};
