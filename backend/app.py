"""FastAPI backend server exposing ML chatbot inference, session management, and model metrics."""

from __future__ import annotations

from typing import Optional

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

from backend.chatbot import IntelligentChatbot

app = FastAPI(
    title="AI Intelligent Chatbot API",
    description="B.Tech CSE (AIML) NLP & Machine Learning Backend (TF-IDF + Logistic Regression)",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

bot = IntelligentChatbot()


class ChatRequest(BaseModel):
    message: str = Field(..., min_length=1, max_length=2000)
    session_id: Optional[str] = None
    threshold: Optional[float] = Field(default=None, ge=0.05, le=0.95)


@app.get("/api/health")
def health_check():
    return {
        "status": "online",
        "engine": "scikit-learn Logistic Regression + TF-IDF",
        "model_loaded": bot.model is not None and bot.vectorizer is not None,
        "num_intents": len(bot.intents_map),
        "default_threshold": bot.confidence_threshold,
    }


@app.post("/api/chat")
def chat_endpoint(payload: ChatRequest):
    try:
        return bot.chat(
            message=payload.message,
            session_id=payload.session_id,
            threshold=payload.threshold,
        )
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc


@app.get("/api/model-info")
def model_info():
    return {
        "metrics": bot.metrics,
        "default_threshold": bot.confidence_threshold,
        "intents": [
            {
                "tag": item["tag"],
                "category": item.get("category", "General"),
                "pattern_count": len(item.get("patterns", [])),
                "sample_patterns": item.get("patterns", [])[:3],
            }
            for item in bot.intents_map.values()
        ],
    }


@app.post("/api/retrain")
def retrain_model():
    metrics = bot.retrain()
    return {"status": "retrained", "metrics": metrics}


@app.get("/api/sessions")
def list_sessions():
    return {"sessions": bot.list_sessions()}


@app.get("/api/sessions/{session_id}")
def get_session(session_id: str):
    session = bot.get_session(session_id)
    if session is None:
        raise HTTPException(status_code=404, detail="Session not found.")
    return session


@app.post("/api/sessions/{session_id}/clear")
def clear_session(session_id: str):
    cleared = bot.clear_session(session_id)
    return {"cleared": cleared, "session_id": session_id}


@app.delete("/api/sessions/{session_id}")
def delete_session(session_id: str):
    deleted = bot.delete_session(session_id)
    return {"deleted": deleted, "session_id": session_id}


if __name__ == "__main__":
    import uvicorn

    uvicorn.run("backend.app:app", host="0.0.0.0", port=8000, reload=False)
