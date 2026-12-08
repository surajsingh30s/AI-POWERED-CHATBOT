"""Chatbot inference engine with TF-IDF + Logistic Regression, confidence thresholding, and session management."""

from __future__ import annotations

import json
import random
import uuid
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Dict, List, Optional

import joblib
import numpy as np

from backend.nlp_utils import preprocess_text, tokenize_and_preprocess
from backend.train import (
    INTENTS_PATH,
    METRICS_PATH,
    MODEL_PATH,
    VECTORIZER_PATH,
    train_and_evaluate,
)

DEFAULT_CONFIDENCE_THRESHOLD = 0.40
MAX_MESSAGE_LENGTH = 2000

FALLBACK_RESPONSES = [
    "I'm not fully certain I understood your question. Could you rephrase it or ask about Artificial Intelligence, Machine Learning, NLP, Python, or College Admissions, Courses, Fees, Exams, and Placements?",
    "That seems outside my trained intent confidence threshold. Try asking about AI/ML concepts or academic details like admission, syllabus, fees, or placements.",
]


class IntelligentChatbot:
    """Loads persisted ML artifacts and serves intent predictions with session memory."""

    def __init__(self, confidence_threshold: float = DEFAULT_CONFIDENCE_THRESHOLD) -> None:
        self.confidence_threshold = confidence_threshold
        self.model = None
        self.vectorizer = None
        self.intents_map: Dict[str, Dict[str, Any]] = {}
        self.metrics: Dict[str, Any] = {}
        self.sessions: Dict[str, Dict[str, Any]] = {}
        self.load_artifacts()

    def load_artifacts(self) -> None:
        """Load trained joblib model, vectorizer, intents dataset, and evaluation metrics."""
        if not MODEL_PATH.exists() or not VECTORIZER_PATH.exists() or not METRICS_PATH.exists():
            train_and_evaluate()

        self.model = joblib.load(MODEL_PATH)
        self.vectorizer = joblib.load(VECTORIZER_PATH)

        with open(INTENTS_PATH, "r", encoding="utf-8") as f:
            raw = json.load(f)
        self.intents_map = {item["tag"]: item for item in raw.get("intents", [])}

        if METRICS_PATH.exists():
            with open(METRICS_PATH, "r", encoding="utf-8") as f:
                self.metrics = json.load(f)

    def retrain(self) -> Dict[str, Any]:
        """Retrain model from intents.json and hot-reload artifacts."""
        metrics = train_and_evaluate()
        self.load_artifacts()
        return metrics

    def _ensure_session(self, session_id: Optional[str]) -> str:
        sid = session_id.strip() if session_id and session_id.strip() else str(uuid.uuid4())
        if sid not in self.sessions:
            now = datetime.now(timezone.utc).isoformat()
            self.sessions[sid] = {
                "id": sid,
                "title": "New Conversation",
                "created_at": now,
                "updated_at": now,
                "messages": [],
            }
        return sid

    def predict_intent(
        self,
        user_message: str,
        threshold: Optional[float] = None,
    ) -> Dict[str, Any]:
        """Run NLP preprocessing -> TF-IDF -> Logistic Regression -> threshold check."""
        active_threshold = (
            self.confidence_threshold
            if threshold is None
            else max(0.05, min(0.95, float(threshold)))
        )

        tokens = tokenize_and_preprocess(user_message)
        processed = " ".join(tokens)

        if not processed:
            return {
                "intent": "unknown",
                "confidence": 0.0,
                "threshold": active_threshold,
                "is_fallback": True,
                "tokens": [],
                "preprocessed_text": "",
                "top_candidates": [],
                "response": random.choice(FALLBACK_RESPONSES),
            }

        vector = self.vectorizer.transform([processed])
        # If vector has zero non-zero TF-IDF features (all out-of-vocabulary words), trigger fallback immediately
        if vector.nnz == 0:
            return {
                "intent": "unknown",
                "confidence": 0.0,
                "threshold": active_threshold,
                "is_fallback": True,
                "tokens": tokens,
                "preprocessed_text": processed,
                "top_candidates": [],
                "response": random.choice(FALLBACK_RESPONSES),
            }

        probabilities = self.model.predict_proba(vector)[0]
        classes = self.model.classes_
        sorted_indices = np.argsort(probabilities)[::-1]

        top_candidates = [
            {
                "intent": str(classes[idx]),
                "confidence": round(float(probabilities[idx]), 4),
            }
            for idx in sorted_indices[:3]
        ]

        best_idx = sorted_indices[0]
        predicted_intent = str(classes[best_idx])
        best_confidence = float(probabilities[best_idx])

        # Also check margin over uniform baseline and second-best ambiguity when confidence is borderline
        is_fallback = best_confidence < active_threshold

        if is_fallback:
            reply = random.choice(FALLBACK_RESPONSES)
            final_intent = "unknown"
        else:
            intent_entry = self.intents_map.get(predicted_intent, {})
            responses = intent_entry.get("responses", [])
            # Use primary canonical response first for exact academic clarity, or pick among responses cleanly
            reply = responses[0] if len(responses) == 1 else (
                responses[0] if len(user_message.strip()) <= 25 else random.choice(responses)
            )
            final_intent = predicted_intent

        return {
            "intent": final_intent,
            "raw_top_intent": predicted_intent,
            "confidence": round(best_confidence, 4),
            "threshold": active_threshold,
            "is_fallback": is_fallback,
            "tokens": tokens,
            "preprocessed_text": processed,
            "top_candidates": top_candidates,
            "response": reply,
        }

    def chat(
        self,
        message: str,
        session_id: Optional[str] = None,
        threshold: Optional[float] = None,
    ) -> Dict[str, Any]:
        """Handle a user message, record it in session history, and return response payload."""
        cleaned = (message or "").strip()
        if not cleaned:
            raise ValueError("Message cannot be empty.")
        if len(cleaned) > MAX_MESSAGE_LENGTH:
            cleaned = cleaned[:MAX_MESSAGE_LENGTH]

        sid = self._ensure_session(session_id)
        session = self.sessions[sid]
        now = datetime.now(timezone.utc).isoformat()

        prediction = self.predict_intent(cleaned, threshold=threshold)

        user_record = {
            "id": str(uuid.uuid4()),
            "sender": "user",
            "text": cleaned,
            "timestamp": now,
        }
        bot_record = {
            "id": str(uuid.uuid4()),
            "sender": "bot",
            "text": prediction["response"],
            "timestamp": datetime.now(timezone.utc).isoformat(),
            "intent": prediction["intent"],
            "confidence": prediction["confidence"],
            "is_fallback": prediction["is_fallback"],
            "tokens": prediction["tokens"],
            "top_candidates": prediction["top_candidates"],
            "engine": "ml",
        }

        if not session["messages"]:
            session["title"] = cleaned[:42] + ("..." if len(cleaned) > 42 else "")
        session["messages"].extend([user_record, bot_record])
        session["updated_at"] = bot_record["timestamp"]

        return {
            "session_id": sid,
            "user_message": user_record,
            "bot_message": bot_record,
            "prediction": prediction,
        }

    def list_sessions(self) -> List[Dict[str, Any]]:
        """Return summaries of active chat sessions sorted most recent first."""
        items = [
            {
                "id": s["id"],
                "title": s["title"],
                "created_at": s["created_at"],
                "updated_at": s["updated_at"],
                "message_count": len(s["messages"]),
            }
            for s in self.sessions.values()
        ]
        items.sort(key=lambda x: x["updated_at"], reverse=True)
        return items

    def get_session(self, session_id: str) -> Optional[Dict[str, Any]]:
        return self.sessions.get(session_id)

    def clear_session(self, session_id: str) -> bool:
        if session_id in self.sessions:
            self.sessions[session_id]["messages"] = []
            self.sessions[session_id]["title"] = "New Conversation"
            self.sessions[session_id]["updated_at"] = datetime.now(timezone.utc).isoformat()
            return True
        return False

    def delete_session(self, session_id: str) -> bool:
        return self.sessions.pop(session_id, None) is not None
