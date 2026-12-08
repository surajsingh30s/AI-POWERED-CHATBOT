import { RefreshCw, ArrowRight, CheckCircle2, Database, Layers, Cpu } from 'lucide-react';
import type { ModelInfoResponse } from '../types/chat';
import { formatIntentLabel, formatPercent } from '../utils/chatHelpers';

interface InfoViewsProps {
  section: 'about' | 'tech' | 'model';
  modelInfo: ModelInfoResponse | null;
  loadingModelInfo: boolean;
  retraining: boolean;
  onRetrain: () => void;
  onBackToChat: () => void;
}

const PIPELINE_STEPS = [
  {
    step: '01',
    title: 'User Input',
    desc: 'Captures natural language query and trims/validates length before backend dispatch.',
  },
  {
    step: '02',
    title: 'Text Preprocessing',
    desc: 'Lowercasing, punctuation cleaning, NLTK tokenization, stopword filtering, and WordNet lemmatization.',
  },
  {
    step: '03',
    title: 'TF-IDF Vectorization',
    desc: 'Converts lemmatized unigrams and bigrams into weighted sparse numerical feature vectors.',
  },
  {
    step: '04',
    title: 'Logistic Regression',
    desc: 'Multinomial classifier estimates calibrated probabilities across all 15 trained intent classes.',
  },
  {
    step: '05',
    title: 'Intent & Threshold Gate',
    desc: 'Compares top predicted probability against the configurable confidence threshold; triggers fallback if low.',
  },
  {
    step: '06',
    title: 'Response Selection',
    desc: 'Retrieves a curated domain response from intents.json (or invokes Gemini when hybrid mode is active).',
  },
];

export function InfoViews({
  section,
  modelInfo,
  loadingModelInfo,
  retraining,
  onRetrain,
  onBackToChat,
}: InfoViewsProps) {
  if (section === 'about') {
    return (
      <div className="flex-1 overflow-y-auto p-5 sm:p-8">
        <div className="max-w-4xl mx-auto space-y-8">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800/80 pb-6">
            <div>
              <p className="text-xs font-medium text-blue-400">Academic Semester Project</p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-white mt-1 text-balance">
                AI-Based Intelligent Chatbot Using NLP & Machine Learning
              </h2>
            </div>
            <button
              type="button"
              onClick={onBackToChat}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-sm font-medium transition-colors whitespace-nowrap shrink-0"
            >
              <span>Return to Chat</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <section className="space-y-3">
            <h3 className="font-display text-lg font-semibold text-white">
              Project Objective
            </h3>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-3xl">
              This project demonstrates an end-to-end conversational AI system tailored for B.Tech CSE (AIML) academic demonstration. Rather than relying on static keyword matching or requiring a paid external API, user queries are classified locally using a trained Scikit-learn Logistic Regression pipeline over TF-IDF text features, with confidence thresholding to safely detect out-of-domain questions.
            </p>
          </section>

          <section className="space-y-4">
            <h3 className="font-display text-lg font-semibold text-white">
              NLP & Machine Learning Workflow
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {PIPELINE_STEPS.map((item) => (
                <div
                  key={item.step}
                  className="p-4 rounded-xl bg-[#0D1629] border border-slate-800/90 space-y-2"
                >
                  <span className="font-mono text-xs font-semibold text-blue-400">
                    Stage {item.step}
                  </span>
                  <h4 className="font-display text-sm font-semibold text-white">
                    {item.title}
                  </h4>
                  <p className="text-xs text-slate-400 leading-relaxed">{item.desc}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="space-y-3">
            <h3 className="font-display text-lg font-semibold text-white">
              Supported Intent Domains (15 Classes)
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="p-4 rounded-xl bg-[#0D1629] border border-slate-800/90">
                <h4 className="text-sm font-semibold text-white mb-2">Conversational</h4>
                <ul className="text-xs text-slate-300 space-y-1.5">
                  <li>Greetings & Welcome</li>
                  <li>Chatbot Introduction</li>
                  <li>Thank You Responses</li>
                  <li>Goodbye & Session Wrap-up</li>
                </ul>
              </div>
              <div className="p-4 rounded-xl bg-[#0D1629] border border-slate-800/90">
                <h4 className="text-sm font-semibold text-white mb-2">AI & Technical</h4>
                <ul className="text-xs text-slate-300 space-y-1.5">
                  <li>Artificial Intelligence</li>
                  <li>Machine Learning</li>
                  <li>Deep Learning & Neural Nets</li>
                  <li>Natural Language Processing</li>
                  <li>Python Programming</li>
                </ul>
              </div>
              <div className="p-4 rounded-xl bg-[#0D1629] border border-slate-800/90">
                <h4 className="text-sm font-semibold text-white mb-2">Academic & College</h4>
                <ul className="text-xs text-slate-300 space-y-1.5">
                  <li>College Admission Process</li>
                  <li>Courses & Curriculum</li>
                  <li>Examinations & Grading</li>
                  <li>Fee Structure & Scholarships</li>
                  <li>Campus Placements & Contact</li>
                </ul>
              </div>
            </div>
          </section>
        </div>
      </div>
    );
  }

  if (section === 'tech') {
    const stacks = [
      {
        icon: Layers,
        title: 'Frontend Interface',
        items: [
          ['React 19 & TypeScript', 'Modular component architecture with strict typing'],
          ['Tailwind CSS v4', 'Dark-navy responsive layout and accessible contrast'],
          ['Lucide Icons & Motion', 'Clean UI affordances and subtle message animations'],
        ],
      },
      {
        icon: Cpu,
        title: 'Machine Learning & NLP',
        items: [
          ['Scikit-learn', 'TF-IDF Vectorizer (1,2-grams) + Logistic Regression'],
          ['NLTK', 'Word tokenization, selective stopword filtering, WordNet lemmatizer'],
          ['Pandas & NumPy', 'Structured dataset ingestion and probability ranking'],
          ['Joblib', 'Persistent binary serialization of trained .pkl artifacts'],
        ],
      },
      {
        icon: Database,
        title: 'Backend & Optional AI',
        items: [
          ['Python FastAPI', 'REST API serving real-time NLP inference & session logs'],
          ['Express Bridge', 'Unified full-stack server on port 3000'],
          ['Gemini API (Optional)', 'Server-side @google/genai conversational mode'],
        ],
      },
    ];

    return (
      <div className="flex-1 overflow-y-auto p-5 sm:p-8">
        <div className="max-w-4xl mx-auto space-y-8">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800/80 pb-6">
            <div>
              <p className="text-xs font-medium text-blue-400">Architecture Stack</p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-white mt-1">
                Technology Used
              </h2>
            </div>
            <button
              type="button"
              onClick={onBackToChat}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-sm font-medium transition-colors whitespace-nowrap shrink-0"
            >
              <span>Return to Chat</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {stacks.map((group) => {
              const Icon = group.icon;
              return (
                <div
                  key={group.title}
                  className="p-5 rounded-xl bg-[#0D1629] border border-slate-800/90 space-y-4"
                >
                  <div className="flex items-center gap-2.5">
                    <Icon className="w-5 h-5 text-blue-400" />
                    <h3 className="font-display text-base font-semibold text-white">
                      {group.title}
                    </h3>
                  </div>
                  <div className="space-y-3">
                    {group.items.map(([name, detail]) => (
                      <div key={name} className="border-t border-slate-800/70 pt-2.5">
                        <p className="text-sm font-medium text-slate-100">{name}</p>
                        <p className="text-xs text-slate-400 mt-0.5 leading-relaxed">{detail}</p>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  // section === 'model'
  const metrics = modelInfo?.metrics;

  return (
    <div className="flex-1 overflow-y-auto p-5 sm:p-8">
      <div className="max-w-5xl mx-auto space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800/80 pb-6">
          <div>
            <p className="text-xs font-medium text-blue-400">Live Scikit-Learn Telemetry</p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-white mt-1">
              Model Information & Evaluation
            </h2>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onRetrain}
              disabled={retraining}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-slate-700 bg-[#0F1A2E] hover:bg-slate-800 text-slate-200 text-sm font-medium transition-colors disabled:opacity-50 whitespace-nowrap shrink-0"
            >
              <RefreshCw className={`w-4 h-4 ${retraining ? 'animate-spin' : ''}`} />
              <span>{retraining ? 'Retraining...' : 'Retrain Model'}</span>
            </button>
            <button
              type="button"
              onClick={onBackToChat}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-sm font-medium transition-colors whitespace-nowrap shrink-0"
            >
              <span>Return to Chat</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {loadingModelInfo || !metrics ? (
          <div className="p-8 rounded-xl bg-[#0D1629] border border-slate-800 text-center text-sm text-slate-400">
            Loading genuine evaluation metrics from the Python ML backend...
          </div>
        ) : (
          <>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="p-4 rounded-xl bg-[#0D1629] border border-slate-800/90">
                <p className="text-xs text-slate-400">Holdout Test Accuracy</p>
                <p className="font-mono tabular-nums text-2xl font-bold text-white mt-1">
                  {formatPercent(metrics.evaluation.accuracy)}
                </p>
                <p className="text-[11px] text-slate-500 mt-1 font-mono tabular-nums">
                  {metrics.dataset.test_samples} test samples
                </p>
              </div>
              <div className="p-4 rounded-xl bg-[#0D1629] border border-slate-800/90">
                <p className="text-xs text-slate-400">Weighted Precision</p>
                <p className="font-mono tabular-nums text-2xl font-bold text-white mt-1">
                  {formatPercent(metrics.evaluation.weighted_precision)}
                </p>
                <p className="text-[11px] text-slate-500 mt-1">Macro: {formatPercent(metrics.evaluation.macro_precision)}</p>
              </div>
              <div className="p-4 rounded-xl bg-[#0D1629] border border-slate-800/90">
                <p className="text-xs text-slate-400">Weighted F1-Score</p>
                <p className="font-mono tabular-nums text-2xl font-bold text-white mt-1">
                  {formatPercent(metrics.evaluation.weighted_f1)}
                </p>
                <p className="text-[11px] text-slate-500 mt-1">Recall: {formatPercent(metrics.evaluation.weighted_recall)}</p>
              </div>
              <div className="p-4 rounded-xl bg-[#0D1629] border border-slate-800/90">
                <p className="text-xs text-slate-400">5-Fold CV Accuracy</p>
                <p className="font-mono tabular-nums text-2xl font-bold text-white mt-1">
                  {formatPercent(metrics.evaluation.cv_5fold_mean_accuracy)}
                </p>
                <p className="text-[11px] text-slate-500 mt-1 font-mono tabular-nums">
                  ± {formatPercent(metrics.evaluation.cv_5fold_std)} std dev
                </p>
              </div>
            </div>

            <div className="p-5 rounded-xl bg-[#0D1629] border border-slate-800/90 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-300">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>
                  <strong className="text-white">{metrics.model_type}</strong> · {metrics.vectorizer_type}
                </span>
              </div>
              <div className="font-mono tabular-nums text-slate-400">
                {metrics.dataset.total_samples} patterns · {metrics.dataset.num_intents} intents ·{' '}
                {metrics.dataset.vocabulary_size} TF-IDF features
              </div>
            </div>

            <div className="rounded-xl bg-[#0D1629] border border-slate-800/90 overflow-hidden">
              <div className="px-5 py-3.5 border-b border-slate-800/80 flex items-center justify-between">
                <h3 className="font-display text-sm font-semibold text-white">
                  Per-Intent Classification Report (80/20 Stratified Holdout)
                </h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-slate-800/80 text-slate-400">
                      <th className="py-3 px-4 font-medium">Intent Class</th>
                      <th className="py-3 px-4 font-medium text-right">Patterns</th>
                      <th className="py-3 px-4 font-medium text-right">Test Support</th>
                      <th className="py-3 px-4 font-medium text-right">Precision</th>
                      <th className="py-3 px-4 font-medium text-right">Recall</th>
                      <th className="py-3 px-4 font-medium text-right">F1-Score</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60">
                    {metrics.per_intent.map((row) => (
                      <tr key={row.intent} className="hover:bg-slate-800/30 transition-colors">
                        <td className="py-2.5 px-4 font-medium text-slate-200">
                          {formatIntentLabel(row.intent)}
                          <span className="ml-2 font-mono text-[11px] text-slate-500">
                            {row.intent}
                          </span>
                        </td>
                        <td className="py-2.5 px-4 text-right font-mono tabular-nums text-slate-300">
                          {row.total_patterns}
                        </td>
                        <td className="py-2.5 px-4 text-right font-mono tabular-nums text-slate-300">
                          {row.test_support}
                        </td>
                        <td className="py-2.5 px-4 text-right font-mono tabular-nums text-slate-200">
                          {formatPercent(row.precision)}
                        </td>
                        <td className="py-2.5 px-4 text-right font-mono tabular-nums text-slate-200">
                          {formatPercent(row.recall)}
                        </td>
                        <td className="py-2.5 px-4 text-right font-mono tabular-nums font-semibold text-blue-300">
                          {formatPercent(row.f1_score)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
