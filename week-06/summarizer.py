"""
Week 6 – Practical LLM Integration & Prompt Engineering
Beginner-friendly study notes summarizer using the official Groq Python SDK.

Request–Response Flow:
1. Load GROQ_API_KEY safely from environment variables (.env).
2. Build a Chat Completions request containing:
   - System Instruction: defines the AI's role and strict grounding rules.
   - User Prompt: provides the study notes and requested output format.
3. Send the HTTPS request to Groq's API using client.chat.completions.create().
4. Groq runs the selected LLM and returns a response object.
5. Extract and print response.choices[0].message.content in the terminal.
"""

import os
from pathlib import Path

from dotenv import load_dotenv
from groq import (
    APIConnectionError,
    APIError,
    AuthenticationError,
    Groq,
    RateLimitError,
)

BASE_DIR = Path(__file__).resolve().parent

# Model currently verified as available on the project's Groq account
DEFAULT_MODEL = "openai/gpt-oss-20b"

# System instruction defines WHO the assistant is and HOW it must behave.
# It stays constant across different user prompts.
SYSTEM_INSTRUCTION = (
    "You are an educational study assistant. "
    "Follow the user's requested format carefully. "
    "Use ONLY the information provided in the study notes. "
    "Do not invent facts, examples, or concepts that are absent from the source notes."
)

# Default non-confidential sample study notes for immediate demonstration
SAMPLE_STUDY_NOTES = (
    "Machine learning is a branch of artificial intelligence that enables computers "
    "to learn patterns from data and make predictions without being explicitly "
    "programmed for every task. Supervised learning trains models on labeled data "
    "where inputs are paired with known outputs, while unsupervised learning discovers "
    "hidden structures in unlabeled data. Machine learning models improve their "
    "performance as they learn from more training data, and they are commonly used "
    "in recommendation systems, fraud detection, image recognition, and healthcare."
)

# Three required prompt engineering experiments
PROMPT_EXPERIMENTS = [
    (
        "General Summary",
        "Summarize the following study notes in a clear and concise paragraph. "
        "Use only information from the notes.",
    ),
    (
        "Three-Bullet Summary",
        "Summarize the following study notes in three short bullet points. "
        "Use only information from the notes.",
    ),
    (
        "Beginner-Friendly Explanation",
        "Explain the following study notes in simple language for a beginner. "
        "Preserve the important concepts and use only information from the notes.",
    ),
]


def load_environment() -> None:
    """
    Load environment variables from week-06/.env first,
    or reuse backend/.env if week-06/.env is not present.
    """
    local_env = BASE_DIR / ".env"
    backend_env = BASE_DIR.parent / "backend" / ".env"
    if local_env.exists():
        load_dotenv(local_env)
    elif backend_env.exists():
        load_dotenv(backend_env)


def get_client() -> Groq:
    """
    Create and return an authenticated Groq client.
    Reads GROQ_API_KEY from environment variables without exposing it.
    """
    api_key = os.getenv("GROQ_API_KEY", "").strip()
    if not api_key or api_key == "your_groq_api_key_here":
        raise ValueError(
            "GROQ_API_KEY is not configured. Please add your key to week-06/.env "
            "(see week-06/.env.example)."
        )
    return Groq(api_key=api_key)


def summarize_text(
    client: Groq,
    text: str,
    prompt_instruction: str,
    model: str | None = None,
    temperature: float = 0.3,
    max_tokens: int = 512,
) -> str:
    """
    Send study notes and a prompt instruction to Groq and return the summary.

    Parameters:
    - client: Authenticated Groq SDK client.
    - text: Source study notes to summarize.
    - prompt_instruction: User prompt specifying the desired output format.
    - model: Groq model identifier (defaults to GROQ_MODEL env var or DEFAULT_MODEL).
    - temperature: Controls randomness (lower = more focused and deterministic).
    - max_tokens: Maximum number of tokens the model may generate in the reply.
    """
    cleaned_text = text.strip()
    if not cleaned_text:
        raise ValueError("Study notes input cannot be empty.")

    selected_model = (
        model
        or os.getenv("GROQ_MODEL", DEFAULT_MODEL).strip()
        or DEFAULT_MODEL
    )

    # User prompt combines the specific task instruction with the source notes
    user_prompt = f"{prompt_instruction}\n\nStudy Notes:\n{cleaned_text}"

    try:
        # Send the chat completion request to Groq's LLM endpoint
        response = client.chat.completions.create(
            model=selected_model,
            messages=[
                {"role": "system", "content": SYSTEM_INSTRUCTION},
                {"role": "user", "content": user_prompt},
            ],
            temperature=temperature,
            max_tokens=max_tokens,
        )
        content = response.choices[0].message.content
        return (content or "").strip()
    except AuthenticationError as exc:
        raise RuntimeError(
            "Authentication failed: please verify your GROQ_API_KEY in .env."
        ) from exc
    except RateLimitError as exc:
        raise RuntimeError(
            "Groq rate limit reached. Please wait a moment and try again."
        ) from exc
    except APIConnectionError as exc:
        raise RuntimeError(
            "Network error: unable to connect to the Groq API."
        ) from exc
    except APIError as exc:
        raise RuntimeError(f"Groq API returned an error: {exc}") from exc


def main() -> None:
    """Run all three prompt engineering experiments on the sample study notes."""
    load_environment()

    print("=== Week 6: Groq LLM Study Notes Summarizer ===")
    print("\nSource Study Notes:")
    print(SAMPLE_STUDY_NOTES)

    try:
        client = get_client()
    except ValueError as exc:
        print(f"\nConfiguration Error: {exc}")
        return

    for label, prompt_instruction in PROMPT_EXPERIMENTS:
        print(f"\n--- {label} ---")
        try:
            summary = summarize_text(client, SAMPLE_STUDY_NOTES, prompt_instruction)
            print(summary)
        except (ValueError, RuntimeError) as exc:
            print(f"Error: {exc}")


if __name__ == "__main__":
    main()
