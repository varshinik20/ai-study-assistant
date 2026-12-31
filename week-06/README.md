# Week 6 – Groq LLM Study Notes Summarizer

A standalone, beginner-friendly Python script demonstrating live LLM integration and prompt engineering using the **official Groq Python SDK** (`groq`).

---

## Prerequisites
- **Python 3.10+**
- A free **Groq API Key** from https://console.groq.com/keys
- Windows PowerShell

---

## Setup Instructions (Windows PowerShell)

```powershell
# 1. Navigate to the week-06 folder
cd week-06

# 2. Create and activate a virtual environment
python -m venv venv
venv\Scripts\Activate.ps1

# 3. Install dependencies
pip install -r requirements.txt
```

---

## Configure `GROQ_API_KEY` Locally
1. Copy `.env.example` to `.env` inside `week-06/`:
   ```powershell
   Copy-Item .env.example .env
   ```
2. Open `week-06\.env` and replace `your_groq_api_key_here` with your actual Groq API key:
   ```env
   GROQ_API_KEY=gsk_your_actual_key_here
   GROQ_MODEL=openai/gpt-oss-20b
   ```
> **Security Note:** `.env` is ignored by `.gitignore`. Never commit `.env` or print your API key in code or screenshots. (If `backend/.env` already has `GROQ_API_KEY` configured, `summarizer.py` can also reuse it automatically.)

---

## How to Run the Summarizer & Three Prompt Experiments

```powershell
python summarizer.py
```

### Expected Terminal Output Format
```text
=== Week 6: Groq LLM Study Notes Summarizer ===

Source Study Notes:
Machine learning is a branch of artificial intelligence...

--- General Summary ---
<Concise single-paragraph summary>

--- Three-Bullet Summary ---
- <Bullet 1>
- <Bullet 2>
- <Bullet 3>

--- Beginner-Friendly Explanation ---
<Simple, structured explanation>
```

---

## Common Errors & Troubleshooting
- **`GROQ_API_KEY is not configured`:** Ensure `week-06\.env` exists and contains a valid `GROQ_API_KEY`.
- **`Authentication failed`:** Verify your Groq API key has no extra spaces or quotes.
- **`Groq rate limit reached`:** Wait a few seconds and re-run; free-tier accounts have per-minute request limits.
- **`Network error`:** Check your internet connection and firewall settings.
