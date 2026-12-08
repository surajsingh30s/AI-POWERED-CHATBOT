import type { ChatSession } from '../types/chat';

export const MAX_MESSAGE_CHARS = 2000;
const STORAGE_KEY = 'ai_intelligent_chatbot_sessions_v1';

export interface MessageValidationResult {
  valid: boolean;
  cleaned: string;
  error?: string;
}

export function validateMessageInput(raw: string): MessageValidationResult {
  if (typeof raw !== 'string') {
    return { valid: false, cleaned: '', error: 'Please enter a valid text message.' };
  }
  const trimmed = raw.trim();
  if (!trimmed) {
    return { valid: false, cleaned: '', error: 'Please type a question before sending.' };
  }
  if (trimmed.length > MAX_MESSAGE_CHARS) {
    return {
      valid: true,
      cleaned: trimmed.slice(0, MAX_MESSAGE_CHARS),
    };
  }
  return { valid: true, cleaned: trimmed };
}

export function generateId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `sess-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export function createEmptySession(id?: string): ChatSession {
  const now = new Date().toISOString();
  return {
    id: id ?? generateId(),
    title: 'New Conversation',
    createdAt: now,
    updatedAt: now,
    messages: [],
  };
}

export function deriveSessionTitle(firstUserMessage: string): string {
  const clean = firstUserMessage.trim().replace(/\s+/g, ' ');
  if (!clean) return 'New Conversation';
  return clean.length > 40 ? `${clean.slice(0, 40)}...` : clean;
}

const INTENT_LABELS: Record<string, string> = {
  greeting: 'Greetings',
  introduction: 'Bot Introduction',
  artificial_intelligence: 'Artificial Intelligence',
  machine_learning: 'Machine Learning',
  deep_learning: 'Deep Learning',
  nlp: 'Natural Language Processing',
  python_programming: 'Python Programming',
  college_admission: 'College Admission',
  courses: 'Courses & Syllabus',
  examination: 'Examinations',
  fees: 'Fee Structure',
  placements: 'Campus Placements',
  contact: 'Contact Information',
  thanks: 'Thanks',
  goodbye: 'Goodbye',
  unknown: 'Fallback (Low Confidence)',
};

export function formatIntentLabel(intent?: string): string {
  if (!intent) return 'General';
  if (INTENT_LABELS[intent]) return INTENT_LABELS[intent];
  return intent
    .split('_')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}

export function formatPercent(value?: number): string {
  if (typeof value !== 'number' || Number.isNaN(value)) return '0.0%';
  return `${(value * 100).toFixed(1)}%`;
}

export function formatTimestamp(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

export function upsertSessionInList(sessions: ChatSession[], updated: ChatSession): ChatSession[] {
  const without = sessions.filter((s) => s.id !== updated.id);
  return [updated, ...without].sort(
    (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
  );
}

export function filterSessionsByQuery(sessions: ChatSession[], query: string): ChatSession[] {
  const q = query.trim().toLowerCase();
  if (!q) return sessions;
  return sessions.filter(
    (s) =>
      s.title.toLowerCase().includes(q) ||
      s.messages.some((m) => m.text.toLowerCase().includes(q))
  );
}

export function loadSavedSessions(): ChatSession[] {
  if (typeof window === 'undefined' || !window.localStorage) return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item) => item && typeof item.id === 'string' && Array.isArray(item.messages)
    );
  } catch {
    return [];
  }
}

export function persistSessions(sessions: ChatSession[]): void {
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(sessions.slice(0, 25)));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export const SUGGESTED_QUESTIONS: Array<{ label: string; prompt: string }> = [
  { label: 'What is AI?', prompt: 'What is Artificial Intelligence?' },
  { label: 'Machine Learning', prompt: 'What is Machine Learning?' },
  { label: 'Natural Language Processing', prompt: 'What is NLP?' },
  { label: 'College Admission', prompt: 'What is the B.Tech admission process?' },
  { label: 'Fee Structure', prompt: 'Tell me about college fees and scholarships' },
  { label: 'Campus Placements', prompt: 'How are the college placements?' },
];
