"""Shared NLP preprocessing utilities for training and inference."""

from __future__ import annotations

import os
import re
from typing import List

import nltk
from nltk.corpus import stopwords
from nltk.stem import WordNetLemmatizer
from nltk.tokenize import word_tokenize

# Support pre-populated container corpora as well as default user nltk_data paths
_EXTRA_NLTK_DIR = "/opt/nltk_data"
if os.path.isdir(_EXTRA_NLTK_DIR) and _EXTRA_NLTK_DIR not in nltk.data.path:
    nltk.data.path.insert(0, _EXTRA_NLTK_DIR)

# Preserve interrogative and conversational tokens that carry intent signal
_PRESERVED_WORDS = {
    "what",
    "who",
    "how",
    "when",
    "where",
    "why",
    "which",
    "you",
    "your",
    "yours",
    "yourself",
    "we",
    "i",
    "me",
    "my",
    "can",
    "do",
    "does",
    "are",
    "not",
    "no",
    "yes",
}


def ensure_nltk_resources() -> None:
    """Ensure required NLTK corpora are available locally."""
    resources = [
        ("tokenizers/punkt", "punkt"),
        ("tokenizers/punkt_tab", "punkt_tab"),
        ("corpora/stopwords", "stopwords"),
        ("corpora/wordnet", "wordnet"),
    ]
    for path, pkg in resources:
        try:
            nltk.data.find(path)
        except LookupError:
            nltk.download(pkg, quiet=True)


def _get_stop_words() -> set[str]:
    try:
        base_stops = set(stopwords.words("english"))
    except LookupError:
        ensure_nltk_resources()
        base_stops = set(stopwords.words("english"))
    return base_stops - _PRESERVED_WORDS


_LEMMATIZER = WordNetLemmatizer()


def tokenize_and_preprocess(text: str) -> List[str]:
    """Normalize, tokenize, remove non-signal stopwords, and lemmatize text."""
    if not text or not isinstance(text, str):
        return []

    cleaned = re.sub(r"[^a-zA-Z0-9\s]", " ", text.lower()).strip()
    if not cleaned:
        return []

    try:
        raw_tokens = word_tokenize(cleaned)
    except LookupError:
        ensure_nltk_resources()
        try:
            raw_tokens = word_tokenize(cleaned)
        except LookupError:
            raw_tokens = cleaned.split()

    stop_words = _get_stop_words()
    processed: List[str] = []
    for token in raw_tokens:
        if len(token) < 2 and token not in {"i"}:
            continue
        if token in stop_words:
            continue
        try:
            lemma = _LEMMATIZER.lemmatize(token)
        except LookupError:
            ensure_nltk_resources()
            lemma = _LEMMATIZER.lemmatize(token)
        processed.append(lemma)

    # Fallback: if stopword filtering stripped every token, keep raw lemmatized tokens
    if not processed:
        for token in raw_tokens:
            if token.strip():
                try:
                    processed.append(_LEMMATIZER.lemmatize(token))
                except LookupError:
                    processed.append(token)

    return processed


def preprocess_text(text: str) -> str:
    """Return space-joined normalized tokens ready for TF-IDF vectorization."""
    return " ".join(tokenize_and_preprocess(text))
