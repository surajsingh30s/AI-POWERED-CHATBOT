# Viva Voce Preparation Guide — AI-Based Intelligent Chatbot (NLP & ML)

Over **30 B.Tech CSE (AIML) viva questions and clear, exam-ready answers** covering Artificial Intelligence, Machine Learning, NLP, TF-IDF, Logistic Regression, and Model Evaluation.

---

### 1. What is Artificial Intelligence (AI)?
**Answer:** Artificial Intelligence is a branch of computer science focused on building machines or software capable of performing tasks that normally require human intelligence, such as understanding language, learning from data, reasoning, and decision-making.

### 2. How is Machine Learning different from Artificial Intelligence?
**Answer:** AI is the broad umbrella of creating intelligent systems, whereas **Machine Learning (ML)** is a subset of AI where algorithms automatically learn patterns from historical data instead of relying on hardcoded `if-else` rules.

### 3. What is Natural Language Processing (NLP)?
**Answer:** NLP is a subfield of AI that enables computers to read, preprocess, understand, and respond to human language (text or speech). In our project, NLP converts raw student questions into clean numerical features for the ML model.

### 4. What is a Chatbot, and what are the main types of chatbots?
**Answer:** A chatbot is a conversational software program that interacts with users in natural language. There are two main types:
1. **Rule-based / Retrieval chatbots** (use predefined patterns or ML intent classification to pick curated responses—like our core ML engine).
2. **Generative AI chatbots** (use Large Language Models like Gemini to generate free-form replies).

### 5. Explain the end-to-end workflow of your chatbot.
**Answer:** User Input → Text Preprocessing (lowercasing, regex cleaning, NLTK tokenization, selective stopword removal, WordNet lemmatization) → TF-IDF Vectorization → Logistic Regression classification → Confidence Threshold Check → Response Selection (or Fallback) → Display in React UI.

### 6. Why did you choose Logistic Regression for intent classification?
**Answer:** Logistic Regression performs exceptionally well on high-dimensional sparse text vectors like TF-IDF, trains in milliseconds, resists overfitting with L2 regularization (`C`), and outputs well-calibrated class probabilities (`predict_proba`) that make confidence thresholding reliable.

### 7. What is Tokenization in NLP?
**Answer:** Tokenization is the process of breaking a sentence or paragraph into smaller units called tokens (typically words or subwords). For example, `"What is Machine Learning?"` becomes `['what', 'is', 'machine', 'learning']`.

### 8. What are Stopwords, and why did you use selective stopword removal?
**Answer:** Stopwords are very common words like `"the"`, `"is"`, `"an"`, `"of"` that usually add little meaning. However, in short chatbot questions like `"Who are you?"` or `"What is AI?"`, removing question words like `"who"` or `"what"` can erase important intent cues. So our `nlp_utils.py` removes filler stopwords while preserving interrogative words (`what`, `who`, `how`, `where`) and short acronyms (`ai`, `ml`, `dl`).

### 9. What is the difference between Stemming and Lemmatization?
**Answer:** Both reduce words to their base form, but **Stemming** crudely chops off suffixes (e.g., `"studies"` → `"studi"`), whereas **Lemmatization** (used in our project via `WordNetLemmatizer`) uses vocabulary and morphological rules to produce valid dictionary root words (e.g., `"courses"` → `"course"`).

### 10. Why can't Machine Learning models take raw text directly as input?
**Answer:** ML algorithms perform mathematical operations (dot products, weights, gradients) on numbers, not strings. Therefore, text must be converted into numerical vectors using techniques like Bag-of-Words, TF-IDF, or word embeddings.

### 11. What is TF-IDF? Explain TF and IDF separately.
**Answer:** **TF-IDF (Term Frequency–Inverse Document Frequency)** measures how important a word is to a sentence relative to the entire dataset:
- **TF (Term Frequency):** How often a term appears in the current sentence/document.
- **IDF (Inverse Document Frequency):** Penalizes words that appear in almost every document and boosts rare, discriminative keywords (like `"placement"` or `"tf-idf"`).

### 12. Why did you use `ngram_range=(1, 2)` in `TfidfVectorizer`?
**Answer:** Unigrams (`1-gram`) capture single words like `"learning"` or `"fees"`, while bigrams (`2-gram`) capture 2-word phrases like `"machine learning"`, `"deep learning"`, and `"fee structure"`, which significantly improves separation between overlapping technical intents.

### 13. What does `sublinear_tf=True` do in TF-IDF?
**Answer:** It replaces raw term frequency $\text{tf}$ with $1 + \log(\text{tf})$ so that a repeated word in a long query does not disproportionately dominate the feature vector.

### 14. How does Logistic Regression handle 15 intents (multi-class classification)?
**Answer:** It uses the **Softmax (multinomial)** function to compute a probability distribution across all 15 intent classes such that all 15 probabilities sum to `1.0`, and chooses the class with the highest probability.

### 15. What is Intent Classification?
**Answer:** Intent classification is a supervised text classification task where a model maps a user's natural language utterance to a predefined goal or category tag (e.g., mapping `"How much is the tuition?"` to the `fees` intent).

### 16. What is the structure of your `intents.json` dataset?
**Answer:** It is a structured JSON file containing `15` intent objects. Each intent has a `tag` (class label), `category`, `patterns` (20–22 example user sentences), and `responses` (multiple curated replies).

### 17. Why do we split the dataset into Training and Testing sets?
**Answer:** If we evaluate a model on the same data it memorized during training, we get an artificially inflated score. Splitting into a **Training set (80%, 244 samples)** and an unseen **Testing set (20%, 61 samples)** measures how well the model generalizes to new queries.

### 18. What is a Stratified Train-Test Split?
**Answer:** `stratify=y` ensures that every single intent class appears in the exact same proportion (80/20) in both the training set and the testing set, preventing any small class from being left out of the test split.

### 19. What is K-Fold Cross-Validation, and why did you include 5-fold CV?
**Answer:** In 5-fold CV, the dataset is split into 5 equal folds; the model trains on 4 folds and tests on 1 fold, repeating 5 times so every sample is tested once. Reporting the mean accuracy (`92.79% ± 1.67%`) proves our model's accuracy isn't just due to one lucky random split.

### 20. Define Accuracy and explain when Accuracy alone can be misleading.
**Answer:** **Accuracy** is the ratio of correct predictions to total predictions ($\frac{TP + TN}{\text{Total}}$). In our balanced 15-class dataset it is `93.44%`. However, on imbalanced datasets (e.g., 95% class A, 5% class B), a model predicting only class A gets 95% accuracy while failing completely on class B—which is why Precision, Recall, and F1-score are essential.

### 21. What is Precision?
**Answer:** **Precision** answers: *Out of all queries predicted as intent $X$, how many actually belonged to intent $X$?* Formula: $\frac{TP}{TP + FP}$. High precision (`94.86%` weighted) means very few false alarms.

### 22. What is Recall?
**Answer:** **Recall** answers: *Out of all actual queries of intent $X$ in the test set, how many did the model successfully catch?* Formula: $\frac{TP}{TP + FN}$. Our model achieves `93.44%` weighted recall.

### 23. What is F1-Score?
**Answer:** **F1-Score** is the harmonic mean of Precision and Recall:
$$F_1 = 2 \times \frac{\text{Precision} \times \text{Recall}}{\text{Precision} + \text{Recall}}$$
It balances both metrics into a single number (`93.33%` weighted F1 in our project).

### 24. What is the difference between Macro Average and Weighted Average metrics?
**Answer:** **Macro average** computes the metric independently for each class and takes an unweighted mean (treating all 15 classes equally). **Weighted average** weights each class's score by its number of test samples (`support`).

### 25. What is a Confidence Threshold, and why is it critical in chatbots?
**Answer:** Logistic Regression always picks a highest-probability class—even for nonsense or out-of-domain input like `"chocolate cake recipe"`. By checking if `max(probability) < threshold` (default `0.40`), the chatbot rejects uncertain predictions and returns a safe fallback message instead of a wrong answer.

### 26. How does your chatbot handle completely unknown words (Out-of-Vocabulary)?
**Answer:** If every token in a user query is absent from the trained TF-IDF vocabulary, the resulting sparse vector has zero non-zero entries (`vector.nnz == 0`). Our engine detects this immediately and returns a fallback response with `0.0%` confidence.

### 27. Why did you use `joblib` instead of `pickle` to save the model?
**Answer:** `joblib` is optimized for Python objects containing large NumPy/SciPy numerical arrays (like TF-IDF matrices and Scikit-learn weights), making saving and loading `.pkl` files faster and more compact.

### 28. Why must the exact same preprocessing function run during training and inference?
**Answer:** If training uses lemmatization and bigrams, while inference skips lemmatization, the resulting tokens won't match the TF-IDF vocabulary—a bug called **training-serving skew**. Placing `preprocess_text()` in shared `nlp_utils.py` eliminates this risk.

### 29. What is the role of FastAPI in your backend?
**Answer:** FastAPI loads `chatbot_model.pkl` and `vectorizer.pkl` once at startup, validates JSON payloads with Pydantic schemas, runs real-time NLP inference, tracks session history, and exposes clean REST endpoints (`/api/chat`, `/api/model-info`, `/api/retrain`).

### 30. Does your chatbot require a paid API key to work?
**Answer:** **No.** The core NLP + TF-IDF + Logistic Regression chatbot works 100% locally and offline without any external API. The Gemini API integration is purely an optional hybrid enhancement.

### 31. How do you prevent overfitting in Logistic Regression?
**Answer:** We control inverse regularization strength (`C=8.0` with L2 penalty), keep the n-gram vocabulary clean via lemmatization, and validate generalization on both a stratified 20% holdout set and 5-fold cross-validation.

### 32. What improvements would you propose for future versions of this project?
**Answer:** Adding dense semantic embeddings (e.g., Sentence-BERT) for better handling of unseen synonyms, implementing multi-turn conversation memory with Named Entity Recognition (NER), and storing analytics in a relational or cloud database.
