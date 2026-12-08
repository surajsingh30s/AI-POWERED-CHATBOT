# Project Report: AI-Based Intelligent Chatbot Using Natural Language Processing and Machine Learning

**Course:** B.Tech Computer Science & Engineering (Artificial Intelligence & Machine Learning)  
**Project Type:** Academic Semester Project  

---

## 1. Abstract

Human-computer interaction has increasingly shifted toward conversational interfaces capable of understanding natural language rather than rigid menu navigation. This project presents an **AI-Based Intelligent Chatbot Using Natural Language Processing (NLP) and Machine Learning (ML)** designed to classify user queries across conversational, technical AI/ML, and university academic domains. The system applies a reproducible NLP preprocessing pipeline—comprising normalization, NLTK word tokenization, selective stopword filtering, and WordNet lemmatization—followed by Term Frequency–Inverse Document Frequency (TF-IDF) feature extraction with unigrams and bigrams. A multinomial **Logistic Regression** classifier trained on a curated 15-intent dataset (`305` utterances across `1,025` n-gram features) predicts user intent probabilities in real time and applies a configurable confidence threshold (`0.40` default) to trigger safe fallback responses for out-of-domain queries. Evaluated on a stratified 80/20 holdout split and 5-fold cross-validation, the model achieves **93.44% test accuracy**, **93.33% weighted F1-score**, and **92.79% cross-validation accuracy**. The trained artifacts are serialized using `joblib`, served through a Python FastAPI backend, and integrated into a responsive dark-navy React dashboard with session history, live pipeline inspection, and an optional server-proxied Gemini API hybrid mode.

---

## 2. Introduction

Conversational agents (chatbots) automate information retrieval by allowing users to ask questions in everyday English. In academic institutions and technical learning environments, students frequently ask repetitive questions about core Artificial Intelligence concepts as well as admission procedures, courses, fee structures, examinations, and campus placements. Building a specialized ML-driven chatbot bridges this gap by delivering instant, accurate, domain-grounded responses without relying solely on brittle keyword rules or costly cloud-only LLM subscriptions.

---

## 3. Problem Statement

Traditional rule-based FAQ systems require exact keyword or regex matches and break easily when users rephrase questions (e.g., *"How much is the B.Tech tuition fee?"* vs. *"Tell me about college fees"*). Conversely, purely generative large language models require continuous internet connectivity, paid API quotas, and lack transparent intent classification telemetry for academic demonstration. There is a clear need for a lightweight, transparent, locally executable NLP + ML intent-classification chatbot that accurately handles linguistic variation, rejects unrelated queries gracefully, and operates independently of paid APIs.

---

## 4. Objectives

1. Construct a clean, balanced JSON intents dataset covering **15 distinct conversational, technical, and academic intents**.
2. Implement a deterministic **NLTK text preprocessing** pipeline (tokenization, selective stopword removal, lemmatization).
3. Convert preprocessed text into numerical feature vectors using **TF-IDF Vectorization**.
4. Train and evaluate a **Logistic Regression** intent classifier using stratified train/test splitting and 5-fold cross-validation.
5. Implement a **configurable confidence threshold** to detect unknown or low-confidence queries and serve fallback responses.
6. Persist trained artifacts (`chatbot_model.pkl`, `vectorizer.pkl`) with `joblib` and expose them through a modular **FastAPI** backend.
7. Build a responsive, dark-navy **React** web interface featuring real-time chat, session history, live NLP inspection, model telemetry, and an optional Gemini hybrid mode.

---

## 5. Literature Review

Early chatbots such as **ELIZA** (Weizenbaum, 1966) and **ALICE** (AIML pattern matching, 1995) relied on handcrafted decomposition rules and templates, which struggled with unseen phrasing. Modern task-oriented dialogue systems moved toward statistical NLP—combining Bag-of-Words or **TF-IDF** representations (Salton & Buckley, 1988) with discriminative classifiers such as Naive Bayes, Support Vector Machines, and **Logistic Regression** for intent classification. While transformer-based Large Language Models excel at open-ended generation, classical TF-IDF + Logistic Regression remains a gold-standard baseline in applied NLP due to its sub-millisecond inference latency, interpretability, deterministic probability calibration, and minimal hardware footprint.

---

## 6. Existing System

Conventional campus helpdesks and static FAQ pages suffer from several limitations:
- **Static Navigation**: Users must manually browse multi-page PDFs or portals to find fee, exam, or admission information.
- **Keyword Fragility**: Simple `if-else` string matching fails on synonyms, grammatical variations, or differing word order.
- **Zero Transparency**: End users and examiners cannot inspect how text is tokenized or why an intent was selected.
- **External API Dependency**: Many modern demos wrap third-party APIs without implementing any genuine local Machine Learning model.

---

## 7. Proposed System

The proposed **AI Intelligent Chatbot** implements a complete, self-contained Machine Learning workflow:
- **Genuine ML Core**: Uses Pandas, NumPy, NLTK, and Scikit-learn to train and serve a real Logistic Regression model over TF-IDF unigrams/bigrams.
- **Out-of-Domain Safety**: Evaluates `predict_proba()` against a user-adjustable confidence slider (`15%`–`85%`, default `40%`) and checks for zero non-zero TF-IDF features (`nnz == 0`).
- **Interactive Pipeline Inspection**: Each bot message exposes an expandable *Inspect NLP* panel revealing the exact lemmatized NLTK tokens and top-3 predicted intent probabilities.
- **Dual-Mode Flexibility**: Works 100% offline in **ML Classifier** mode, while optionally supporting **Gemini Hybrid** mode when a server-side `GEMINI_API_KEY` is supplied.

---

## 8. System Requirements

### Hardware Requirements
- **Processor**: Dual-core x86_64 or Apple Silicon CPU (1.8 GHz or higher)
- **RAM**: Minimum 4 GB (8 GB recommended)
- **Storage**: 500 MB free disk space for Python virtual environment and Node dependencies

### Software Requirements
- **Operating System**: Linux, Windows 10/11, or macOS
- **Python**: Python 3.10+ (`scikit-learn`, `pandas`, `numpy`, `nltk`, `joblib`, `fastapi`, `uvicorn`)
- **Node.js**: Node 20+ (`react`, `express`, `vite`, `tailwindcss`, `typescript`, `@google/genai`)

---

## 9. System Architecture

The application follows a clean three-tier architecture:
1. **Presentation Layer (React + TypeScript + Tailwind CSS)**: Renders the chat workspace, session sidebar, confidence threshold control, NLP inspector, and live model evaluation dashboard.
2. **Gateway & AI Proxy Layer (Node.js + Express on Port 3000)**: Serves the Vite/React frontend, proxies ML requests to the Python FastAPI engine, and securely handles optional server-side `@google/genai` calls.
3. **NLP & ML Inference Layer (Python FastAPI + Scikit-learn)**: Loads `chatbot_model.pkl` and `vectorizer.pkl` at startup, executes the NLP pipeline, manages session logs, and supports on-demand model retraining.

```text
User Input
   │
   ▼
Text Preprocessing (Lowercase -> Regex Clean -> NLTK Tokenize -> Stopwords -> Lemmatize)
   │
   ▼
TF-IDF Vectorization (1,2-grams, sublinear TF -> 1,025 sparse features)
   │
   ▼
Logistic Regression Classifier (predict_proba across 15 classes)
   │
   ▼
Confidence Threshold Gate (>= 0.40 ?)
   ├── Yes ──▶ Select Intent Response from intents.json
   └── No  ──▶ Return Safe Fallback Response
   │
   ▼
JSON Response + NLP Telemetry Displayed in React UI
```

---

## 10. Data Collection

Training patterns were curated across three practical student-facing categories:
1. **Conversational Intents**: `greeting`, `introduction`, `thanks`, `goodbye`.
2. **Core AI/ML Academic Intents**: `artificial_intelligence`, `machine_learning`, `deep_learning`, `nlp`, `python_programming`.
3. **Institutional & Academic Intents**: `college_admission`, `courses`, `examination`, `fees`, `placements`, `contact`.

Patterns were written to reflect authentic student phrasing—including short greetings (`"Hello"`), acronym questions (`"What is AI?"`, `"What is NLP?"`), and full natural-language queries (`"How are semester exam marks calculated?"`).

---

## 11. Dataset Description

The dataset is stored in `backend/intents.json` and loaded via `pandas.DataFrame`:
- **Total Intents (Classes)**: `15`
- **Total Training Utterances**: `305` (20–22 patterns per intent)
- **Train / Test Split**: `80% / 20%` stratified split (`244` training samples, `61` test samples, `random_state=42`)
- **Fields per Intent**: `tag`, `category`, `patterns` (input utterances), and `responses` (2–3 curated replies per intent).

---

## 12. NLP Techniques

Every user query and training utterance passes through `backend/nlp_utils.py`:
1. **Case Folding & Regex Cleaning**: Converts text to lowercase and removes punctuation (`[^a-zA-Z0-9\s]`).
2. **Tokenization**: Splits text into word tokens using `nltk.tokenize.word_tokenize`.
3. **Selective Stopword Removal**: Removes high-frequency filler words (`the`, `a`, `of`, `in`, `is`) using NLTK's English stopword corpus while intentionally preserving interrogative signal words (`what`, `who`, `how`, `when`, `where`, `you`, `can`) and short domain acronyms (`ai`, `ml`, `dl`, `hi`).
4. **Lemmatization**: Reduces inflected words to their dictionary root using `WordNetLemmatizer` (e.g., `"courses"` -> `"course"`, `"placements"` -> `"placement"`), with a safety fallback so short queries never collapse to an empty token list.

---

## 13. TF-IDF Algorithm

**Term Frequency–Inverse Document Frequency (TF-IDF)** transforms preprocessed text into weighted numerical vectors:

$$\text{TF-IDF}(t, d) = \text{tf}(t, d) \times \log\left(\frac{N}{1 + \text{df}(t)}\right)$$

Our implementation uses `TfidfVectorizer(ngram_range=(1, 2), sublinear_tf=True, min_df=1)`, capturing both single terms (`"machine"`, `"fees"`) and 2-word phrases (`"machine learning"`, `"fee structure"`), producing a **1,025-dimensional** normalized feature space with `1 + log(tf)` sublinear scaling.

---

## 14. Logistic Regression Algorithm

**Multinomial Logistic Regression** models the probability of each intent class $c \in \{1, \dots, 15\}$ given a TF-IDF input vector $\mathbf{x}$ via the softmax function:

$$P(y = c \mid \mathbf{x}) = \frac{\exp(\mathbf{w}_c^\top \mathbf{x} + b_c)}{\sum_{k=1}^{K} \exp(\mathbf{w}_k^\top \mathbf{x} + b_k)}$$

Configured with L2 regularization (`C=8.0`, `max_iter=1000`), Logistic Regression learns distinct linear decision boundaries over sparse TF-IDF n-grams while providing calibrated probability distributions (`predict_proba`) essential for confidence thresholding.

---

## 15. Model Training

The training script (`backend/train.py`):
1. Loads `intents.json` into a Pandas DataFrame and preprocesses all 305 patterns.
2. Performs a stratified 80/20 split (`244` train / `61` test) so all 15 classes remain proportionally represented.
3. Fits the evaluation TF-IDF vectorizer and Logistic Regression model strictly on `X_train`, then evaluates on `X_test`.
4. Computes **5-fold Stratified Cross-Validation** across the full dataset.
5. Fits the production vectorizer and classifier on 100% of `intents.json` and exports `chatbot_model.pkl`, `vectorizer.pkl`, and `model_metrics.json`.

---

## 16. Implementation

- **Backend (`backend/`)**: `nlp_utils.py` enforces identical preprocessing across training and inference; `train.py` trains and serializes models; `chatbot.py` manages inference, OOV fallback checks, and session history; `app.py` exposes FastAPI endpoints (`/api/health`, `/api/chat`, `/api/model-info`, `/api/retrain`, `/api/sessions`).
- **Full-Stack Server (`server.ts`)**: Runs Express on port `3000`, manages the Python FastAPI child process, mounts Vite in development, and exposes `/api/gemini/chat` for optional Gemini conversational responses.
- **Frontend (`src/`)**: Modular React components (`HeaderBar`, `Sidebar`, `ChatWorkspace`, `InfoViews`) styled with Tailwind CSS v4 in an accessible dark-navy palette.

---

## 17. Testing

Comprehensive automated and interactive testing was conducted across:
- **Unit Tests (`backend/test_chatbot.py` & `src/utils/chatHelpers.test.ts`)**:
  - Verified all 15 canonical domain queries (`"Hello"`, `"What is AI?"`, `"What is Machine Learning?"`, `"What is NLP?"`, `"Thank you."`, college queries, etc.).
  - Verified unknown/out-of-domain queries (e.g., `"What is the recipe for chocolate lava cake with strawberries?"`) trigger fallback below threshold.
  - Verified empty/whitespace input validation, long message truncation (`2000` chars), and repeated query consistency.
- **Browser UI Verification**: Tested desktop (`1440×900`) and mobile (`390×844`) layouts, suggested question chips, typing animation, NLP inspector expansion, session switching, and Clear Conversation behavior.

---

## 18. Results

Genuine metrics computed by `backend/train.py` on the 80/20 stratified holdout test set (`61` samples) and 5-fold cross-validation:

| Evaluation Metric | Measured Result |
| :--- | :---: |
| **Holdout Test Accuracy** | **93.44%** |
| **Weighted Precision** | **94.86%** |
| **Weighted Recall** | **93.44%** |
| **Weighted F1-Score** | **93.33%** |
| **Macro F1-Score** | **93.64%** |
| **5-Fold CV Mean Accuracy** | **92.79% (± 1.67%)** |
| **Vocabulary Size** | **1,025 n-grams** |

---

## 19. Limitations

- **Closed-Domain Training Set**: The local Logistic Regression model only recognizes the 15 trained intent classes; unseen general-knowledge topics trigger fallback unless Gemini Hybrid mode is enabled.
- **Single-Turn Intent Classification**: Classical TF-IDF classification evaluates each prompt independently without multi-turn coreference resolution (e.g., resolving *"Tell me more about it"*).
- **In-Memory Backend Sessions**: Python backend session logs reset on server restart, while browser chat history persists via `localStorage`.

---

## 20. Future Scope

- Integrate **Sentence-BERT / Dense Embeddings** for semantic similarity matching on paraphrased queries.
- Add **Named Entity Recognition (NER)** using spaCy to extract course codes, dates, or branch names.
- Connect a persistent database (PostgreSQL / Firestore) for institutional analytics and admin intent authoring.
- Add voice input/output via Web Speech API and multi-language academic support.

---

## 21. Conclusion

The **AI-Based Intelligent Chatbot** successfully demonstrates how classical Natural Language Processing and Supervised Machine Learning—specifically NLTK preprocessing, TF-IDF vectorization, and Logistic Regression—can deliver a fast, transparent, and accurate conversational assistant without mandatory paid APIs. Combined with a modern React interface, live NLP inspection, and genuine scikit-learn evaluation telemetry, the project meets both practical usability standards and B.Tech CSE (AIML) academic rigor.

---

## 22. References

1. Bird, S., Klein, E., & Loper, E. (2009). *Natural Language Processing with Python*. O'Reilly Media (NLTK Documentation).
2. Pedregosa, F., et al. (2011). *Scikit-learn: Machine Learning in Python*. Journal of Machine Learning Research (JMLR), 12, 2825–2830.
3. Jurafsky, D., & Martin, J. H. (2024). *Speech and Language Processing* (3rd ed. draft) — Text Classification, Logistic Regression, and TF-IDF.
4. Salton, G., & Buckley, C. (1988). *Term-weighting approaches in automatic text retrieval*. Information Processing & Management, 24(5), 513–523.
5. FastAPI Documentation — https://fastapi.tiangolo.com/
