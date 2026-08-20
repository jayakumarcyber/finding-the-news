import React from 'react';
import { ShieldCheck, Lock, Mic, FileText, Key, CheckCircle2 } from 'lucide-react';

export const PrivacyPage: React.FC = () => {
  return (
    <div className="space-y-6 max-w-4xl mx-auto my-8 animate-fadeIn">
      
      {/* Header */}
      <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-slate-800 space-y-2">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-6 h-6 text-cyan-400" />
          <h1 className="text-xl sm:text-2xl font-bold text-white tracking-wide uppercase font-mono">
            PRIVACY CONTROLS & DATA RETENTION
          </h1>
        </div>
        <p className="text-xs text-slate-400 font-mono">
          Finding the News is designed around strict privacy controls, data isolation, and minimal storage.
        </p>
      </div>

      {/* Grid of Privacy Guarantees */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Item 1: Verification History */}
        <div className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-3">
          <div className="flex items-center gap-2 text-cyan-400 font-mono text-sm font-bold">
            <Lock className="w-4 h-4" />
            <span>Verification History Isolation</span>
          </div>
          <p className="text-xs text-slate-300 font-sans leading-relaxed">
            Verification sessions are linked strictly to your authenticated account ID. Cross-user access or deletion is blocked at the database level with strict IDOR protections.
          </p>
          <div className="text-[11px] font-mono text-emerald-400 flex items-center gap-1 font-bold">
            <CheckCircle2 className="w-3.5 h-3.5" /> Stored while enabled (User-Owned Only)
          </div>
        </div>

        {/* Item 2: Voice Recordings */}
        <div className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-3">
          <div className="flex items-center gap-2 text-sky-400 font-mono text-sm font-bold">
            <Mic className="w-4 h-4" />
            <span>Voice & Audio Transient Processing</span>
          </div>
          <p className="text-xs text-slate-300 font-sans leading-relaxed">
            Microphone audio streams and transcripts are processed transiently in browser session memory. Raw audio files are never permanently saved to servers or database.
          </p>
          <div className="text-[11px] font-mono text-emerald-400 flex items-center gap-1 font-bold">
            <CheckCircle2 className="w-3.5 h-3.5" /> Not Permanently Stored
          </div>
        </div>

        {/* Item 3: Uploaded Documents */}
        <div className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-3">
          <div className="flex items-center gap-2 text-amber-400 font-mono text-sm font-bold">
            <FileText className="w-4 h-4" />
            <span>Uploaded Original File Cleanup</span>
          </div>
          <p className="text-xs text-slate-300 font-sans leading-relaxed">
            Uploaded screenshots, PDFs, DOCX, and PPTX files are processed in temporary scratch storage to extract candidate text claims, and immediately deleted afterwards.
          </p>
          <div className="text-[11px] font-mono text-emerald-400 flex items-center gap-1 font-bold">
            <CheckCircle2 className="w-3.5 h-3.5" /> Not Permanently Stored
          </div>
        </div>

        {/* Item 4: Secrets & API Keys */}
        <div className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-3">
          <div className="flex items-center gap-2 text-rose-400 font-mono text-sm font-bold">
            <Key className="w-4 h-4" />
            <span>Zero Password or API Key Exposure</span>
          </div>
          <p className="text-xs text-slate-300 font-sans leading-relaxed">
            User passwords are hashed using adaptive PBKDF2 SHA-256 salted cryptography. Plaintext passwords, JWT secrets, and third-party API keys are never exposed or logged.
          </p>
          <div className="text-[11px] font-mono text-emerald-400 flex items-center gap-1 font-bold">
            <CheckCircle2 className="w-3.5 h-3.5" /> Password Hashed & Shielded
          </div>
        </div>

      </div>

    </div>
  );
};
