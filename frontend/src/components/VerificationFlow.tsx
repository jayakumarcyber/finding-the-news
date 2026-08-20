import React from 'react';
import { Type, Globe, Database, Scale, ArrowRight } from 'lucide-react';

export const VerificationFlow: React.FC = () => {
  const steps = [
    {
      id: '01',
      title: 'INPUT',
      subtitle: 'Claim Extraction',
      description: 'News headline, article snippet, file, or voice transcription submitted for verification.',
      icon: Type,
      color: 'text-cyan-400',
      bg: 'bg-cyan-950/40',
      border: 'border-cyan-500/30',
      badge: 'Step 1',
    },
    {
      id: '02',
      title: 'SEARCH',
      subtitle: 'Real-Time Querying',
      description: 'Algorithmic query synthesis searching reliable global news repositories and primary databases.',
      icon: Globe,
      color: 'text-blue-400',
      bg: 'bg-blue-950/40',
      border: 'border-blue-500/30',
      badge: 'Step 2',
    },
    {
      id: '03',
      title: 'EVIDENCE',
      subtitle: 'Multi-Source Analysis',
      description: 'Semantic stance evaluation, domain reputation score, and conflict detection across articles.',
      icon: Database,
      color: 'text-sky-400',
      bg: 'bg-sky-950/40',
      border: 'border-sky-500/30',
      badge: 'Step 3',
    },
    {
      id: '04',
      title: 'VERDICT',
      subtitle: 'AI Truth Engine',
      description: 'Transparent confidence score synthesis with linked source evidence and breakdown.',
      icon: Scale,
      color: 'text-emerald-400',
      bg: 'bg-emerald-950/40',
      border: 'border-emerald-500/30',
      badge: 'Step 4',
    },
  ];

  return (
    <section id="flow" className="py-16 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-14">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-slate-900 border border-slate-800 text-xs font-mono text-cyan-400 mb-3">
            <span>VERIFICATION ENGINE PIPELINE</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
            How Finding the News Works
          </h2>
          <p className="mt-3 text-slate-400 text-base">
            Our upcoming multi-stage verification architecture transforms raw claims into verified truth using real-time web evidence.
          </p>
        </div>

        {/* Verification Pipeline Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 relative">
          {steps.map((step, idx) => {
            const IconComponent = step.icon;
            return (
              <div
                key={step.title}
                className="group relative glass-panel rounded-2xl p-6 border border-slate-800/80 hover:border-cyan-500/40 transition-all duration-300 flex flex-col justify-between"
              >
                <div>
                  {/* Top Bar inside card */}
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-xs font-mono font-semibold px-2 py-0.5 rounded bg-slate-900 border border-slate-800 text-slate-400">
                      {step.badge}
                    </span>
                    <span className="text-2xl font-black font-mono text-slate-700 group-hover:text-cyan-500/40 transition-colors">
                      {step.id}
                    </span>
                  </div>

                  {/* Icon */}
                  <div className={`w-12 h-12 rounded-xl ${step.bg} ${step.border} border flex items-center justify-center ${step.color} mb-4 shadow-lg`}>
                    <IconComponent className="w-6 h-6" />
                  </div>

                  {/* Title & Subtitle */}
                  <h3 className="text-xl font-bold text-white tracking-wide mb-1 font-mono">
                    {step.title}
                  </h3>
                  <h4 className="text-xs font-semibold text-cyan-400 mb-3 uppercase tracking-wider">
                    {step.subtitle}
                  </h4>

                  {/* Description */}
                  <p className="text-sm text-slate-400 leading-relaxed">
                    {step.description}
                  </p>
                </div>

                {/* Arrow indicator between steps for desktop */}
                {idx < steps.length - 1 && (
                  <div className="hidden lg:block absolute -right-3 top-1/2 -translate-y-1/2 z-20 text-slate-600">
                    <ArrowRight className="w-6 h-6" />
                  </div>
                )}
              </div>
            );
          })}
        </div>

      </div>
    </section>
  );
};
