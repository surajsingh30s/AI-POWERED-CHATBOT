import {
  AlertCircle,
  ChevronDown,
  ChevronUp,
  Eraser,
  Send,
  SlidersHorizontal,
} from 'lucide-react';
import { motion } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import type { ChatMessage, EngineMode } from '../types/chat';
import {
  formatIntentLabel,
  formatPercent,
  formatTimestamp,
  MAX_MESSAGE_CHARS,
  SUGGESTED_QUESTIONS,
} from '../utils/chatHelpers';

interface ChatWorkspaceProps {
  messages: ChatMessage[];
  isTyping: boolean;
  engineMode: EngineMode;
  geminiConfigured: boolean;
  confidenceThreshold: number;
  inputError: string | null;
  onChangeEngineMode: (mode: EngineMode) => void;
  onChangeThreshold: (value: number) => void;
  onSendMessage: (text: string) => void;
  onClearConversation: () => void;
}

export function ChatWorkspace({
  messages,
  isTyping,
  engineMode,
  geminiConfigured,
  confidenceThreshold,
  inputError,
  onChangeEngineMode,
  onChangeThreshold,
  onSendMessage,
  onClearConversation,
}: ChatWorkspaceProps) {
  const [draft, setDraft] = useState('');
  const [expandedMsgId, setExpandedMsgId] = useState<string | null>(null);
  const feedEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    feedEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  const handleSubmit = () => {
    onSendMessage(draft);
    if (draft.trim()) {
      setDraft('');
    }
  };

  return (
    <div className="flex-1 flex flex-col min-h-0 bg-gradient-to-b from-[#070D19] via-[#091224] to-[#070D19]">
      {/* Workspace control bar (Engine selector + Confidence threshold) */}
      <div className="px-4 sm:px-6 py-2.5 border-b border-slate-800/70 bg-[#0A1324]/70 flex flex-wrap items-center justify-between gap-3 shrink-0">
        <div
          className="inline-flex items-center p-1 rounded-lg bg-[#0F1B33] border border-slate-800"
          role="group"
          aria-label="Response engine mode"
        >
          <button
            type="button"
            onClick={() => onChangeEngineMode('ml')}
            aria-pressed={engineMode === 'ml'}
            className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
              engineMode === 'ml'
                ? 'bg-blue-600 text-white'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            ML Classifier
          </button>
          <button
            type="button"
            onClick={() => onChangeEngineMode('gemini')}
            aria-pressed={engineMode === 'gemini'}
            className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
              engineMode === 'gemini'
                ? 'bg-blue-600 text-white'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            Gemini Hybrid {!geminiConfigured ? '(Requires Key)' : ''}
          </button>
        </div>

        <div className="flex items-center gap-3 text-xs text-slate-300">
          <SlidersHorizontal className="w-3.5 h-3.5 text-slate-400 shrink-0" />
          <label htmlFor="confidence-threshold" className="whitespace-nowrap">
            Confidence Threshold
          </label>
          <input
            id="confidence-threshold"
            type="range"
            min={0.15}
            max={0.85}
            step={0.05}
            value={confidenceThreshold}
            onChange={(e) => onChangeThreshold(parseFloat(e.target.value))}
            className="w-24 sm:w-28 accent-blue-500 cursor-pointer"
          />
          <span className="font-mono tabular-nums text-blue-300 w-11 text-right">
            {formatPercent(confidenceThreshold)}
          </span>
        </div>
      </div>

      {/* Chat scroll viewport */}
      <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-6" data-testid="chat-scroll-area">
        <div className="max-w-3xl mx-auto">
          {messages.length === 0 ? (
            <div className="py-8 sm:py-14 space-y-8">
              <div className="space-y-3 max-w-2xl">
                <p className="text-xs font-medium text-blue-400">
                  NLP & Logistic Regression Workspace
                </p>
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-white tracking-tight text-balance">
                  Ask anything about AI, Machine Learning, Python, or College Academics.
                </h2>
                <p className="text-sm sm:text-base text-slate-400 leading-relaxed">
                  Every message is tokenized with NLTK, converted into TF-IDF vectors, and classified across 15 trained intents by a Scikit-learn Logistic Regression model running locally on the Python backend.
                </p>
              </div>

              <div className="space-y-3">
                <h3 className="text-xs font-semibold text-slate-400">
                  Suggested Questions
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                  {SUGGESTED_QUESTIONS.map((item) => (
                    <button
                      key={item.prompt}
                      type="button"
                      onClick={() => onSendMessage(item.prompt)}
                      className="text-left p-3.5 rounded-xl bg-[#0D172B] hover:bg-[#13213D] border border-slate-800/90 hover:border-blue-500/45 transition-colors group focus-visible:outline-2 focus-visible:outline-blue-500"
                    >
                      <p className="text-xs font-semibold text-blue-300 group-hover:text-blue-200">
                        {item.label}
                      </p>
                      <p className="text-xs text-slate-400 mt-1 line-clamp-2">
                        {item.prompt}
                      </p>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-5" data-testid="message-list">
              {messages.map((msg) => {
                const isUser = msg.sender === 'user';
                const isExpanded = expandedMsgId === msg.id;

                return (
                  <motion.div
                    key={msg.id}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.16 }}
                    className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
                  >
                    <div
                      className={`max-w-[85%] sm:max-w-[78%] px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap break-words ${
                        isUser
                          ? 'bg-blue-600 text-white rounded-2xl rounded-br-sm'
                          : msg.error
                            ? 'bg-rose-950/50 border border-rose-500/40 text-rose-100 rounded-2xl rounded-bl-sm'
                            : 'bg-[#0F1A2E] border border-slate-800 text-slate-100 rounded-2xl rounded-bl-sm'
                      }`}
                    >
                      {msg.text}
                    </div>

                    <div
                      className={`mt-1.5 flex flex-wrap items-center gap-2 text-[11px] text-slate-500 ${
                        isUser ? 'justify-end' : 'justify-start'
                      }`}
                    >
                      <span className="font-mono tabular-nums">
                        {formatTimestamp(msg.timestamp)}
                      </span>

                      {!isUser && !msg.error && msg.intent && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className={msg.is_fallback ? 'text-amber-300' : 'text-slate-400'}>
                            {formatIntentLabel(msg.intent)}
                          </span>
                          {typeof msg.confidence === 'number' && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="font-mono tabular-nums text-blue-300">
                                {formatPercent(msg.confidence)} confidence
                              </span>
                            </>
                          )}
                          {msg.engine === 'gemini' && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="text-sky-300">Gemini Hybrid</span>
                            </>
                          )}
                        </>
                      )}

                      {!isUser && (msg.tokens?.length || msg.top_candidates?.length) && (
                        <>
                          <span aria-hidden="true">·</span>
                          <button
                            type="button"
                            onClick={() => setExpandedMsgId(isExpanded ? null : msg.id)}
                            aria-expanded={isExpanded}
                            className="inline-flex items-center gap-1 text-blue-400 hover:text-blue-300 transition-colors"
                          >
                            <span>Inspect NLP</span>
                            {isExpanded ? (
                              <ChevronUp className="w-3 h-3" />
                            ) : (
                              <ChevronDown className="w-3 h-3" />
                            )}
                          </button>
                        </>
                      )}
                    </div>

                    {!isUser && isExpanded && (
                      <div className="mt-2 w-full max-w-md p-3.5 rounded-xl bg-[#0A1324] border border-slate-800/90 text-xs space-y-3">
                        {msg.tokens && msg.tokens.length > 0 && (
                          <div>
                            <p className="text-slate-400 mb-1">Preprocessed NLTK Tokens</p>
                            <p className="font-mono text-slate-200 break-words">
                              [{msg.tokens.join(', ')}]
                            </p>
                          </div>
                        )}
                        {msg.top_candidates && msg.top_candidates.length > 0 && (
                          <div className="space-y-1.5">
                            <p className="text-slate-400">Top Intent Probabilities</p>
                            {msg.top_candidates.map((cand) => (
                              <div key={cand.intent} className="space-y-1">
                                <div className="flex justify-between font-mono tabular-nums text-[11px]">
                                  <span className="text-slate-300">{cand.intent}</span>
                                  <span className="text-blue-300">
                                    {formatPercent(cand.confidence)}
                                  </span>
                                </div>
                                <div className="h-1.5 rounded-full bg-slate-800 overflow-hidden">
                                  <div
                                    className="h-full bg-blue-500 rounded-full"
                                    style={{ width: `${Math.min(100, cand.confidence * 100)}%` }}
                                  />
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    )}
                  </motion.div>
                );
              })}

              {isTyping && (
                <div className="flex items-start" aria-live="polite">
                  <div className="px-4 py-3 rounded-2xl rounded-bl-sm bg-[#0F1A2E] border border-slate-800 flex items-center gap-1.5">
                    <span className="sr-only">Chatbot is typing</span>
                    <span className="w-2 h-2 rounded-full bg-blue-400 animate-bounce [animation-delay:0ms]" />
                    <span className="w-2 h-2 rounded-full bg-blue-400 animate-bounce [animation-delay:150ms]" />
                    <span className="w-2 h-2 rounded-full bg-blue-400 animate-bounce [animation-delay:300ms]" />
                  </div>
                </div>
              )}

              <div ref={feedEndRef} />
            </div>
          )}
        </div>
      </div>

      {/* Input Composer + Academic Footer */}
      <div className="border-t border-slate-800/80 bg-[#091121]/95 px-4 sm:px-6 pt-3 pb-2.5 shrink-0">
        <div className="max-w-3xl mx-auto space-y-2">
          {inputError && (
            <div
              role="alert"
              className="flex items-center gap-2 text-xs text-rose-300 bg-rose-950/40 border border-rose-500/30 rounded-lg px-3 py-2"
            >
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{inputError}</span>
            </div>
          )}

          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSubmit();
            }}
            className="flex items-center gap-2"
          >
            <div className="flex-1 relative">
              <label htmlFor="chat-input" className="sr-only">
                Ask a question to the AI Intelligent Chatbot
              </label>
              <input
                id="chat-input"
                type="text"
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                maxLength={MAX_MESSAGE_CHARS}
                placeholder="Ask about AI, ML, NLP, Python, or college..."
                className="w-full h-11 rounded-xl bg-[#0F1A2E] border border-slate-800 focus:border-blue-500 focus:outline-none px-4 text-sm text-white placeholder:text-slate-500"
              />
            </div>

            {messages.length > 0 && (
              <button
                type="button"
                onClick={onClearConversation}
                aria-label="Clear conversation"
                title="Clear conversation"
                className="inline-flex items-center justify-center gap-1.5 h-11 px-3.5 rounded-xl border border-slate-800 bg-[#0F1A2E] hover:bg-slate-800 text-slate-300 hover:text-white text-xs font-medium transition-colors whitespace-nowrap shrink-0"
              >
                <Eraser className="w-4 h-4" />
                <span className="hidden sm:inline">Clear</span>
              </button>
            )}

            <button
              type="submit"
              disabled={isTyping}
              aria-label="Send message"
              className="inline-flex items-center justify-center gap-2 h-11 px-4 rounded-xl bg-blue-600 hover:bg-blue-500 active:bg-blue-700 disabled:opacity-50 text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-blue-400"
            >
              <span>Send</span>
              <Send className="w-4 h-4" />
            </button>
          </form>

          <footer className="text-center text-[11px] text-slate-500 pt-1">
            B.Tech CSE (AIML) Semester Project · Developed for Academic Demonstration
          </footer>
        </div>
      </div>
    </div>
  );
}
