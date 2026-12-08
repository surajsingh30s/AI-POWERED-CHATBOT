import { Menu } from 'lucide-react';
import type { HealthStatus } from '../types/chat';

interface HeaderBarProps {
  health: HealthStatus;
  onOpenMobileSidebar: () => void;
}

export function HeaderBar({ health, onOpenMobileSidebar }: HeaderBarProps) {
  const isOnline = health.status === 'online';
  const isConnecting = health.status === 'connecting';

  return (
    <header className="flex items-center justify-between gap-2.5 sm:gap-4 px-3.5 sm:px-5 py-3 sm:py-3.5 bg-[#091121]/95 border-b border-slate-800/80 backdrop-blur-sm shrink-0">
      <div className="flex items-center gap-2.5 sm:gap-3.5 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileSidebar}
          aria-label="Open navigation sidebar"
          className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg border border-slate-800 bg-[#0F1A2E] text-slate-300 hover:text-white hover:border-slate-700 transition-colors focus-visible:outline-2 focus-visible:outline-blue-500 shrink-0"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div
          className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-br from-blue-600 to-blue-800 flex items-center justify-center shrink-0 border border-blue-400/20"
          aria-hidden="true"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            className="w-5 h-5 text-white"
            stroke="currentColor"
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M12 3v3" />
            <path d="M7 8h10a4 4 0 0 1 4 4v3a4 4 0 0 1-4 4h-4l-4 3v-3H7a4 4 0 0 1-4-4v-3a4 4 0 0 1 4-4Z" />
            <circle cx="9.5" cy="13" r="1" fill="currentColor" stroke="none" />
            <circle cx="14.5" cy="13" r="1" fill="currentColor" stroke="none" />
          </svg>
        </div>

        <div className="min-w-0">
          <h1 className="font-display text-sm sm:text-lg font-semibold tracking-tight text-white truncate">
            AI Intelligent Chatbot
          </h1>
          <p className="text-[11px] sm:text-xs text-slate-400 truncate">
            Powered by NLP and Machine Learning
          </p>
        </div>
      </div>

      <div
        className="flex items-center gap-1.5 sm:gap-2 shrink-0 text-xs font-medium whitespace-nowrap"
        aria-live="polite"
      >
        <span
          className={`w-2 h-2 rounded-full ${
            isOnline
              ? 'bg-emerald-500'
              : isConnecting
                ? 'bg-amber-400'
                : 'bg-rose-500'
          }`}
          aria-hidden="true"
        />
        <span className={isOnline ? 'text-emerald-400' : isConnecting ? 'text-amber-300' : 'text-rose-400'}>
          <span className="hidden sm:inline">
            {isOnline ? 'ML Engine Online' : isConnecting ? 'Connecting...' : 'Backend Offline'}
          </span>
          <span className="sm:hidden">
            {isOnline ? 'Online' : isConnecting ? '...' : 'Offline'}
          </span>
        </span>
      </div>
    </header>
  );
}
