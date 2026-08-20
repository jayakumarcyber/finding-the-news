import React, { useState } from 'react';
import { FileExtractionResponse, ExtractedClaim } from '../types/verification';
import { FileUpload } from './FileUpload';
import { VoiceInput } from './VoiceInput';
import { ShieldCheck, Search, Sparkles, FileText, Mic, Edit3, CheckCircle2, AlertTriangle, RefreshCw } from 'lucide-react';

interface VerificationInputProps {
  onVerifySubmit: (claimText: string) => void;
  initialClaim?: string;
}

export const VerificationInput: React.FC<VerificationInputProps> = ({ onVerifySubmit, initialClaim = '' }) => {
  const [activeTab, setActiveTab] = useState<'text' | 'file' | 'voice'>('text');
  const [claimText, setClaimText] = useState<string>(initialClaim);
  
  // Phase 6 Extraction State
  const [extractionResponse, setExtractionResponse] = useState<FileExtractionResponse | null>(null);
  const [selectedClaimText, setSelectedClaimText] = useState<string>('');
  const [isEditing, setIsEditing] = useState<boolean>(false);

  const sampleClaims = [
    'The government has announced a complete ban on Instagram in India.',
    'NASA confirms successful launch of new lunar satellite mission.',
    'Scientists discover new solar battery with 95% efficiency.',
  ];

  const handleTextSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (claimText.trim().length >= 10) {
      onVerifySubmit(claimText.trim());
    }
  };

  const handleExtractionSuccess = (response: FileExtractionResponse) => {
    setExtractionResponse(response);
    if (response.claims && response.claims.length > 0) {
      setSelectedClaimText(response.claims[0].text);
    } else if (response.extraction.extracted_text) {
      setSelectedClaimText(response.extraction.extracted_text.slice(0, 300));
    }
  };

  const handleConfirmedClaimSubmit = () => {
    if (selectedClaimText.trim().length >= 10) {
      onVerifySubmit(selectedClaimText.trim());
    }
  };

  const handleVoiceClaimSubmit = (voiceTranscriptText: string) => {
    onVerifySubmit(voiceTranscriptText);
  };

  const handleResetExtraction = () => {
    setExtractionResponse(null);
    setSelectedClaimText('');
    setIsEditing(false);
  };

  const isLowConfidence = extractionResponse?.extraction.ocr_used &&
    extractionResponse.extraction.ocr_confidence !== null &&
    (extractionResponse.extraction.ocr_confidence || 100) < 70;

  return (
    <div className="glass-panel-glow rounded-3xl p-6 sm:p-8 max-w-3xl mx-auto my-8 space-y-6">
      
      {/* Header & Tabs */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800/80">
        <div>
          <h2 className="text-xl font-bold font-mono text-white tracking-wide flex items-center gap-2">
            <span>REAL-TIME VERIFICATION ENGINE</span>
            <Sparkles className="w-4 h-4 text-cyan-400" />
          </h2>
          <p className="text-xs text-slate-400 font-mono mt-0.5">
            Submit text headline, speak news claim, or upload screenshot for AI cross-examination.
          </p>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-950 border border-slate-800 self-start sm:self-auto">
          <button
            onClick={() => { setActiveTab('text'); handleResetExtraction(); }}
            className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
              activeTab === 'text'
                ? 'bg-cyan-950 text-cyan-300 border border-cyan-500/40'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Search className="w-3.5 h-3.5" />
            <span>TEXT</span>
          </button>

          <button
            onClick={() => { setActiveTab('voice'); handleResetExtraction(); }}
            className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
              activeTab === 'voice'
                ? 'bg-cyan-950 text-cyan-300 border border-cyan-500/40'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Mic className="w-3.5 h-3.5" />
            <span>VOICE</span>
          </button>

          <button
            onClick={() => { setActiveTab('file'); handleResetExtraction(); }}
            className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
              activeTab === 'file'
                ? 'bg-cyan-950 text-cyan-300 border border-cyan-500/40'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            <span>FILE</span>
          </button>
        </div>
      </div>

      {/* TEXT TAB VIEW */}
      {activeTab === 'text' && (
        <form onSubmit={handleTextSubmit} className="space-y-4">
          <div className="relative">
            <textarea
              rows={4}
              value={claimText}
              onChange={(e) => setClaimText(e.target.value)}
              placeholder="Paste headline or news claim to verify... (e.g. 'The government has announced a complete ban on Instagram in India')"
              className="w-full rounded-2xl bg-slate-950/80 border border-slate-800 p-4 text-sm font-sans text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 transition-all resize-none"
            />
            <div className="absolute bottom-3 right-3 text-[11px] font-mono text-slate-500">
              {claimText.length}/1000
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-mono text-slate-400">Try sample:</span>
              {sampleClaims.map((sample, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setClaimText(sample)}
                  className="text-[11px] font-mono text-cyan-400/90 hover:text-cyan-300 bg-slate-900 px-2.5 py-1 rounded-lg border border-slate-800 hover:border-cyan-500/30 transition-colors truncate max-w-50"
                >
                  {sample.slice(0, 25)}...
                </button>
              ))}
            </div>

            <button
              type="submit"
              disabled={claimText.trim().length < 10}
              className="w-full sm:w-auto px-6 py-3 rounded-xl bg-linear-to-r from-cyan-500 to-blue-600 text-white font-mono text-xs font-bold hover:from-cyan-400 hover:to-blue-500 transition-all shadow-[0_0_20px_rgba(6,182,212,0.3)] disabled:opacity-50 flex items-center justify-center gap-2 cursor-pointer"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>VERIFY CLAIM</span>
            </button>
          </div>
        </form>
      )}

      {/* VOICE TAB VIEW (Phase 7 Integration) */}
      {activeTab === 'voice' && (
        <VoiceInput onClaimSubmit={handleVoiceClaimSubmit} />
      )}

      {/* FILE TAB VIEW (Phase 6 Integration) */}
      {activeTab === 'file' && (
        <div className="space-y-4">
          {!extractionResponse ? (
            <FileUpload onExtractionSuccess={handleExtractionSuccess} />
          ) : (
            <div className="glass-panel p-6 rounded-2xl border border-slate-800/80 space-y-5 animate-fadeIn">
              
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-800 text-xs font-mono">
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded bg-emerald-950/60 border border-emerald-500/30 text-emerald-300 font-bold">
                    FILE PROCESSED
                  </span>
                  <span className="text-slate-400">Format: {extractionResponse.file_type}</span>
                  <span className="text-slate-400">
                    OCR: {extractionResponse.extraction.ocr_used ? 'Completed' : 'N/A'}
                  </span>
                </div>

                <button
                  onClick={handleResetExtraction}
                  className="text-xs text-slate-400 hover:text-cyan-300 flex items-center gap-1 font-mono cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5" /> Upload Another File
                </button>
              </div>

              {isLowConfidence && (
                <div className="p-3 rounded-xl bg-amber-950/50 border border-amber-500/40 text-amber-200 text-xs font-mono flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
                  <span>Text extraction may be inaccurate. Please review the extracted claim before verification.</span>
                </div>
              )}

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono font-bold text-cyan-400 uppercase tracking-wider flex items-center gap-1">
                    <Edit3 className="w-3.5 h-3.5" /> Extracted Claim for Verification
                  </span>
                  <button
                    onClick={() => setIsEditing(!isEditing)}
                    className="text-[11px] font-mono text-cyan-400 hover:underline"
                  >
                    {isEditing ? 'Done Editing' : 'Edit Text'}
                  </button>
                </div>

                <textarea
                  rows={3}
                  value={selectedClaimText}
                  onChange={(e) => setSelectedClaimText(e.target.value)}
                  readOnly={!isEditing}
                  className={`w-full rounded-xl p-3.5 text-sm font-sans leading-relaxed transition-all resize-none ${
                    isEditing
                      ? 'bg-slate-950 text-white border border-cyan-500/50 focus:outline-none'
                      : 'bg-slate-950/60 text-slate-200 border border-slate-800'
                  }`}
                />
              </div>

              {extractionResponse.claims.length > 1 && (
                <div className="space-y-2">
                  <span className="text-[11px] font-mono text-slate-400">
                    Other candidate claims detected in document:
                  </span>
                  <div className="space-y-1.5">
                    {extractionResponse.claims.slice(1, 4).map((c: ExtractedClaim, idx: number) => (
                      <button
                        key={idx}
                        onClick={() => setSelectedClaimText(c.text)}
                        className={`w-full text-left p-2.5 rounded-xl text-xs font-sans transition-colors cursor-pointer border ${
                          selectedClaimText === c.text
                            ? 'bg-cyan-950/60 border-cyan-500/40 text-cyan-200'
                            : 'bg-slate-900/60 border-slate-800 text-slate-300 hover:border-slate-700'
                        }`}
                      >
                        "{c.text}"
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <button
                onClick={handleConfirmedClaimSubmit}
                disabled={selectedClaimText.trim().length < 10}
                className="w-full py-3.5 rounded-xl bg-linear-to-r from-cyan-500 to-blue-600 text-white font-mono text-xs font-bold hover:from-cyan-400 hover:to-blue-500 transition-all shadow-[0_0_20px_rgba(6,182,212,0.3)] flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                <CheckCircle2 className="w-4 h-4 text-white" />
                <span>VERIFY EXTRACTED CLAIM</span>
              </button>

            </div>
          )}
        </div>
      )}

    </div>
  );
};
