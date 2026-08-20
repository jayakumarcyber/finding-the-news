import React from 'react';
import { Search, ShieldCheck, Cpu, GitCompare, Layers, FileCode } from 'lucide-react';

export const FeatureCard: React.FC = () => {
  const features = [
    {
      icon: Search,
      title: 'Real-Time Web Search',
      description: 'Queries global breaking news streams and archival sources instantly to discover corroborating coverage.',
    },
    {
      icon: ShieldCheck,
      title: 'Domain Reputation Engine',
      description: 'Evaluates publisher history, author credibility score, and domain trust authority before analyzing.',
    },
    {
      icon: Cpu,
      title: 'Semantic Stance Analysis',
      description: 'Deconstructs headline assertions into verifiable sub-claims using advanced natural language processing.',
    },
    {
      icon: GitCompare,
      title: 'Conflict & Contradiction Detection',
      description: 'Identifies conflicting statistics, opposing timelines, and contradictory quotes across multi-source reporting.',
    },
    {
      icon: Layers,
      title: 'Transparent Truth Verdicts',
      description: 'Provides clean evidence cards with direct primary source citations rather than black-box AI outputs.',
    },
    {
      icon: FileCode,
      title: 'Modular API Architecture',
      description: 'Extensible FastAPI backend engineered for multi-modal ingestion (text, image OCR, voice streams).',
    },
  ];

  return (
    <section id="features" className="py-16 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-12">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-slate-900 border border-slate-800 text-xs font-mono text-cyan-400 mb-3">
            <span>PLATFORM CAPABILITIES</span>
          </div>
          <h2 className="text-3xl font-bold text-white tracking-tight">
            Engineered for Truth & Reliability
          </h2>
          <p className="mt-2 text-slate-400 text-sm">
            Architected to eliminate hallucination by grounding all verdicts in real-time cross-verified evidence.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="glass-panel p-6 rounded-2xl border border-slate-800/80 hover:border-cyan-500/30 transition-all duration-200 group"
              >
                <div className="w-10 h-10 rounded-xl bg-cyan-950/60 border border-cyan-500/30 flex items-center justify-center text-cyan-400 mb-4 group-hover:scale-110 transition-transform">
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="text-lg font-bold text-slate-100 mb-2 font-mono">
                  {item.title}
                </h3>
                <p className="text-xs text-slate-400 leading-relaxed">
                  {item.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
