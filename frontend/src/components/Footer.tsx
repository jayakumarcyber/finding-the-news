import React from 'react';
import { ShieldCheck, Terminal } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="border-t border-slate-800/80 bg-slate-950/80 backdrop-blur-lg py-10 mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-cyan-950/80 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
              <ShieldCheck className="w-4 h-4" />
            </div>
            <div>
              <span className="font-bold text-white tracking-wider font-mono text-sm">
                FINDING THE NEWS
              </span>
              <p className="text-xs text-slate-400">
                Phase 1 — Project Foundation
              </p>
            </div>
          </div>

          <div className="flex items-center gap-6 text-xs text-slate-400 font-mono">
            <div className="flex items-center gap-1.5">
              <Terminal className="w-3.5 h-3.5 text-cyan-400" />
              <span>FastAPI Backend v1.0.0</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-cyan-400"></span>
              <span>React 18 + Vite</span>
            </div>
          </div>

          <div className="text-xs text-slate-400 text-center md:text-right font-mono">
            <p>&copy; {new Date().getFullYear()} Finding the News. Production Foundation.</p>
          </div>

        </div>
      </div>
    </footer>
  );
};
