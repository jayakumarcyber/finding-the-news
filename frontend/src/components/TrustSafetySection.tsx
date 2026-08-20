import React from 'react';
import { ShieldCheck, CheckCircle2 } from 'lucide-react';

export const TrustSafetySection: React.FC = () => {
  const principles = [
    {
      title: 'No Fabricated Sources',
      description: 'Zero generative hallucination. All citations are retrieved directly from verifiable news agencies.',
    },
    {
      title: 'No Fabricated URLs',
      description: 'Links point strictly to authentic publisher domains. We never construct placeholder URLs.',
    },
    {
      title: 'No Unsupported Verdicts',
      description: 'Every claim decision requires multi-source evidence grounding. Zero black-box guessing.',
    },
    {
      title: 'No Guessed Dates or Facts',
      description: 'Entity details (time, location, people) are extracted strictly from explicit reporting.',
    },
    {
      title: 'Insufficient Evidence → UNVERIFIED',
      description: 'When breaking news lacks corroborated coverage, the system yields UNVERIFIED rather than guessing.',
    },
    {
      title: 'Complete Source Transparency',
      description: 'Every verdict displays supporting and contradicting articles with domain credibility ratings.',
    },
  ];

  return (
    <section className="py-16 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="glass-panel-glow rounded-3xl p-8 sm:p-12 relative overflow-hidden">
          
          <div className="max-w-3xl mx-auto text-center mb-12">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-cyan-950/80 border border-cyan-500/30 text-cyan-300 text-xs font-mono mb-4">
              <ShieldCheck className="w-4 h-4 text-cyan-400" />
              <span>CORE ARCHITECTURAL GUARANTEE</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
              Built Around Evidence, Not Assumptions
            </h2>
            <p className="mt-3 text-slate-300 text-sm sm:text-base leading-relaxed">
              Finding the News operates under strict cybersecurity and journalistic standards. Truth is measured through verifiable evidence, never generative guessing.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {principles.map((item) => (
              <div
                key={item.title}
                className="p-5 rounded-2xl bg-slate-950/60 border border-slate-800/90 hover:border-cyan-500/40 transition-all duration-200"
              >
                <div className="flex items-center gap-2.5 mb-2.5">
                  <CheckCircle2 className="w-5 h-5 text-cyan-400 shrink-0" />
                  <h3 className="text-sm font-bold text-white font-mono">
                    {item.title}
                  </h3>
                </div>
                <p className="text-xs text-slate-400 leading-relaxed pl-7">
                  {item.description}
                </p>
              </div>
            ))}
          </div>

        </div>

      </div>
    </section>
  );
};
