import React, { useState, useEffect, useRef } from 'react';
import { Mic, MicOff, RefreshCw, ShieldCheck, AlertCircle, Volume2 } from 'lucide-react';

export interface VoiceInputProps {
  onClaimSubmit: (claimText: string) => void;
  lang?: string;
}

export type VoiceState = 'IDLE' | 'LISTENING' | 'PROCESSING' | 'READY' | 'ERROR' | 'UNSUPPORTED';

export const VoiceInput: React.FC<VoiceInputProps> = ({ onClaimSubmit, lang = 'en-IN' }) => {
  const [voiceState, setVoiceState] = useState<VoiceState>('IDLE');
  const [transcript, setTranscript] = useState<string>('');
  const [interimTranscript, setInterimTranscript] = useState<string>('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    // Check Web Speech API availability
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setVoiceState('UNSUPPORTED');
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = lang;

      recognition.onstart = () => {
        setVoiceState('LISTENING');
        setErrorMsg(null);
      };

      recognition.onresult = (event: any) => {
        let currentInterim = '';
        let currentFinal = '';

        for (let i = event.resultIndex; i < event.results.length; ++i) {
          const trans = event.results[i][0].transcript;
          if (event.results[i].isFinal) {
            currentFinal += trans + ' ';
          } else {
            currentInterim += trans;
          }
        }

        if (currentFinal) {
          setTranscript((prev) => (prev ? prev + ' ' + currentFinal.trim() : currentFinal.trim()));
        }
        setInterimTranscript(currentInterim);
      };

      recognition.onerror = (event: any) => {
        console.warn('Speech recognition error:', event.error);
        if (event.error === 'not-allowed') {
          setErrorMsg('Microphone permission is required for voice input.');
        } else if (event.error === 'no-speech') {
          setErrorMsg('No speech was detected. Please tap to try speaking again.');
        } else {
          setErrorMsg(`Voice input error: ${event.error}`);
        }
        setVoiceState('ERROR');
      };

      recognition.onend = () => {
        setVoiceState((prev) => (prev === 'LISTENING' ? 'READY' : prev));
        setInterimTranscript('');
      };

      recognitionRef.current = recognition;
    } catch (err) {
      setVoiceState('UNSUPPORTED');
    }

    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch (e) {}
      }
    };
  }, [lang]);

  const handleStartListening = () => {
    setErrorMsg(null);
    if (!recognitionRef.current) {
      setVoiceState('UNSUPPORTED');
      return;
    }

    try {
      setTranscript('');
      setInterimTranscript('');
      recognitionRef.current.start();
    } catch (e) {
      try {
        recognitionRef.current.stop();
        recognitionRef.current.start();
      } catch (err) {
        setErrorMsg('Failed to start microphone recording.');
        setVoiceState('ERROR');
      }
    }
  };

  const handleStopListening = () => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch (e) {}
    }
    setVoiceState('READY');
  };

  const handleClear = () => {
    setTranscript('');
    setInterimTranscript('');
    setErrorMsg(null);
    setVoiceState('IDLE');
  };

  const handleSubmit = () => {
    const fullText = (transcript + ' ' + interimTranscript).trim();
    if (fullText.length >= 10) {
      onClaimSubmit(fullText);
    }
  };

  const fullClaimText = (transcript + (interimTranscript ? ' ' + interimTranscript : '')).trim();

  return (
    <div className="space-y-5">
      
      {/* Microphone Control Area */}
      {voiceState === 'UNSUPPORTED' ? (
        <div className="p-6 rounded-2xl bg-amber-950/40 border border-amber-500/40 text-amber-200 text-center space-y-2">
          <AlertCircle className="w-8 h-8 text-amber-400 mx-auto" />
          <h4 className="font-mono font-bold text-sm">Voice Input Unsupported</h4>
          <p className="text-xs text-amber-300/80 font-sans">
            Voice input is not supported in this browser. You can still enter your news claim using text or file upload.
          </p>
        </div>
      ) : (
        <div className="glass-panel p-6 rounded-2xl border border-slate-800 text-center space-y-4">
          
          <div className="relative inline-block">
            {/* Animated Pulse Ring when listening */}
            {voiceState === 'LISTENING' && (
              <div className="absolute -inset-3 rounded-full bg-cyan-500/20 animate-ping" />
            )}

            <button
              onClick={voiceState === 'LISTENING' ? handleStopListening : handleStartListening}
              aria-label={voiceState === 'LISTENING' ? 'Stop voice recording' : 'Start voice recording'}
              className={`relative w-20 h-20 rounded-full flex items-center justify-center transition-all duration-300 shadow-lg cursor-pointer ${
                voiceState === 'LISTENING'
                  ? 'bg-rose-600 text-white shadow-[0_0_30px_rgba(225,29,72,0.5)] animate-pulse'
                  : 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white hover:from-cyan-400 hover:to-blue-500 shadow-[0_0_20px_rgba(6,182,212,0.4)]'
              }`}
            >
              {voiceState === 'LISTENING' ? <MicOff className="w-8 h-8" /> : <Mic className="w-8 h-8" />}
            </button>
          </div>

          <div>
            <span className="text-xs font-mono font-bold uppercase tracking-wider block">
              {voiceState === 'IDLE' && 'Tap microphone to speak claim'}
              {voiceState === 'LISTENING' && 'Listening... Speak your news claim clearly'}
              {voiceState === 'PROCESSING' && 'Processing speech...'}
              {voiceState === 'READY' && 'Transcript ready for review'}
              {voiceState === 'ERROR' && 'Voice input paused'}
            </span>
            <span className="text-[11px] font-mono text-slate-500 block mt-1">
              Language: {lang} • Powered by Web Speech API
            </span>
          </div>

        </div>
      )}

      {/* Live Transcript Display & Review Area */}
      {(fullClaimText || voiceState === 'LISTENING' || voiceState === 'READY') && (
        <div className="glass-panel p-5 rounded-2xl border border-slate-800 space-y-3 animate-fadeIn">
          
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono font-bold text-cyan-400 uppercase tracking-wider flex items-center gap-1.5">
              <Volume2 className="w-3.5 h-3.5" /> Review Extracted Transcript
            </span>
            {fullClaimText && (
              <button
                onClick={handleClear}
                className="text-xs font-mono text-slate-400 hover:text-rose-400 transition-colors flex items-center gap-1 cursor-pointer"
              >
                <RefreshCw className="w-3 h-3" /> Clear
              </button>
            )}
          </div>

          <textarea
            rows={3}
            value={fullClaimText}
            onChange={(e) => setTranscript(e.target.value)}
            placeholder="Your spoken transcript will appear here..."
            className="w-full rounded-xl bg-slate-950/80 border border-slate-800 p-3.5 text-sm font-sans text-white focus:outline-none focus:border-cyan-400 transition-all resize-none"
          />

          <div className="flex justify-end gap-3 pt-2">
            <button
              onClick={handleSubmit}
              disabled={fullClaimText.length < 10}
              className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-mono text-xs font-bold hover:from-cyan-400 hover:to-blue-500 transition-all shadow-[0_0_15px_rgba(6,182,212,0.3)] disabled:opacity-50 flex items-center gap-2 cursor-pointer"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>VERIFY CLAIM</span>
            </button>
          </div>

        </div>
      )}

      {/* Error Message Banner */}
      {errorMsg && (
        <div className="p-3.5 rounded-xl bg-rose-950/60 border border-rose-500/40 text-rose-300 text-xs font-mono flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-rose-400 flex-shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

    </div>
  );
};
