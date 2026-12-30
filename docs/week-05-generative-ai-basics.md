# Week 5 – Introduction to Generative AI and LLM Concepts

## 1. Introduction
Week 5 focuses on understanding the core concepts behind **Generative AI**, **Large Language Models (LLMs)**, **prompt engineering**, and **responsible AI**—without modifying backend APIs, PostgreSQL schemas, or frontend code.

These concepts directly power the **AI Study Material Assistant**:
- In Weeks 1–4, we built the Python text analyzer, React frontend, FastAPI backend, and PostgreSQL persistence layer.
- Understanding how LLMs read prompts, process tokens within a context window, and sometimes hallucinate prepares us to design effective, trustworthy features such as study-note summarization, simplified explanations, and document-grounded question answering.

---

## 2. Important Generative AI Terminology

1. **Artificial Intelligence (AI):**  
   Artificial Intelligence is the broad field of computer science dedicated to building systems that can perform tasks normally requiring human intelligence, such as reasoning, visual perception, and decision-making. For example, a rule-based spam filter or a chess-playing program both fall under AI.

2. **Machine Learning (ML):**  
   Machine Learning is a subfield of AI where computers learn patterns directly from historical data instead of relying on explicit, hand-coded `if-else` rules. For instance, an ML model can learn from thousands of labeled emails to predict whether a new email is spam.

3. **Generative AI:**  
   Generative AI refers to models that can create brand-new content—such as text, code, images, or audio—rather than only classifying or predicting existing categories. When our study assistant writes a custom 5-bullet summary of lecture notes, it is using Generative AI.

4. **Large Language Model (LLM):**  
   A Large Language Model is a deep-learning model (typically based on the Transformer architecture) trained on massive volumes of text so it can understand instructions and generate human-like language. Examples include OpenAI's GPT models, Google's Gemini, and open-weight models served via Groq.

5. **Prompt:**  
   A prompt is the input instruction, question, or context a user sends to an LLM to guide its output. In our AI Study Material Assistant, both the system instructions in the backend and the student's typed question form the prompt.

6. **Token:**  
   A token is the basic unit of text that an LLM reads and generates—often a whole word, a sub-word, or punctuation (for example, `"summarization"` may be split into `"summar"` + `"ization"`). Roughly 100 tokens equal about 75 English words, and API usage limits and costs are measured in tokens.

7. **Context Window:**  
   The context window is the maximum number of tokens an LLM can hold in working memory at one time, including the system prompt, conversation history, attached study notes, and the generated reply. If a study PDF exceeds the context window, it must be chunked or summarized in parts.

8. **Hallucination:**  
   A hallucination happens when an LLM generates confident-sounding information that is factually wrong or not supported by the source material. For example, an LLM might invent a fake citation or attribute a definition to a student's PDF that never appeared in the file.

---

## 3. Prompt Engineering Experiment

Both prompts below were executed directly against our project's configured Groq LLM (`openai/gpt-oss-20b`) so the comparison reflects real observed outputs.

### Prompt 1 (Open-Ended / Unconstrained)
> `"Explain photosynthesis."`

**Observed Output Summary:**  
The model produced an exhaustive, 8-section textbook-style explanation covering:
- The chemical formula (`6 CO₂ + 6 H₂O + light energy → C₆H₁₂O₆ + 6 O₂`)
- Chloroplast anatomy (thylakoids, grana, stroma)
- Detailed tables for Light-Dependent Reactions (PSI, PSII, ETC, ATP synthase, NADPH) and the Calvin Cycle (RuBP, Rubisco, G3P)
- Variations across C₃, C₄, and CAM plants and common misconceptions

### Prompt 2 (Audience + Structure + Example Specified)
> `"Explain photosynthesis to a first-year college student in simple language. Use five bullet points and one everyday example."`

**Observed Output (Actual Output):**
- **Sunlight is the power source** – Plants capture light energy with a pigment called chlorophyll, the green color in leaves.
- **Water is the raw material** – Roots pull water up from the soil, and it travels to the leaves.
- **Carbon dioxide comes from the air** – Tiny pores on leaf surfaces (stomata) let CO₂ in.
- **The plant builds sugar** – Using light energy, water, and CO₂, the plant produces glucose (a simple sugar) and releases oxygen as a by-product.
- **Glucose fuels growth and food** – The sugar is stored as starch or used immediately to build cell walls, leaves, stems, and fruits.
- **Everyday example:** When you bite into a fresh apple, the sweet taste comes from glucose that the apple tree produced through photosynthesis—just like a tiny solar-powered factory turning sunlight into sugar.

### Prompt Comparison & What I Learned

| Dimension | Prompt 1 (`"Explain photosynthesis."`) | Prompt 2 (Audience + 5 Bullets + Example) |
|---|---|---|
| **Clarity** | Dense scientific jargon (`photophosphorylation`, `RuBP`, `G3P`) | Plain English tailored to a first-year student |
| **Structure** | Long 8-section document with multiple tables | Exactly 5 concise bullet points + 1 everyday example |
| **Detail Level** | Deep biochemical pathways | Essential high-level mechanism only |
| **Usefulness for Quick Study** | Overwhelming if the student only needs a quick conceptual grasp | Immediately readable, memorable, and exam-ready |

**Why Context and Output Formatting Improve Responses:**  
Specifying the **target audience** (*first-year college student*), **tone** (*simple language*), **structure** (*five bullet points*), and **concrete grounding** (*one everyday example*) narrows the model's huge possibility space to the exact depth and format the learner needs.

---

## 4. Practical Generative AI Experiments

**Sample Paragraph Used:**
> *"Machine learning is a branch of artificial intelligence that enables computers to learn patterns from data and make predictions without being explicitly programmed for every task. It is commonly used in recommendation systems, fraud detection, image recognition and healthcare applications. Machine learning models improve their performance by learning from training data."*

### Experiment A: Summarization (3–4 Bullet Points)
Actual output observed from the LLM:
- Machine learning (ML) is a subset of AI that lets computers learn patterns from data and predict outcomes without explicit programming for each task.
- It is widely applied in recommendation engines, fraud detection, image recognition, and various healthcare solutions.
- ML models enhance their accuracy by iteratively learning from training data.

### Experiment B: Simpler Explanation (Beginner-Friendly + Everyday Example)
Actual output observed from the LLM:
- Think of machine learning like teaching a child by showing many pictures of cats and dogs instead of writing strict rules—the model looks at examples, discovers patterns, and predicts outcomes on new data.
- **Everyday example:** Your phone's *predictive text* suggests the next word (like `"there"` after `"I'll be"`) because it learned common patterns from millions of messages and keeps adapting to your style.

### Experiment C: Quiz Generation (Supported Strictly by the Paragraph)
Actual output observed from the LLM:

**Revision Questions:**
1. What is the primary function of machine learning in relation to data?
2. Name at least two common applications of machine learning mentioned in the paragraph.
3. How do machine learning models improve their performance?

**Correct Answers:**
1. It enables computers to learn patterns from data and make predictions without being explicitly programmed for every task.
2. Recommendation systems, fraud detection, image recognition, and healthcare applications (any two).
3. By learning from training data.

---

## 5. Limitations and Responsible Use

1. **Hallucinations and Incorrect Information**
   - **What it means:** LLMs predict probable next tokens rather than verifying facts, so they can fabricate statistics, quotes, or definitions.
   - **Why it matters:** In an academic study assistant, a fabricated formula or wrong citation can mislead a student preparing for exams.
   - **How users should handle it:** Always cross-check critical facts against original lecture notes or textbooks, and design prompts that ask the model to cite the source material or admit uncertainty.

2. **Bias in AI-Generated Responses**
   - **What it means:** Because LLMs learn from internet-scale human text, they can reflect cultural, gender, or topical biases present in training data.
   - **Why it matters:** Biased explanations or examples can distort historical, social, or medical topics for learners.
   - **How users should handle it:** Evaluate generated explanations critically, ask for multiple perspectives when studying subjective topics, and rely on peer-reviewed course materials.

3. **Privacy and Confidential Data Exposure**
   - **What it means:** Prompts sent to external cloud LLM APIs leave the user's computer and may be logged or processed on third-party servers.
   - **Why it matters:** Uploading private student records, personal identifiers, passwords, or proprietary exam papers could violate privacy or institutional policies.
   - **How users should handle it:** Never paste passwords, API keys, or sensitive personal data into prompts, keep secrets in `.env` files excluded by `.gitignore`, and sanitize documents before sending them to an external LLM.

---

## 6. Generative AI in Our Project

| Project Component | Generative AI Feature | How It Helps |
|---|---|---|
| **Study Note Summarization** | Condenses lengthy PDFs/TXT notes into bullet-point or chapter summaries | Saves revision time and highlights core ideas before exams |
| **Question Answering** | Answers student questions grounded in uploaded study materials | Turns passive reading into interactive, on-demand tutoring |
| **Simplifying Complex Concepts** | Rewrites dense academic paragraphs into beginner-friendly explanations with analogies | Helps students overcome tough topics without leaving their notes |
| **Automatic Quiz Generation** | Creates revision questions and separate answer keys from uploaded notes | Encourages active recall and self-testing |
| **Important Concept Extraction** | Extracts key terms, definitions, and formulas from study documents | Builds quick-reference glossary sheets for fast review |

**Future Development Path:**  
In upcoming milestones, these features can be strengthened in the **AI Study Material Assistant** by extracting text from multi-format files (`.pdf`, `.docx`, `.pptx`), splitting large documents into token-sized chunks that fit within the LLM's context window, indexing embeddings in a vector database (such as FAISS), and using **Retrieval-Augmented Generation (RAG)** so every answer cites the exact page or section of the student's uploaded material.

---

## 7. Key Learnings
In Week 5, I learned how AI, Machine Learning, Generative AI, and LLMs relate to one another, and how LLMs process text as **tokens** inside a bounded **context window**. Through the photosynthesis and machine learning prompt experiments, I saw firsthand how specifying the audience, format, and constraints transforms a generic wall of text into a clear, structured study aid. Finally, I learned why responsible AI practices—verifying outputs against hallucinations, watching for bias, and protecting private data and API keys—are essential when building educational tools.

---

## 8. Official Learning Resources
- **IBM Generative AI:** https://www.ibm.com/think/topics/generative-ai
- **Google Skills:** https://www.skills.google/paths/118
- **Google Prompt Design Strategies:** https://ai.google.dev/gemini-api/docs/prompting-strategies
- **OpenAI Tokenizer:** https://platform.openai.com/tokenizer
- **Google Responsible AI:** https://ai.google/responsibility/

---

## 9. Screenshots & Evidence Checklist
The [`docs/screenshots/`](./screenshots/) directory is ready for the Week 5 evidence screenshots. Capture the following in your browser AI chat interface (without showing any API keys or confidential information):

1. [ ] First prompt – `"Explain photosynthesis."`
2. [ ] Second prompt – Specific photosynthesis explanation (5 bullet points + 1 everyday example)
3. [ ] Prompt comparison view
4. [ ] Summarization output (Machine Learning paragraph)
5. [ ] Simplified explanation output (Machine Learning paragraph)
6. [ ] Quiz generation output (3 revision questions + separate answers)
