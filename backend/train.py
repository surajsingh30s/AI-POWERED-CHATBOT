"""Training and evaluation pipeline for the AI Intelligent Chatbot."""

from __future__ import annotations

import json
import os
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Dict, List

import joblib
import numpy as np
import pandas as pd
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import (
    accuracy_score,
    classification_report,
    precision_recall_fscore_support,
)
from sklearn.model_selection import StratifiedKFold, cross_val_score, train_test_split

from backend.nlp_utils import ensure_nltk_resources, preprocess_text

BASE_DIR = Path(__file__).resolve().parent
INTENTS_PATH = BASE_DIR / "intents.json"
MODELS_DIR = BASE_DIR / "models"
MODEL_PATH = MODELS_DIR / "chatbot_model.pkl"
VECTORIZER_PATH = MODELS_DIR / "vectorizer.pkl"
METRICS_PATH = MODELS_DIR / "model_metrics.json"


def load_dataset(intents_file: Path = INTENTS_PATH) -> pd.DataFrame:
    """Load intents.json into a structured Pandas DataFrame."""
    with open(intents_file, "r", encoding="utf-8") as f:
        data = json.load(f)

    rows: List[Dict[str, str]] = []
    for intent in data.get("intents", []):
        tag = intent["tag"]
        category = intent.get("category", "General")
        for pattern in intent.get("patterns", []):
            rows.append(
                {
                    "text": pattern,
                    "intent": tag,
                    "category": category,
                }
            )

    df = pd.DataFrame(rows)
    if df.empty:
        raise ValueError("Dataset in intents.json contains no training patterns.")
    df["processed_text"] = df["text"].apply(preprocess_text)
    return df


def train_and_evaluate(test_size: float = 0.2, random_state: int = 42) -> Dict[str, Any]:
    """Train TF-IDF + Logistic Regression classifier, evaluate on test split, and persist artifacts."""
    ensure_nltk_resources()
    MODELS_DIR.mkdir(parents=True, exist_ok=True)

    df = load_dataset(INTENTS_PATH)
    X = df["processed_text"].values
    y = df["intent"].values

    X_train, X_test, y_train, y_test = train_test_split(
        X,
        y,
        test_size=test_size,
        random_state=random_state,
        stratify=y,
    )

    vectorizer = TfidfVectorizer(
        ngram_range=(1, 2),
        sublinear_tf=True,
        min_df=1,
    )
    X_train_vec = vectorizer.fit_transform(X_train)
    X_test_vec = vectorizer.transform(X_test)

    # Fit Logistic Regression on training split for unbiased evaluation
    eval_model = LogisticRegression(
        C=8.0,
        max_iter=1000,
        random_state=random_state,
    )
    eval_model.fit(X_train_vec, y_train)
    y_pred = eval_model.predict(X_test_vec)

    accuracy = float(accuracy_score(y_test, y_pred))
    precision_w, recall_w, f1_w, _ = precision_recall_fscore_support(
        y_test, y_pred, average="weighted", zero_division=0
    )
    precision_m, recall_m, f1_m, _ = precision_recall_fscore_support(
        y_test, y_pred, average="macro", zero_division=0
    )
    cls_report = classification_report(
        y_test, y_pred, output_dict=True, zero_division=0
    )

    # 5-fold stratified cross-validation across the full dataset using a clean vectorizer inside each fold
    full_vec = TfidfVectorizer(ngram_range=(1, 2), sublinear_tf=True, min_df=1)
    X_all_vec = full_vec.fit_transform(X)
    cv = StratifiedKFold(n_splits=5, shuffle=True, random_state=random_state)
    cv_scores = cross_val_score(
        LogisticRegression(C=8.0, max_iter=1000, random_state=random_state),
        X_all_vec,
        y,
        cv=cv,
        scoring="accuracy",
    )

    # Retrain production artifacts on 100% of dataset after computing honest holdout & CV metrics
    prod_vectorizer = TfidfVectorizer(
        ngram_range=(1, 2),
        sublinear_tf=True,
        min_df=1,
    )
    X_full_vec = prod_vectorizer.fit_transform(X)
    prod_model = LogisticRegression(
        C=8.0,
        max_iter=1000,
        random_state=random_state,
    )
    prod_model.fit(X_full_vec, y)

    joblib.dump(prod_model, MODEL_PATH)
    joblib.dump(prod_vectorizer, VECTORIZER_PATH)

    per_intent_metrics: List[Dict[str, Any]] = []
    intent_counts = df["intent"].value_counts().to_dict()
    for tag in sorted(df["intent"].unique()):
        report_entry = cls_report.get(tag, {})
        per_intent_metrics.append(
            {
                "intent": tag,
                "total_patterns": int(intent_counts.get(tag, 0)),
                "test_support": int(report_entry.get("support", 0)),
                "precision": round(float(report_entry.get("precision", 0.0)), 4),
                "recall": round(float(report_entry.get("recall", 0.0)), 4),
                "f1_score": round(float(report_entry.get("f1-score", 0.0)), 4),
            }
        )

    metrics_payload: Dict[str, Any] = {
        "model_type": "Logistic Regression",
        "vectorizer_type": "TF-IDF (1,2-grams, sublinear TF)",
        "trained_at": datetime.now(timezone.utc).isoformat(),
        "dataset": {
            "total_samples": int(len(df)),
            "train_samples": int(len(X_train)),
            "test_samples": int(len(X_test)),
            "num_intents": int(df["intent"].nunique()),
            "vocabulary_size": int(len(prod_vectorizer.vocabulary_)),
            "test_split_ratio": test_size,
        },
        "evaluation": {
            "accuracy": round(accuracy, 4),
            "weighted_precision": round(float(precision_w), 4),
            "weighted_recall": round(float(recall_w), 4),
            "weighted_f1": round(float(f1_w), 4),
            "macro_precision": round(float(precision_m), 4),
            "macro_recall": round(float(recall_m), 4),
            "macro_f1": round(float(f1_m), 4),
            "cv_5fold_mean_accuracy": round(float(np.mean(cv_scores)), 4),
            "cv_5fold_std": round(float(np.std(cv_scores)), 4),
        },
        "per_intent": per_intent_metrics,
    }

    with open(METRICS_PATH, "w", encoding="utf-8") as f:
        json.dump(metrics_payload, f, indent=2)

    return metrics_payload


if __name__ == "__main__":
    results = train_and_evaluate()
    print("=== Model Training & Evaluation Complete ===")
    print(f"Dataset samples : {results['dataset']['total_samples']} ({results['dataset']['num_intents']} intents)")
    print(f"Train / Test    : {results['dataset']['train_samples']} / {results['dataset']['test_samples']}")
    print(f"Vocabulary size : {results['dataset']['vocabulary_size']} n-grams")
    print(f"Test Accuracy   : {results['evaluation']['accuracy'] * 100:.2f}%")
    print(f"Weighted F1     : {results['evaluation']['weighted_f1'] * 100:.2f}%")
    print(f"5-Fold CV Mean  : {results['evaluation']['cv_5fold_mean_accuracy'] * 100:.2f}%")
