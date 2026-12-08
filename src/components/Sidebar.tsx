import {
  BarChart3,
  Cpu,
  Info,
  MessageSquare,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { useState } from 'react';
import type { ChatSession, SidebarSection } from '../types/chat';
import { filterSessionsByQuery, formatTimestamp } from '../utils/chatHelpers';

interface SidebarProps {
  sessions: ChatSession[];
  activeSessionId: string;
  activeSection: SidebarSection;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  onSelectSection: (section: SidebarSection) => void;
  onSelectSession: (sessionId: string) => void;
  onNewChat: () => void;
  onDeleteSession: (sessionId: string) => void;
}

const PROJECT_NAV: Array<{
  id: SidebarSection;
  label: string;
  icon: typeof MessageSquare;
}> = [
  { id: 'chat', label: 'Chat Workspace', icon: MessageSquare },
  { id: 'about', label: 'About Project', icon: Info },
  { id: 'tech', label: 'Technology Used', icon: Cpu },
  { id: 'model', label: 'Model Information', icon: BarChart3 },
];

export function Sidebar({
  sessions,
  activeSessionId,
  activeSection,
  mobileOpen,
  onCloseMobile,
  onSelectSection,
  onSelectSession,
  onNewChat,
  onDeleteSession,
}: SidebarProps) {
  const [historySearch, setHistorySearch] = useState('');
  const filteredSessions = filterSessionsByQuery(sessions, historySearch);

  const sidebarContent = (
    <div className="flex flex-col h-full bg-[#091223] border-r border-slate-800/80 text-slate-200">
      <div className="p-4 border-b border-slate-800/70 flex items-center gap-2">
        <button
          type="button"
          onClick={() => {
            onNewChat();
            onSelectSection('chat');
            onCloseMobile();
          }}
          className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 active:bg-blue-700 text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-blue-400"
        >
          <Plus className="w-4 h-4" />
          <span>New Chat</span>
        </button>

        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close navigation sidebar"
          className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-xl border border-slate-800 text-slate-400 hover:text-white hover:bg-slate-800/60 transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <nav aria-label="Workspace sections" className="px-3 py-3 border-b border-slate-800/70 space-y-1">
        {PROJECT_NAV.map((item) => {
          const Icon = item.icon;
          const active = activeSection === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                onSelectSection(item.id);
                onCloseMobile();
              }}
              aria-current={active ? 'page' : undefined}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                active
                  ? 'bg-blue-600/15 text-blue-300 border border-blue-500/30'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800/50 border border-transparent'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span className="truncate">{item.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="flex-1 flex flex-col min-h-0 px-3 py-3">
        <div className="flex items-center justify-between px-1 mb-2">
          <h2 className="text-xs font-semibold text-slate-400 tracking-wide">
            Chat History
          </h2>
          <span className="text-xs font-mono tabular-nums text-slate-500">
            {sessions.length}
          </span>
        </div>

        <div className="relative mb-2.5">
          <label htmlFor="history-search" className="sr-only">
            Filter chat history
          </label>
          <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            id="history-search"
            type="text"
            value={historySearch}
            onChange={(e) => setHistorySearch(e.target.value)}
            placeholder="Search conversations..."
            className="w-full pl-8 pr-3 py-2 text-xs rounded-lg bg-[#0E1930] border border-slate-800 text-slate-200 placeholder:text-slate-500 focus:outline-none focus:border-blue-500/70"
          />
        </div>

        <div className="flex-1 overflow-y-auto space-y-1 pr-0.5">
          {filteredSessions.length === 0 ? (
            <div className="px-3 py-6 text-center text-xs text-slate-500">
              {sessions.length === 0
                ? 'No conversations yet. Ask a question to begin.'
                : 'No matching conversations found.'}
            </div>
          ) : (
            filteredSessions.map((session) => {
              const isActive = session.id === activeSessionId && activeSection === 'chat';
              return (
                <div
                  key={session.id}
                  className={`group flex items-center gap-1.5 rounded-lg border transition-colors ${
                    isActive
                      ? 'bg-[#132240] border-blue-500/35'
                      : 'bg-transparent border-transparent hover:bg-slate-800/40'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => {
                      onSelectSession(session.id);
                      onSelectSection('chat');
                      onCloseMobile();
                    }}
                    className="flex-1 min-w-0 text-left px-3 py-2 rounded-lg focus-visible:outline-2 focus-visible:outline-blue-500"
                  >
                    <p
                      className={`text-xs font-medium truncate ${
                        isActive ? 'text-white' : 'text-slate-300'
                      }`}
                    >
                      {session.title}
                    </p>
                    <p className="text-[11px] text-slate-500 font-mono tabular-nums mt-0.5">
                      {session.messages.length} msgs · {formatTimestamp(session.updatedAt)}
                    </p>
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteSession(session.id)}
                    aria-label={`Delete '${session.title}'`}
                    className="opacity-70 group-hover:opacity-100 focus:opacity-100 p-2 mr-1 rounded-md text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              );
            })
          )}
        </div>
      </div>

      <div className="px-4 py-3 border-t border-slate-800/70 text-[11px] text-slate-400">
        <p className="font-medium text-slate-300">B.Tech CSE (AIML)</p>
        <p className="text-slate-500 mt-0.5">TF-IDF + Logistic Regression</p>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop persistent sidebar */}
      <aside className="hidden lg:block w-[272px] shrink-0 h-full">
        {sidebarContent}
      </aside>

      {/* Mobile slide-over drawer */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <button
            type="button"
            aria-label="Close navigation overlay"
            onClick={onCloseMobile}
            className="fixed inset-0 bg-slate-950/75 backdrop-blur-xs"
          />
          <aside className="relative w-[280px] max-w-[85vw] h-full z-10 shadow-2xl">
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  );
}
