# AI-Based Intelligent Chatbot Using Natural Language Processing and Machine Learning

A complete **B.Tech CSE (AIML)** semester project implementing an end-to-end conversational AI system powered by **NLTK** text preprocessing, **TF-IDF Vectorization**, and **Scikit-learn Logistic Regression** intent classification, paired with a modern React dashboard and an optional Gemini API hybrid mode.

---

## Key Features

- **Genuine Machine Learning Pipeline**: Trained on a structured 15-intent dataset (`305` training patterns) using NLTK tokenization, selective stopword filtering, WordNet lemmatization, 1–2 gram TF-IDF vectorization (`1,025` features), and multinomial Logistic Regression.
- **No Paid API Required**: The core NLP + ML chatbot runs 100% locally via Python FastAPI and persisted `.pkl` models (`joblib`).
- **Configurable Confidence Threshold**: Adjustable confidence gate (default `40%`) detects out-of-domain or ambiguous queries and responds safely with a fallback message.
- **Live NLP Pipeline Inspector**: Inspect preprocessed NLTK tokens and top-3 predicted intent probabilities directly beneath bot replies.
- **Real Evaluation Dashboard**: View actual holdout test accuracy (`93.44%`), weighted precision (`94.86%`), recall (`93.44%`), F1-score (`93.33%`), 5-fold cross-validation (`92.79%`), and per-intent metrics, plus retrain the model directly from the UI.
- **Optional Gemini Hybrid Mode**: Supports `@google/genai` (`gemini-4-hydrogen`) via server-side Express proxy when `GEMINI_API_KEY` is configured.

---

## Project Structure

```text
ai-chatbot/
├── backend/
│   ├── __init__.py
│   ├── app.py                # FastAPI REST API server
│   ├── chatbot.py            # Inference engine, threshold gate, session memory
│   ├── nlp_utils.py          # Shared NLTK preprocessing & lemmatization
│   ├── train.py              # Scikit-learn training, 80/20 split, CV & metrics export
│   ├── intents.json          # 15-intent conversational & academic dataset
│   ├── test_chatbot.py       # Python unittest suite
│   ├── requirements.txt      # Python dependencies
│   └── models/
│       ├── chatbot_model.pkl # Serialized Logistic Regression classifier
│       ├── vectorizer.pkl    # Serialized TF-IDF vectorizer
│       └── model_metrics.json# Genuine scikit-learn evaluation report
├── src/
│   ├── components/           # Modular React UI components
│   ├── types/                # TypeScript interfaces
│   ├── utils/                # Pure helpers & node:test unit tests
│   ├── App.tsx               # Main application state & API integration
│   ├── index.css             # Tailwind CSS v4 styles & dark-navy tokens
│   └── main.tsx              # React DOM entry
├── server.ts                 # Full-stack Express server (port 3000) bridging Python & Vite
├── index.html
├── package.json
├── PROJECT_REPORT.md         # 22-section academic project report
├── VIVA_QUESTIONS.md         # 32 B.Tech viva Q&A
└── README.md
```

---

## Local Installation & Running Instructions

### Prerequisites
- **Python 3.10+** (`python3`, `pip`)
- **Node.js 20+** (`npm`)

### 1. Install Python Dependencies & Train the ML Model
```bash
python -m venv .venv
# On Linux / macOS:
source .venv/bin/activate
# On Windows (PowerShell):
# .venv\Scripts\Activate.ps1

pip install -r backend/requirements.txt
python -m backend.train
```

### 2. Install Frontend / Node Dependencies
```bash
npm install
```

### 3. Run the Full-Stack Application
```bash
npm run dev
```
This starts the unified Express server on **http://localhost:3000**, automatically launches the Python FastAPI ML server, and serves the React frontend.

*(Optional)* To run the Python backend standalone on port `8000` for API testing:
```bash
uvicorn backend.app:app --host 0.0.0.0 --port 8000
```

### 4. Run Automated Tests
```bash
# Python ML & API engine tests
python -m unittest backend/test_chatbot.py -v

# Frontend logic unit tests
npx tsx --test src/utils/chatHelpers.test.ts
```

### 5. Optional Gemini API Setup
To enable the **Gemini Hybrid** toggle, set `GEMINI_API_KEY` in a `.env` file (see `.env.example`). The core **ML Classifier** mode works completely offline without any API key.
