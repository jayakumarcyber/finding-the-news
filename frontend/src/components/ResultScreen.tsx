import React, { useState, useEffect } from 'react';
import { VerificationResult, SourceCategory, SourceStanceAnalysis, EvidencePassage, EventIntelligenceResult } from '../types/verification';
import { VerdictBadge } from './VerdictBadge';
import { EvidenceConfidence } from './EvidenceConfidence';
import { EvidenceScore } from './EvidenceScore';
import { SourceCard } from './SourceCard';
import { SourceFilterBar } from './SourceFilterBar';
import { VoiceAssistantPanel } from './VoiceAssistantPanel';
import { SourceAgreementBadge } from './SourceAgreementBadge';
import { ConflictCard } from './ConflictCard';
import { SourceGraph } from './SourceGraph';
import { EventTimeline } from './EventTimeline';
import { EntityPanel } from './EntityPanel';
import { analyzeEventsAndTimeline } from '../services/api';
import {
  Calendar,
  Clock,
  MapPin,
  Users,
  Building,
  RotateCcw,
  AlertTriangle,
  ShieldCheck,
  CheckCircle2,
  Quote,
  GitCompare,
} from 'lucide-react';

interface ResultScreenProps {
  result: VerificationResult;
  onReset: () => void;
}

export const ResultScreen: React.FC<ResultScreenProps> = ({ result, onReset }) => {
  const [selectedCategory, setSelectedCategory] = useState<SourceCategory>('ALL');
  const [sortBy, setSortBy] = useState<'relevance' | 'publisher'>('relevance');
  const [eventResult, setEventResult] = useState<EventIntelligenceResult | null>(null);

  const analysis = result.analysisResult;
  const searchData = result.searchData;
  const sources = searchData?.sources || result.sources || [];
  const conflictAnalysis = analysis?.conflict_analysis;

  useEffect(() => {
    if (result.claimText && sources.length > 0) {
      analyzeEventsAndTimeline(result.claimText, sources).then(({ data }) => {
        if (data) setEventResult(data);
      });
    }
  }, [result.claimText, sources]);

  // Build map of url -> SourceStanceAnalysis
  const stanceMap: Record<string, SourceStanceAnalysis> = {};
  if (analysis?.source_analysis) {
    analysis.source_analysis.forEach((sa) => {
      if (sa.url) stanceMap[sa.url] = sa;
    });
  }

  // Check if any source had access limitations
  const hasAccessLimitations = sources.some(
    (s) => s.retrieval_status && s.retrieval_status !== 'FETCHED' && s.retrieval_status !== 'PENDING'
  );

  // Collect all extracted evidence passages across sources
  const allExtractedPassages: EvidencePassage[] = [];
  sources.forEach((src) => {
    if (src.evidence_passages && Array.isArray(src.evidence_passages)) {
      src.evidence_passages.forEach((p) => allExtractedPassages.push(p));
    }
  });

  // Category counts calculation
  const counts: Record<string, number> = {
    ALL: sources.length,
    OFFICIAL: 0,
    MAJOR_NEWS: 0,
    FACT_CHECK: 0,
    SPECIALIZED: 0,
    SECONDARY: 0,
    UNKNOWN: 0,
  };

  sources.forEach((src) => {
    const typeStr = (src.source_type || src.sourceType || 'SECONDARY').toUpperCase();
    if (counts[typeStr] !== undefined) {
      counts[typeStr] += 1;
    }
  });

  // Filter sources
  const filteredSources = sources.filter((src) => {
    if (selectedCategory === 'ALL') return true;
    const typeStr = (src.source_type || src.sourceType || 'SECONDARY').toUpperCase();
    return typeStr === selectedCategory;
  });

  // Sort sources
  const sortedSources = [...filteredSources].sort((a, b) => {
    if (sortBy === 'relevance') {
      return (b.relevance_score || 0) - (a.relevance_score || 0);
    } else {
      const pA = a.publisher || '';
      const pB = b.publisher || '';
      return pA.localeCompare(pB);
    }
  });

  const eventDetails = analysis?.event_details || result.eventDetails;

  return (
    <div className="space-y-6 max-w-4xl mx-auto my-8 animate-fadeIn">
      
      {/* Main Result Card */}
      <div className="glass-panel-glow rounded-3xl p-6 sm:p-8 space-y-6">
        
        {/* Claim Header & Verdict */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-6 border-b border-slate-800/80">
          <div className="space-y-2 flex-1">
            <span className="text-xs font-mono text-cyan-400 uppercase tracking-widest flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-cyan-400" /> VERIFIED CLAIM
            </span>
            <h2 className="text-xl sm:text-2xl font-bold text-white leading-snug">
              "{result.claimText}"
            </h2>
            <p className="text-xs font-mono text-slate-400">
              Verified at: <span className="text-slate-300">{result.verifiedAt}</span>
            </p>
          </div>

          <div className="self-start md:self-auto">
            <VerdictBadge
              status={analysis?.verdict || result.status}
              size="lg"
              subtext="AI Evidence Engine Verdict"
            />
          </div>
        </div>

        {/* Evidence Confidence Meter */}
        {analysis?.confidence && (
          <EvidenceConfidence
            score={analysis.confidence.score}
            level={analysis.confidence.level}
          />
        )}

        {/* Phase 8 Source Consensus & Agreement Header */}
        {conflictAnalysis && (
          <div className="glass-panel p-5 rounded-2xl border border-slate-800/80 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-mono font-bold text-cyan-400 uppercase tracking-wider flex items-center gap-2">
                <GitCompare className="w-4 h-4 text-cyan-400" />
                <span>Source Consensus & Agreement</span>
              </h3>
            </div>

            <SourceAgreementBadge
              level={conflictAnalysis.agreement_level || 'HIGH_AGREEMENT'}
              possibleSameOrigin={conflictAnalysis.possible_same_origin_detected}
            />

            {conflictAnalysis.summary && (
              <p className="text-xs font-sans text-slate-200 leading-relaxed pt-1">
                {conflictAnalysis.summary}
              </p>
            )}
          </div>
        )}

        {/* Phase 8 Evidence Flow Diagram */}
        <SourceGraph claimText={result.claimText} sources={sources} />

        {/* Phase 9 Event Intelligence & Timeline Components */}
        {eventResult?.timeline && eventResult.timeline.length > 0 && (
          <EventTimeline timeline={eventResult.timeline} />
        )}

        {eventResult?.entities && eventResult.entities.length > 0 && (
          <EntityPanel entities={eventResult.entities} />
        )}

        {/* Phase 8 Detected Conflicts List */}
        {conflictAnalysis?.conflicts && conflictAnalysis.conflicts.length > 0 && (
          <div className="space-y-3">
            <h3 className="text-xs font-mono font-bold text-slate-200 uppercase tracking-wider flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-400" />
              <span>Detected Reporting Discrepancies ({conflictAnalysis.conflicts.length})</span>
            </h3>

            <div className="grid grid-cols-1 gap-4">
              {conflictAnalysis.conflicts.map((item, idx) => (
                <ConflictCard key={idx} conflict={item} />
              ))}
            </div>
          </div>
        )}

        {/* Source Access Limitations Warning */}
        {hasAccessLimitations && (
          <div className="p-4 rounded-2xl bg-amber-950/40 border border-amber-500/40 text-amber-200 text-sm flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
            <div>
              <span className="font-bold font-mono text-xs uppercase tracking-wider block mb-0.5">
                Source Access Limitations Noted
              </span>
              <p className="text-xs text-amber-300/90 leading-relaxed">
                Some candidate sources could not be accessed directly (due to paywalls, timeouts, or anti-bot protections). The verdict is supported by available search evidence and retrieved webpage passages.
              </p>
            </div>
          </div>
        )}

        {/* Why This Verdict? */}
        <div className="glass-panel p-5 rounded-2xl border border-slate-800/80 space-y-2">
          <h3 className="text-xs font-mono font-bold text-cyan-400 uppercase tracking-wider flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-cyan-400" />
            <span>Why This Verdict?</span>
          </h3>
          <p className="text-sm text-slate-200 leading-relaxed font-sans">
            {analysis?.explanation || result.summary}
          </p>
        </div>

        {/* Correct Answer & What Actually Happened */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="glass-panel p-5 rounded-2xl border border-slate-800/80 space-y-2">
            <h3 className="text-xs font-mono font-bold text-emerald-400 uppercase tracking-wider">
              Correct Answer
            </h3>
            <p className="text-xs sm:text-sm text-slate-200 leading-relaxed font-sans">
              {analysis?.correct_answer || result.correctAnswer || 'Answer supported by evidence.'}
            </p>
          </div>

          <div className="glass-panel p-5 rounded-2xl border border-slate-800/80 space-y-2">
            <h3 className="text-xs font-mono font-bold text-sky-400 uppercase tracking-wider">
              What Actually Happened?
            </h3>
            <p className="text-xs sm:text-sm text-slate-200 leading-relaxed font-sans">
              {analysis?.what_actually_happened || result.whatActuallyHappened || 'Context from evidence reporting.'}
            </p>
          </div>
        </div>

        {/* Extracted Evidence Used Section */}
        {allExtractedPassages.length > 0 && (
          <div className="glass-panel p-5 rounded-2xl border border-slate-800/80 space-y-3">
            <h3 className="text-xs font-mono font-bold text-cyan-400 uppercase tracking-wider flex items-center gap-2">
              <Quote className="w-4 h-4 text-cyan-400" />
              <span>Evidence Used (Extracted Article Passages)</span>
            </h3>

            <div className="grid grid-cols-1 gap-3">
              {allExtractedPassages.slice(0, 4).map((p, idx) => (
                <div key={idx} className="p-3.5 rounded-xl bg-slate-950/80 border border-slate-800 space-y-1.5">
                  <div className="flex items-center justify-between text-[11px] font-mono text-slate-400">
                    <span className="text-cyan-400 font-bold">{p.publisher || 'Source Publisher'}</span>
                    <span className="text-slate-300">Evidence Relevance: {Math.round(p.relevance_score * 100)}%</span>
                  </div>
                  <p className="text-xs font-sans italic text-slate-200 leading-relaxed">
                    "{p.passage}"
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Event Details Grid */}
        <div className="glass-panel p-5 rounded-2xl border border-slate-800/80">
          <h3 className="text-xs font-mono font-bold text-slate-200 uppercase tracking-wider mb-4">
            Event Details (Extracted from Evidence)
          </h3>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
            <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800">
              <span className="text-[10px] font-mono text-slate-400 mb-1 flex items-center gap-1">
                <Calendar className="w-3 h-3 text-cyan-400" /> DATE
              </span>
              <span className="text-xs font-mono text-slate-200 font-semibold truncate block">
                {eventDetails?.date || 'Not established by available evidence'}
              </span>
            </div>

            <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800">
              <span className="text-[10px] font-mono text-slate-400 mb-1 flex items-center gap-1">
                <Clock className="w-3 h-3 text-cyan-400" /> TIME
              </span>
              <span className="text-xs font-mono text-slate-200 font-semibold truncate block">
                {eventDetails?.time || 'Not established by available evidence'}
              </span>
            </div>

            <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800">
              <span className="text-[10px] font-mono text-slate-400 mb-1 flex items-center gap-1">
                <MapPin className="w-3 h-3 text-cyan-400" /> LOCATION
              </span>
              <span className="text-xs font-mono text-slate-200 font-semibold truncate block">
                {eventDetails?.location || 'Not established by available evidence'}
              </span>
            </div>

            <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800">
              <span className="text-[10px] font-mono text-slate-400 mb-1 flex items-center gap-1">
                <Users className="w-3 h-3 text-cyan-400" /> PEOPLE
              </span>
              <span className="text-xs font-mono text-slate-200 font-semibold truncate block">
                {eventDetails?.people && eventDetails.people.length > 0 ? eventDetails.people.join(', ') : 'Not established by available evidence'}
              </span>
            </div>

            <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800 col-span-2 sm:col-span-1">
              <span className="text-[10px] font-mono text-slate-400 mb-1 flex items-center gap-1">
                <Building className="w-3 h-3 text-cyan-400" /> ORGANIZATION
              </span>
              <span className="text-xs font-mono text-slate-200 font-semibold truncate block">
                {eventDetails?.organizations && eventDetails.organizations.length > 0
                  ? eventDetails.organizations.join(', ')
                  : eventDetails?.organization || 'Not established by available evidence'}
              </span>
            </div>
          </div>
        </div>

        {/* Evidence Summary Component */}
        <EvidenceScore
          summary={{
            sources_checked: analysis?.evidence_summary?.sources_checked || sources.length,
            sourcesChecked: analysis?.evidence_summary?.sources_checked || sources.length,
            supporting: analysis?.evidence_summary?.supporting || 0,
            contradicting: analysis?.evidence_summary?.contradicting || 0,
            unclear: analysis?.evidence_summary?.unclear || 0,
            confidenceScore: analysis?.confidence?.score || null,
          }}
          isEngineConnected={true}
        />

        {/* Source Citations & Stance Analysis Section */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-mono font-bold text-slate-200 uppercase tracking-wider">
              Source Stance & Content Retrieval ({filteredSources.length})
            </h3>
          </div>

          <SourceFilterBar
            selectedCategory={selectedCategory}
            onSelectCategory={setSelectedCategory}
            sortBy={sortBy}
            onSelectSort={setSortBy}
            counts={counts}
          />

          {sortedSources.length === 0 ? (
            <SourceCard isEmpty={true} />
          ) : (
            <div className="grid grid-cols-1 gap-4">
              {sortedSources.map((src, idx) => (
                <SourceCard
                  key={src.url || idx}
                  source={src}
                  stanceAnalysis={stanceMap[src.url]}
                />
              ))}
            </div>
          )}
        </div>

        {/* Reset Action */}
        <div className="pt-6 border-t border-slate-800/80 flex justify-center">
          <button
            onClick={onReset}
            className="px-6 py-3 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 hover:text-white hover:border-cyan-500/40 text-xs font-mono font-bold transition-all flex items-center gap-2 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4 text-cyan-400" />
            <span>Verify Another Claim</span>
          </button>
        </div>

      </div>

      {/* Two-Way Voice Assistant Panel (Phase 7 Integration) */}
      <VoiceAssistantPanel verificationResult={result} />

    </div>
  );
};
