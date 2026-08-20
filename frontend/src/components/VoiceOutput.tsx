import React, { useState, useEffect } from 'react';
import { Volume2, VolumeX, Pause, Play, Square } from 'lucide-react';

interface VoiceOutputProps {
  text: string;
  autoPlay?: boolean;
}

export type SpeechState = 'IDLE' | 'SPEAKING' | 'PAUSED' | 'STOPPED' | 'UNSUPPORTED';

export const VoiceOutput: React.FC<VoiceOutputProps> = ({ text, autoPlay = false }) => {
  const [speechState, setSpeechState] = useState<SpeechState>('IDLE');

  useEffect(() => {
    if (!('speechSynthesis' in window)) {
      setSpeechState('UNSUPPORTED');
      return;
    }

    if (autoPlay && text) {
      speakText();
    }

    return () => {
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, [text, autoPlay]);

  const speakText = () => {
    if (!('speechSynthesis' in window) || !text) {
      setSpeechState('UNSUPPORTED');
      return;
    }

    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 1.0;
    utterance.pitch = 1.0;
    utterance.lang = 'en-US';

    utterance.onstart = () => setSpeechState('SPEAKING');
    utterance.onend = () => setSpeechState('IDLE');
    utterance.onerror = () => setSpeechState('IDLE');
    utterance.onpause = () => setSpeechState('PAUSED');
    utterance.onresume = () => setSpeechState('SPEAKING');

    window.speechSynthesis.speak(utterance);
  };

  const handlePause = () => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.pause();
      setSpeechState('PAUSED');
    }
  };

  const handleResume = () => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.resume();
      setSpeechState('SPEAKING');
    }
  };

  const handleStop = () => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      setSpeechState('STOPPED');
    }
  };

  if (speechState === 'UNSUPPORTED') {
    return (
      <span className="text-[11px] font-mono text-slate-500 flex items-center gap-1">
        <VolumeX className="w-3.5 h-3.5" /> Audio output unsupported
      </span>
    );
  }

  return (
    <div className="inline-flex items-center gap-1.5 p-1 rounded-xl bg-slate-950 border border-slate-800">
      {speechState === 'IDLE' || speechState === 'STOPPED' ? (
        <button
          onClick={speakText}
          aria-label="Play spoken answer"
          className="px-2.5 py-1 rounded-lg bg-cyan-950 text-cyan-300 border border-cyan-500/30 text-xs font-mono font-bold hover:bg-cyan-900 transition-colors flex items-center gap-1 cursor-pointer"
        >
          <Volume2 className="w-3.5 h-3.5 text-cyan-400" />
          <span>Listen</span>
        </button>
      ) : speechState === 'SPEAKING' ? (
        <>
          <button
            onClick={handlePause}
            aria-label="Pause spoken answer"
            className="p-1.5 rounded-lg bg-amber-950 text-amber-300 border border-amber-500/30 text-xs hover:bg-amber-900 transition-colors cursor-pointer"
          >
            <Pause className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={handleStop}
            aria-label="Stop spoken answer"
            className="p-1.5 rounded-lg bg-rose-950 text-rose-300 border border-rose-500/30 text-xs hover:bg-rose-900 transition-colors cursor-pointer"
          >
            <Square className="w-3.5 h-3.5" />
          </button>
          <span className="text-[10px] font-mono text-cyan-400 animate-pulse px-2">
            Speaking...
          </span>
        </>
      ) : (
        /* PAUSED */
        <>
          <button
            onClick={handleResume}
            aria-label="Resume spoken answer"
            className="p-1.5 rounded-lg bg-emerald-950 text-emerald-300 border border-emerald-500/30 text-xs hover:bg-emerald-900 transition-colors cursor-pointer"
          >
            <Play className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={handleStop}
            aria-label="Stop spoken answer"
            className="p-1.5 rounded-lg bg-rose-950 text-rose-300 border border-rose-500/30 text-xs hover:bg-rose-900 transition-colors cursor-pointer"
          >
            <Square className="w-3.5 h-3.5" />
          </button>
          <span className="text-[10px] font-mono text-amber-400 px-2">
            Paused
          </span>
        </>
      )}
    </div>
  );
};
