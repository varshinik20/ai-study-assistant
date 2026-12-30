# Week 6 – Practical LLM Integration & Prompt Engineering

## 1. Introduction
Week 6 bridges conceptual Generative AI knowledge (Week 5) with hands-on Python programming using the **official Groq Python SDK** (`groq==1.7.0`). In [`week-06/summarizer.py`](../week-06/summarizer.py), we built a standalone, beginner-friendly study notes summarizer and ran three live prompt-engineering experiments without modifying the existing Week 1–4 application.

---

## 2. Learning Objectives
- Connect a Python script to a live LLM using the official `groq` SDK and environment variables.
- Understand the difference between **system instructions** and **user prompts**.
- Experiment with three distinct prompt styles on identical source notes and compare the outputs.
- Understand **zero-shot vs. few-shot prompting**, **temperature**, and **max_tokens**.
- Implement clean API error handling and API key security best practices.

---

## 3. LLM API Concepts

1. **LLM API:** A cloud HTTP interface provided by an AI platform (such as Groq) that lets your Python program send text prompts to a hosted Large Language Model and receive generated replies.
2. **API Request and Response:** Your script sends a JSON **request** (model name, messages, temperature, max tokens) over HTTPS; Groq returns a JSON **response** containing `choices[0].message.content`.
3. **Model Name:** The identifier of the specific LLM to run (in Week 6, `openai/gpt-oss-20b`, verified available on the project's Groq account).
4. **API Key:** A secret token (`GROQ_API_KEY`) that authenticates your requests and tracks free-tier rate limits.
5. **System Instruction:** A high-priority message (`role: "system"`) that sets the model's persona, tone, and grounding rules across all requests.
6. **User Prompt:** The task-specific message (`role: "user"`) containing the student's study notes and requested output format.
7. **Zero-Shot Prompting:** Asking the model to perform a task directly with zero examples.
8. **Few-Shot Prompting:** Providing 1–3 input/output examples inside the prompt so the model matches a specific style or schema.
9. **Temperature:** A setting (typically `0.0`–`1.0`) controlling randomness. Lower values (`0.2`–`0.3`) keep summaries factual and consistent; higher values (`0.7`–`0.9`) produce more creative phrasing.
10. **Maximum Output Tokens (`max_tokens`):** An upper cap on how many tokens the model may generate in a single reply, preventing runaway responses and controlling latency/usage.
11. **API Error Handling:** Catching SDK exceptions (`AuthenticationError`, `RateLimitError`, `APIConnectionError`, `APIError`) so the script prints helpful guidance instead of crashing with raw tracebacks.
12. **Environment Variables:** Configuration values stored outside source code (in `.env` files loaded via `python-dotenv`) so secrets are never hardcoded or committed to Git.

---

## 4. System Instructions vs. User Prompts

| Aspect | System Instruction (`role: "system"`) | User Prompt (`role: "user"`) |
|---|---|---|
| **Purpose** | Defines *who* the AI is and *rules* it must obey | Supplies the *task* and *source study notes* |
| **In `summarizer.py`** | `"You are an educational study assistant... Use ONLY the information provided in the study notes."` | `"Summarize the following study notes in three short bullet points..."` + `SAMPLE_STUDY_NOTES` |
| **Changes per request?** | Usually stays fixed | Changes for each experiment or student input |

**Request–Response Flow:**  
`summarizer.py` → `Groq(api_key=...)` → HTTPS POST to Groq Chat Completions API → `openai/gpt-oss-20b` generates tokens → JSON response returned → `response.choices[0].message.content` printed to terminal.

---

## 5. Zero-Shot vs. Few-Shot Prompting (Educational Example)

- **Zero-Shot Example:**
  ```text
  Extract the key term and definition from: "Overfitting occurs when a model memorizes training noise."
  ```
- **Few-Shot Example (Teaching a Strict Format):**
  ```text
  Example 1:
  Note: "Supervised learning uses labeled data."
  Output: Term: Supervised Learning | Meaning: Training with labeled input-output pairs.

  Now extract from:
  Note: "Overfitting occurs when a model memorizes training noise."
  Output:
  ```
  *Few-shot prompting helps when you need an exact output format every time.*

---

## 6. Temperature and Output Token Limits
In `week-06/summarizer.py`, `summarize_text()` uses:
- `temperature=0.3`: Keeps study summaries focused, repeatable, and faithful to the source text.
- `max_tokens=512`: Caps the reply length so summaries stay concise and within free-tier token limits.

---

## 7. Groq API Integration Architecture
`week-06/` is completely self-contained:
- `week-06/summarizer.py`: Loads `.env`, initializes `Groq`, runs the three prompt experiments, and handles errors.
- `week-06/requirements.txt`: Pins `groq==1.7.0` and `python-dotenv==1.2.5`.
- `week-06/.env.example`: Template showing `GROQ_API_KEY` and `GROQ_MODEL`.

---

## 8. Python Implementation Explanation
- **`load_environment()`:** Loads `week-06/.env` (or falls back to `backend/.env` if present) using `python-dotenv`.
- **`get_client()`:** Validates that `GROQ_API_KEY` is present and not a placeholder, then returns `Groq(api_key=api_key)`.
- **`summarize_text()`:** Rejects empty/whitespace input, combines `SYSTEM_INSTRUCTION` + `user_prompt`, calls `client.chat.completions.create(...)`, and catches authentication, rate-limit, connection, and API errors cleanly.
- **`main()`:** Loops through `PROMPT_EXPERIMENTS` and prints each labeled result.

---

## 9. Three Prompt Experiments
All three experiments used the exact same `SAMPLE_STUDY_NOTES` paragraph on Machine Learning:
1. **General Summary:** `"Summarize the following study notes in a clear and concise paragraph. Use only information from the notes."`
2. **Three-Bullet Summary:** `"Summarize the following study notes in three short bullet points. Use only information from the notes."`
3. **Beginner-Friendly Explanation:** `"Explain the following study notes in simple language for a beginner. Preserve the important concepts and use only information from the notes."`

---

## 10. Actual Experiment Outputs (Live Groq `openai/gpt-oss-20b`)

### Experiment 1 – General Summary
> Machine learning, a subset of artificial intelligence, allows computers to learn patterns from data and predict outcomes without explicit programming for each task. In supervised learning, models are trained on labeled data where inputs have known outputs, whereas unsupervised learning uncovers hidden structures in unlabeled data. As models receive more training data, their performance improves, and they are widely applied in recommendation systems, fraud detection, image recognition, and healthcare.

### Experiment 2 – Three-Bullet Summary
> - Machine learning lets computers learn patterns from data and predict outcomes without explicit programming.
> - Supervised learning uses labeled data; unsupervised learning finds hidden structures in unlabeled data.
> - Models get better with more training data and are applied in recommendation systems, fraud detection, image recognition, and healthcare.

### Experiment 3 – Beginner-Friendly Explanation
> **What is machine learning?**
> - It’s a part of artificial intelligence.
> - It lets computers spot patterns in data and then use those patterns to guess or predict things, all without us having to write a rule for every single task.
>
> **How does it learn?**
> - **Supervised learning**: The computer is shown many examples that already have the correct answer (the data is *labeled*). It learns to match new inputs to the right outputs.
> - **Unsupervised learning**: The computer looks at data that has no labels and tries to find hidden groupings or patterns on its own.
>
> **Why does it get better?**
> - The more training data the model sees, the more it can refine its pattern‑recognition, so its predictions become more accurate.
>
> **Where is it used?**
> - Recommending movies or products
> - Spotting fraud in transactions
> - Recognizing objects in pictures
> - Helping in healthcare decisions
>
> These are the key ideas you need to know when you’re just starting out.

---

## 11. Comparison Table

| Prompt Type | Output Structure | Clarity | Detail | Accuracy |
|---|---|---|---|---|
| **General Summary** | Single cohesive paragraph | High — formal and smooth | Medium-high (covers every point concisely) | High — faithful to source notes; no extra concepts added |
| **Three-Bullet Summary** | 3 crisp bullet points | Very high — fastest to scan | Concise (condenses concepts into 3 lines) | High — all 3 bullets match the source notes |
| **Beginner-Friendly Explanation** | Sectioned Markdown with headings & sub-bullets | Very high — approachable for first-time learners | High — unpacks supervised vs. unsupervised clearly | Mostly faithful, though it expands `"recommendation systems"` into `"movies or products"` and `"image recognition"` into `"objects in pictures"` for clarity |

---

## 12. API Error Handling
Verified in `week-06/summarizer.py`:
- **Missing API Key:** `get_client()` raises `ValueError` with setup instructions.
- **Empty Input:** `summarize_text()` raises `ValueError("Study notes input cannot be empty.")` before calling the API.
- **Invalid Key / Rate Limit / Network Error:** Catches `AuthenticationError`, `RateLimitError`, `APIConnectionError`, and `APIError` and raises a clean `RuntimeError` without exposing secrets.

---

## 13. API Key Security
- Real keys live only in `.env` files, which are excluded by root [`.gitignore`](../.gitignore).
- [`week-06/.env.example`](../week-06/.env.example) contains placeholder values only.
- `summarizer.py` never logs or prints `GROQ_API_KEY`.

---

## 14. Limitations and Observations
- Even with strict grounding instructions, the beginner-friendly prompt added minor illustrative phrasing (*"movies or products"*, *"objects in pictures"*) to make the explanation relatable—showing why human review is important when strict fidelity is required.
- `summarizer.py` runs in the terminal on plain text; multi-format file parsing and RAG remain in the main application roadmap.

---

## 15. Key Learnings
In Week 6, I learned how to authenticate with the official `groq` Python SDK, separate **system instructions** from **user prompts**, tune `temperature` and `max_tokens`, handle API failures safely, and evaluate how prompt structure directly shapes clarity, detail, and accuracy.
