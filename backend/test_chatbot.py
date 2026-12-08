"""Automated unit tests for NLP preprocessing, ML model training, and intent prediction."""

import unittest
from backend.chatbot import IntelligentChatbot
from backend.train import MODEL_PATH, VECTORIZER_PATH, METRICS_PATH


class TestIntelligentChatbot(unittest.TestCase):
    @classmethod
    def setUpClass(cls) -> None:
        cls.bot = IntelligentChatbot()

    def test_artifacts_exist(self) -> None:
        self.assertTrue(MODEL_PATH.exists())
        self.assertTrue(VECTORIZER_PATH.exists())
        self.assertTrue(METRICS_PATH.exists())

    def test_canonical_queries(self) -> None:
        cases = [
            ("Hello", "greeting"),
            ("Who are you?", "introduction"),
            ("What is AI?", "artificial_intelligence"),
            ("What is Machine Learning?", "machine_learning"),
            ("Explain Deep Learning", "deep_learning"),
            ("What is NLP?", "nlp"),
            ("Tell me about Python programming", "python_programming"),
            ("How do I get college admission?", "college_admission"),
            ("What courses are offered?", "courses"),
            ("Tell me about semester examination", "examination"),
            ("What is the college fee structure?", "fees"),
            ("How are campus placements?", "placements"),
            ("How can I contact the college?", "contact"),
            ("Thank you.", "thanks"),
            ("Goodbye", "goodbye"),
        ]
        for query, expected_intent in cases:
            with self.subTest(query=query):
                res = self.bot.predict_intent(query)
                self.assertEqual(
                    res["intent"],
                    expected_intent,
                    f"Query '{query}' predicted '{res['intent']}' (conf={res['confidence']}), expected '{expected_intent}'",
                )
                self.assertFalse(res["is_fallback"])

    def test_unknown_query_triggers_fallback(self) -> None:
        res = self.bot.predict_intent("What is the recipe for chocolate lava cake with strawberries?")
        self.assertEqual(res["intent"], "unknown")
        self.assertTrue(res["is_fallback"])

    def test_empty_input_raises_value_error(self) -> None:
        with self.assertRaises(ValueError):
            self.bot.chat("   ")

    def test_long_message_handled_safely(self) -> None:
        long_msg = "What is Machine Learning? " * 120
        res = self.bot.chat(long_msg)
        self.assertEqual(res["bot_message"]["intent"], "machine_learning")
        self.assertLessEqual(len(res["user_message"]["text"]), 2000)

    def test_repeated_questions_consistent(self) -> None:
        sid = "test-repeat-session"
        r1 = self.bot.chat("What is NLP?", session_id=sid)
        r2 = self.bot.chat("What is NLP?", session_id=sid)
        self.assertEqual(r1["bot_message"]["intent"], "nlp")
        self.assertEqual(r2["bot_message"]["intent"], "nlp")
        session = self.bot.get_session(sid)
        self.assertIsNotNone(session)
        self.assertEqual(len(session["messages"]), 4)


if __name__ == "__main__":
    unittest.main()
