export type SidebarSection = 'chat' | 'about' | 'tech' | 'model';
export type EngineMode = 'ml' | 'gemini';

export interface TopCandidate {
  intent: string;
  confidence: number;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'bot';
  text: string;
  timestamp: string;
  intent?: string;
  confidence?: number;
  is_fallback?: boolean;
  tokens?: string[];
  top_candidates?: TopCandidate[];
  engine?: EngineMode;
  error?: boolean;
}

export interface ChatSession {
  id: string;
  title: string;
  createdAt: string;
  updatedAt: string;
  messages: ChatMessage[];
}

export interface HealthStatus {
  status: 'online' | 'offline' | 'connecting';
  engine: string;
  model_loaded: boolean;
  num_intents?: number;
  default_threshold?: number;
  gemini_configured?: boolean;
}

export interface PerIntentMetric {
  intent: string;
  total_patterns: number;
  test_support: number;
  precision: number;
  recall: number;
  f1_score: number;
}

export interface ModelMetrics {
  model_type: string;
  vectorizer_type: string;
  trained_at: string;
  dataset: {
    total_samples: number;
    train_samples: number;
    test_samples: number;
    num_intents: number;
    vocabulary_size: number;
    test_split_ratio: number;
  };
  evaluation: {
    accuracy: number;
    weighted_precision: number;
    weighted_recall: number;
    weighted_f1: number;
    macro_precision: number;
    macro_recall: number;
    macro_f1: number;
    cv_5fold_mean_accuracy: number;
    cv_5fold_std: number;
  };
  per_intent: PerIntentMetric[];
}

export interface IntentSummary {
  tag: string;
  category: string;
  pattern_count: number;
  sample_patterns: string[];
}

export interface ModelInfoResponse {
  metrics: ModelMetrics;
  default_threshold: number;
  intents: IntentSummary[];
}
