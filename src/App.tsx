import { useCallback, useEffect, useState } from 'react';
import { ChatWorkspace } from './components/ChatWorkspace';
import { HeaderBar } from './components/HeaderBar';
import { InfoViews } from './components/InfoViews';
import { Sidebar } from './components/Sidebar';
import type {
  ChatMessage,
  ChatSession,
  EngineMode,
  HealthStatus,
  ModelInfoResponse,
  SidebarSection,
} from './types/chat';
import {
  createEmptySession,
  deriveSessionTitle,
  generateId,
  loadSavedSessions,
  persistSessions,
  upsertSessionInList,
  validateMessageInput,
} from './utils/chatHelpers';

export default function App() {
  const [sessions, setSessions] = useState<ChatSession[]>(() => {
    const saved = loadSavedSessions();
    return saved.length > 0 ? saved : [createEmptySession()];
  });
  const [activeSessionId, setActiveSessionId] = useState<string>(() => {
    const saved = loadSavedSessions();
    return saved.length > 0 ? saved[0].id : '';
  });

  const [activeSection, setActiveSection] = useState<SidebarSection>('chat');
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [engineMode, setEngineMode] = useState<EngineMode>('ml');
  const [confidenceThreshold, setConfidenceThreshold] = useState<number>(0.4);
  const [isTyping, setIsTyping] = useState(false);
  const [inputError, setInputError] = useState<string | null>(null);

  const [health, setHealth] = useState<HealthStatus>({
    status: 'connecting',
    engine: 'scikit-learn Logistic Regression + TF-IDF',
    model_loaded: false,
    gemini_configured: false,
  });

  const [modelInfo, setModelInfo] = useState<ModelInfoResponse | null>(null);
  const [loadingModelInfo, setLoadingModelInfo] = useState(false);
  const [retraining, setRetraining] = useState(false);

  // Ensure activeSessionId always points to an existing session
  useEffect(() => {
    if (!activeSessionId || !sessions.some((s) => s.id === activeSessionId)) {
      if (sessions.length > 0) {
        setActiveSessionId(sessions[0].id);
      } else {
        const fresh = createEmptySession();
        setSessions([fresh]);
        setActiveSessionId(fresh.id);
      }
    }
  }, [activeSessionId, sessions]);

  // Persist sessions to localStorage on change
  useEffect(() => {
    persistSessions(sessions);
  }, [sessions]);

  const fetchHealth = useCallback(async () => {
    try {
      const res = await fetch('/api/health');
      if (!res.ok) throw new Error('Health check failed');
      const data = (await res.json()) as HealthStatus;
      setHealth({
        status: data.status === 'online' ? 'online' : 'offline',
        engine: data.engine,
        model_loaded: Boolean(data.model_loaded),
        num_intents: data.num_intents,
        default_threshold: data.default_threshold,
        gemini_configured: Boolean(data.gemini_configured),
      });
    } catch {
      setHealth((prev) => ({
        ...prev,
        status: 'offline',
        model_loaded: false,
      }));
    }
  }, []);

  const fetchModelInfo = useCallback(async () => {
    setLoadingModelInfo(true);
    try {
      const res = await fetch('/api/model-info');
      if (res.ok) {
        const data = (await res.json()) as ModelInfoResponse;
        setModelInfo(data);
      }
    } catch {
      // Model info will retry when user opens Model Information tab
    } finally {
      setLoadingModelInfo(false);
    }
  }, []);

  useEffect(() => {
    fetchHealth();
    fetchModelInfo();
    const timer = window.setInterval(fetchHealth, 30000);
    return () => window.clearInterval(timer);
  }, [fetchHealth, fetchModelInfo]);

  const activeSession =
    sessions.find((s) => s.id === activeSessionId) ?? sessions[0] ?? createEmptySession();

  const handleNewChat = () => {
    setInputError(null);
    // Reuse existing empty session if already on a blank chat
    const existingEmpty = sessions.find((s) => s.messages.length === 0);
    if (existingEmpty) {
      setActiveSessionId(existingEmpty.id);
      return;
    }
    const fresh = createEmptySession();
    setSessions((prev) => [fresh, ...prev]);
    setActiveSessionId(fresh.id);
  };

  const handleDeleteSession = async (sessionId: string) => {
    setSessions((prev) => {
      const remaining = prev.filter((s) => s.id !== sessionId);
      if (remaining.length === 0) {
        const fresh = createEmptySession();
        setActiveSessionId(fresh.id);
        return [fresh];
      }
      if (sessionId === activeSessionId) {
        setActiveSessionId(remaining[0].id);
      }
      return remaining;
    });

    try {
      await fetch(`/api/sessions/${encodeURIComponent(sessionId)}`, { method: 'DELETE' });
    } catch {
      // Ignore backend cleanup failure if session only existed locally
    }
  };

  const handleClearConversation = async () => {
    const targetId = activeSession.id;
    setInputError(null);
    setSessions((prev) =>
      prev.map((s) =>
        s.id === targetId
          ? {
              ...s,
              title: 'New Conversation',
              updatedAt: new Date().toISOString(),
              messages: [],
            }
          : s
      )
    );
    try {
      await fetch(`/api/sessions/${encodeURIComponent(targetId)}/clear`, {
        method: 'POST',
      });
    } catch {
      // Ignore backend error if session only existed locally
    }
  };

  const handleRetrain = async () => {
    setRetraining(true);
    try {
      const res = await fetch('/api/retrain', { method: 'POST' });
      if (res.ok) {
        await fetchModelInfo();
        await fetchHealth();
      }
    } finally {
      setRetraining(false);
    }
  };

  const handleSendMessage = async (rawText: string) => {
    const validation = validateMessageInput(rawText);
    if (!validation.valid) {
      setInputError(validation.error ?? 'Please enter a valid message.');
      return;
    }

    setInputError(null);
    const cleaned = validation.cleaned;
    const targetSessionId = activeSession.id;
    const now = new Date().toISOString();

    const userMsg: ChatMessage = {
      id: generateId(),
      sender: 'user',
      text: cleaned,
      timestamp: now,
    };

    const currentHistory = activeSession.messages;

    setSessions((prev) => {
      const target = prev.find((s) => s.id === targetSessionId) ?? activeSession;
      const updated: ChatSession = {
        ...target,
        title: target.messages.length === 0 ? deriveSessionTitle(cleaned) : target.title,
        updatedAt: now,
        messages: [...target.messages, userMsg],
      };
      return upsertSessionInList(prev, updated);
    });

    setIsTyping(true);
    const startedAt = Date.now();

    try {
      let botMsg: ChatMessage;

      if (engineMode === 'gemini') {
        const res = await fetch('/api/gemini/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            message: cleaned,
            session_id: targetSessionId,
            threshold: confidenceThreshold,
            history: currentHistory.slice(-8),
          }),
        });
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error || data.detail || 'Gemini request failed.');
        }

        const ml = data.ml_telemetry ?? {};
        botMsg = {
          id: generateId(),
          sender: 'bot',
          text: data.response,
          timestamp: new Date().toISOString(),
          intent: ml.intent,
          confidence: ml.confidence,
          is_fallback: ml.is_fallback,
          tokens: ml.tokens,
          top_candidates: ml.top_candidates,
          engine: 'gemini',
        };
      } else {
        const res = await fetch('/api/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            message: cleaned,
            session_id: targetSessionId,
            threshold: confidenceThreshold,
          }),
        });
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.detail || 'Failed to get response from ML backend.');
        }

        const pred = data.prediction ?? {};
        const serverBot = data.bot_message ?? {};
        botMsg = {
          id: serverBot.id || generateId(),
          sender: 'bot',
          text: serverBot.text || pred.response,
          timestamp: serverBot.timestamp || new Date().toISOString(),
          intent: pred.intent ?? serverBot.intent,
          confidence: pred.confidence ?? serverBot.confidence,
          is_fallback: pred.is_fallback ?? serverBot.is_fallback,
          tokens: pred.tokens ?? serverBot.tokens,
          top_candidates: pred.top_candidates ?? serverBot.top_candidates,
          engine: 'ml',
        };
      }

      const elapsed = Date.now() - startedAt;
      if (elapsed < 220) {
        await new Promise((r) => setTimeout(r, 220 - elapsed));
      }

      setSessions((prev) => {
        const target = prev.find((s) => s.id === targetSessionId);
        if (!target) return prev;
        const updated: ChatSession = {
          ...target,
          updatedAt: botMsg.timestamp,
          messages: [...target.messages, botMsg],
        };
        return upsertSessionInList(prev, updated);
      });
    } catch (err) {
      const errorText =
        err instanceof Error
          ? err.message
          : 'Unable to reach the chatbot server. Please verify the backend is running.';

      const errorBotMsg: ChatMessage = {
        id: generateId(),
        sender: 'bot',
        text: errorText,
        timestamp: new Date().toISOString(),
        error: true,
      };

      setSessions((prev) => {
        const target = prev.find((s) => s.id === targetSessionId);
        if (!target) return prev;
        const updated: ChatSession = {
          ...target,
          updatedAt: errorBotMsg.timestamp,
          messages: [...target.messages, errorBotMsg],
        };
        return upsertSessionInList(prev, updated);
      });
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <div className="h-screen w-screen overflow-hidden flex flex-col bg-[#070D19] text-slate-100">
      <HeaderBar
        health={health}
        onOpenMobileSidebar={() => setMobileSidebarOpen(true)}
      />

      <div className="flex-1 flex min-h-0">
        <Sidebar
          sessions={sessions}
          activeSessionId={activeSession.id}
          activeSection={activeSection}
          mobileOpen={mobileSidebarOpen}
          onCloseMobile={() => setMobileSidebarOpen(false)}
          onSelectSection={(sec) => {
            setActiveSection(sec);
            if (sec === 'model' && !modelInfo) {
              fetchModelInfo();
            }
          }}
          onSelectSession={(id) => {
            setActiveSessionId(id);
            setInputError(null);
          }}
          onNewChat={handleNewChat}
          onDeleteSession={handleDeleteSession}
        />

        <main className="flex-1 flex flex-col min-w-0 min-h-0">
          {activeSection === 'chat' ? (
            <ChatWorkspace
              messages={activeSession.messages}
              isTyping={isTyping}
              engineMode={engineMode}
              geminiConfigured={Boolean(health.gemini_configured)}
              confidenceThreshold={confidenceThreshold}
              inputError={inputError}
              onChangeEngineMode={setEngineMode}
              onChangeThreshold={setConfidenceThreshold}
              onSendMessage={handleSendMessage}
              onClearConversation={handleClearConversation}
            />
          ) : (
            <InfoViews
              section={activeSection}
              modelInfo={modelInfo}
              loadingModelInfo={loadingModelInfo}
              retraining={retraining}
              onRetrain={handleRetrain}
              onBackToChat={() => setActiveSection('chat')}
            />
          )}
        </main>
      </div>
    </div>
  );
}
