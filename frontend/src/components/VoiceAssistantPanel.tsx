import React, { useState } from 'react';
import { ChatMessage, VerificationResult } from '../types/verification';
import { askVoiceAssistant } from '../services/api';
import { VoiceOutput } from './VoiceOutput';
import { VoiceInput } from './VoiceInput';
import { Mic, Send, Sparkles, Bot, User, Loader2, RefreshCw } from 'lucide-react';

interface VoiceAssistantPanelProps {
  verificationResult: VerificationResult;
}

export const VoiceAssistantPanel: React.FC<VoiceAssistantPanelProps> = ({ verificationResult }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'initial-msg',
      sender: 'assistant',
      text: `Hello! I am your AI Voice Assistant for this verification. Ask me any follow-up question about why this claim received a verdict of ${verificationResult.status}.`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    },
  ]);

  const [inputQuestion, setInputQuestion] = useState<string>('');
  const [isAsking, setIsAsking] = useState<boolean>(false);
  const [showVoiceInputModal, setShowVoiceInputModal] = useState<boolean>(false);

  const sampleQuestions = [
    `Why is this ${verificationResult.status.toLowerCase()}?`,
    'What is the correct answer?',
    'What actually happened?',
    'Which source supports this?',
    'How strong is the evidence?',
  ];

  const handleAskQuestion = async (questionText: string) => {
    if (!questionText || questionText.trim().length < 2 || isAsking) return;

    const cleanQ = questionText.trim();
    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text: cleanQ,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputQuestion('');
    setIsAsking(true);

    const { data, error } = await askVoiceAssistant(cleanQ, verificationResult);
    setIsAsking(false);

    if (error || !data) {
      const errorMsg: ChatMessage = {
        id: `assistant-err-${Date.now()}`,
        sender: 'assistant',
        text: 'Sorry, I encountered an error answering your follow-up question. Please verify backend is active.',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => [...prev, errorMsg]);
      return;
    }

    const assistantMsg: ChatMessage = {
      id: `assistant-${Date.now()}`,
      sender: 'assistant',
      text: data.answer,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      sources: data.referenced_sources,
    };

    setMessages((prev) => [...prev, assistantMsg]);
  };

  const handleVoiceClaimSubmit = (voiceTranscriptText: string) => {
    setShowVoiceInputModal(false);
    handleAskQuestion(voiceTranscriptText);
  };

  const handleClearChat = () => {
    setMessages([
      {
        id: 'initial-msg-reset',
        sender: 'assistant',
        text: `Conversation history reset. Ask me follow-up questions about this verdict!`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      },
    ]);
  };

  return (
    <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-slate-800/80 space-y-6">
      
      {/* Header */}
      <div className="flex items-center justify-between pb-4 border-b border-slate-800/80">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-cyan-950/80 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
            <Bot className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold font-mono text-white tracking-wide flex items-center gap-2">
              <span>TWO-WAY VOICE ASSISTANT</span>
              <Sparkles className="w-4 h-4 text-cyan-400" />
            </h3>
            <p className="text-xs text-slate-400 font-mono">
              Ask follow-up questions with voice or text • Audio spoken answers
            </p>
          </div>
        </div>

        <button
          onClick={handleClearChat}
          className="text-xs font-mono text-slate-400 hover:text-cyan-300 flex items-center gap-1 cursor-pointer"
        >
          <RefreshCw className="w-3.5 h-3.5" /> Clear Chat
        </button>
      </div>

      {/* Quick Question Chips */}
      <div className="space-y-2">
        <span className="text-[11px] font-mono text-slate-400">Suggested follow-up questions:</span>
        <div className="flex flex-wrap gap-2">
          {sampleQuestions.map((q, idx) => (
            <button
              key={idx}
              onClick={() => handleAskQuestion(q)}
              disabled={isAsking}
              className="text-xs font-mono text-cyan-300 hover:text-white bg-slate-900 px-3 py-1.5 rounded-xl border border-slate-800 hover:border-cyan-500/40 transition-all cursor-pointer disabled:opacity-50"
            >
              {q}
            </button>
          ))}
        </div>
      </div>

      {/* Messages Feed */}
      <div className="space-y-4 max-h-96 overflow-y-auto pr-2 custom-scrollbar">
        {messages.map((msg) => {
          const isUser = msg.sender === 'user';
          return (
            <div
              key={msg.id}
              className={`flex items-start gap-3 ${isUser ? 'flex-row-reverse' : ''}`}
            >
              <div
                className={`w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0 text-xs font-bold ${
                  isUser
                    ? 'bg-cyan-950 text-cyan-300 border border-cyan-500/40'
                    : 'bg-slate-900 text-slate-300 border border-slate-800'
                }`}
              >
                {isUser ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4 text-cyan-400" />}
              </div>

              <div
                className={`max-w-[85%] sm:max-w-[75%] p-4 rounded-2xl space-y-2 ${
                  isUser
                    ? 'bg-cyan-950/70 border border-cyan-500/40 text-cyan-100 rounded-tr-none'
                    : 'bg-slate-950/80 border border-slate-800 text-slate-200 rounded-tl-none'
                }`}
              >
                <p className="text-xs sm:text-sm font-sans leading-relaxed">{msg.text}</p>

                {/* Referenced Sources Pills */}
                {msg.sources && msg.sources.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1.5 pt-1">
                    <span className="text-[10px] font-mono text-slate-400">Sources:</span>
                    {msg.sources.map((s, idx) => (
                      <span key={idx} className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-900 border border-slate-800 text-cyan-300">
                        {s}
                      </span>
                    ))}
                  </div>
                )}

                {/* Footer Controls: Audio Player for Assistant Messages */}
                <div className="flex items-center justify-between pt-1 border-t border-slate-800/40 text-[10px] font-mono text-slate-500">
                  <span>{msg.timestamp}</span>
                  {!isUser && <VoiceOutput text={msg.text} autoPlay={msg.id !== 'initial-msg'} />}
                </div>
              </div>
            </div>
          );
        })}

        {isAsking && (
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center">
              <Bot className="w-4 h-4 text-cyan-400 animate-pulse" />
            </div>
            <div className="p-3 rounded-2xl bg-slate-950/80 border border-slate-800 text-xs font-mono text-cyan-300 flex items-center gap-2">
              <Loader2 className="w-4 h-4 animate-spin text-cyan-400" />
              <span>Grounded AI Assistant is reasoning...</span>
            </div>
          </div>
        )}
      </div>

      {/* Voice Input Drawer / Modal */}
      {showVoiceInputModal && (
        <div className="p-4 rounded-2xl bg-slate-950 border border-cyan-500/40 space-y-3 animate-fadeIn">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono font-bold text-cyan-400">Voice Question Input</span>
            <button
              onClick={() => setShowVoiceInputModal(false)}
              className="text-xs font-mono text-slate-400 hover:text-white"
            >
              Close
            </button>
          </div>
          <VoiceInput onClaimSubmit={handleVoiceClaimSubmit} />
        </div>
      )}

      {/* Input Area */}
      <div className="flex items-center gap-2 pt-2 border-t border-slate-800/80">
        <button
          onClick={() => setShowVoiceInputModal(!showVoiceInputModal)}
          aria-label="Start voice question"
          className="p-3 rounded-xl bg-slate-900 border border-slate-800 text-cyan-400 hover:bg-slate-800 hover:border-cyan-500/40 transition-all flex items-center justify-center cursor-pointer"
        >
          <Mic className="w-4 h-4" />
        </button>

        <input
          type="text"
          value={inputQuestion}
          onChange={(e) => setInputQuestion(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleAskQuestion(inputQuestion)}
          placeholder="Ask a follow-up question about this verdict..."
          className="flex-1 rounded-xl bg-slate-950/80 border border-slate-800 px-4 py-2.5 text-xs sm:text-sm font-sans text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400 transition-all"
        />

        <button
          onClick={() => handleAskQuestion(inputQuestion)}
          disabled={!inputQuestion.trim() || isAsking}
          aria-label="Send follow-up question"
          className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-mono text-xs font-bold hover:from-cyan-400 hover:to-blue-500 transition-all shadow-[0_0_15px_rgba(6,182,212,0.3)] disabled:opacity-50 flex items-center justify-center gap-1.5 cursor-pointer"
        >
          <Send className="w-4 h-4" />
          <span className="hidden sm:inline">Ask</span>
        </button>
      </div>

    </div>
  );
};
