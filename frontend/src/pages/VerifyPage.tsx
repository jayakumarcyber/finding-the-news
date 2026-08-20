import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { VerificationWorkflowState, VerificationResult, PipelineVerificationResponse } from '../types/verification';
import { VerificationInput } from '../components/VerificationInput';
import { VerificationLoading } from '../components/VerificationLoading';
import { ResultScreen } from '../components/ResultScreen';
import { ShieldCheck } from 'lucide-react';

export const VerifyPage: React.FC = () => {
  const location = useLocation();
  const [workflowState, setWorkflowState] = useState<VerificationWorkflowState>('idle');
  const [currentClaim, setCurrentClaim] = useState<string>('');
  const [resultData, setResultData] = useState<VerificationResult | null>(null);

  useEffect(() => {
    if (location.state && (location.state as { claimText?: string }).claimText) {
      const initial = (location.state as { claimText: string }).claimText;
      setCurrentClaim(initial);
      setWorkflowState('verifying');
    }
  }, [location.state]);

  const handleClaimSubmit = (claimText: string) => {
    setCurrentClaim(claimText);
    setWorkflowState('verifying');
  };

  const handleLoadingComplete = (pipelineData: PipelineVerificationResponse | null) => {
    if (!pipelineData || !pipelineData.verdict_result) {
      // Fallback
      const fallbackResult: VerificationResult = {
        claimText: currentClaim,
        status: 'UNVERIFIED',
        summary: 'No reliable search results or evidence could be retrieved.',
        correctAnswer: 'Unable to establish truth due to lack of sources.',
        whatActuallyHappened: null,
        eventDetails: { date: null, time: null, location: null, people: [], organizations: [] },
        evidenceSummary: { sources_checked: 0, supporting: 0, contradicting: 0, unclear: 0 },
        sources: [],
        verifiedAt: new Date().toLocaleString(),
        isEngineConnected: true,
      };
      setResultData(fallbackResult);
      setWorkflowState('result');
      return;
    }

    const verdictResult = pipelineData.verdict_result;

    const formattedResult: VerificationResult = {
      claimText: pipelineData.claim || currentClaim,
      status: verdictResult.verdict,
      summary: verdictResult.explanation,
      correctAnswer: verdictResult.correct_answer,
      whatActuallyHappened: verdictResult.what_actually_happened || null,
      eventDetails: verdictResult.event_details,
      evidenceSummary: verdictResult.evidence_summary,
      confidenceData: verdictResult.confidence,
      analysisResult: verdictResult,
      searchData: pipelineData.search_data,
      sources: pipelineData.search_data?.sources || [],
      verifiedAt: new Date().toLocaleString(),
      isEngineConnected: true,
    };

    setResultData(formattedResult);
    setWorkflowState('result');
  };

  const handleReset = () => {
    setWorkflowState('idle');
    setCurrentClaim('');
    setResultData(null);
  };

  return (
    <div className="py-10 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto min-h-[calc(100vh-16rem)]">
      
      {/* Page Header */}
      <div className="text-center max-w-3xl mx-auto mb-8">
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-slate-900 border border-slate-800 text-xs font-mono text-cyan-400 mb-3">
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>VERIFICATION WORKSPACE</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
          Verify a News Claim
        </h1>
        <p className="mt-2 text-slate-400 text-sm">
          Submit any headline or claim statement for real-time search retrieval & AI evidence verification.
        </p>
      </div>

      {/* State Machine Views */}
      {workflowState === 'idle' && (
        <VerificationInput onVerifySubmit={handleClaimSubmit} initialClaim={currentClaim} />
      )}

      {workflowState === 'verifying' && (
        <VerificationLoading claimText={currentClaim} onComplete={handleLoadingComplete} />
      )}

      {workflowState === 'result' && resultData && (
        <ResultScreen result={resultData} onReset={handleReset} />
      )}

    </div>
  );
};
