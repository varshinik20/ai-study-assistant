"""
AI Study Material Assistant – FastAPI Backend
Provides study document management with real content storage, PDF/TXT extraction,
and Groq/OpenAI-powered grounded Q&A and summarization.
"""

import base64
import io
import os
from pathlib import Path

from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from openai import APIError, AuthenticationError, OpenAI, RateLimitError
from pydantic import BaseModel, Field, field_validator
from pypdf import PdfReader

BASE_DIR = Path(__file__).resolve().parent
MATERIALS_DIR = BASE_DIR / "materials"
load_dotenv(BASE_DIR / ".env")

ALLOWED_FILE_TYPES = {"PDF", "TXT"}

ALLOWED_ORIGINS = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
]


def load_material_file(filename: str) -> str:
    """Load original study material text from backend/materials/."""
    file_path = MATERIALS_DIR / filename
    if file_path.exists():
        return file_path.read_text(encoding="utf-8").strip()
    return ""


def serialize_document_item(doc: dict) -> dict:
    """Return document metadata without sending full text in list responses."""
    content = doc.get("content", "")
    return {
        "id": doc["id"],
        "title": doc["title"],
        "file_type": doc["file_type"],
        "has_content": bool(content.strip()),
        "char_count": len(content),
    }


app = FastAPI(
    title="AI Study Material Assistant API",
    description="FastAPI backend for study document management and grounded AI Q&A/summarization.",
    version="0.5.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["Content-Type"],
)


class DocumentCreate(BaseModel):
    """Request schema for adding a new study document with optional text content."""

    title: str = Field(..., description="Document title (must not be empty)")
    file_type: str = Field(..., description="Document format: PDF or TXT")
    content: str | None = Field(
        default=None, description="Original study material text content"
    )

    @field_validator("title")
    @classmethod
    def validate_title_not_empty(cls, value: str) -> str:
        cleaned = value.strip()
        if not cleaned:
            raise ValueError("Document title must not be empty or whitespace.")
        return cleaned

    @field_validator("file_type")
    @classmethod
    def validate_supported_file_type(cls, value: str) -> str:
        normalized = value.strip().upper()
        if normalized not in ALLOWED_FILE_TYPES:
            raise ValueError(
                f"Invalid file_type '{value}'. Allowed types are: PDF, TXT."
            )
        return normalized


class DocumentItem(BaseModel):
    """Response schema representing a stored study document."""

    id: int
    title: str
    file_type: str
    has_content: bool = False
    char_count: int = 0


class ExtractTextRequest(BaseModel):
    """Request schema for extracting plain text from a base64-encoded PDF or TXT file."""

    filename: str
    content_base64: str


class ExtractTextResponse(BaseModel):
    """Response schema containing extracted document text."""

    text: str


class HistoryMessage(BaseModel):
    """Single turn in the conversation history for follow-up context."""

    role: str
    content: str


class ChatRequest(BaseModel):
    """Request schema for sending a student question or summarization request."""

    message: str = Field(..., description="Student question or prompt")
    history: list[HistoryMessage] = Field(
        default_factory=list,
        description="Previous conversation turns for follow-up context",
    )
    document_id: int | None = Field(
        default=None, description="Optional selected study material ID"
    )
    document_title: str | None = Field(
        default=None, description="Optional selected study material title"
    )
    document_content: str | None = Field(
        default=None, description="Optional extracted text from study material"
    )

    @field_validator("message")
    @classmethod
    def validate_message_not_empty(cls, value: str) -> str:
        cleaned = value.strip()
        if not cleaned:
            raise ValueError("Message must not be empty or whitespace.")
        return cleaned


class ChatResponse(BaseModel):
    """Response schema returning the AI assistant reply."""

    reply: str


documents_store: list[dict] = [
    {
        "id": 1,
        "title": "Machine Learning.pdf",
        "file_type": "PDF",
        "content": load_material_file("machine_learning.txt"),
    },
    {
        "id": 2,
        "title": "Deep Learning.pdf",
        "file_type": "PDF",
        "content": load_material_file("deep_learning.txt"),
    },
    {
        "id": 3,
        "title": "Python Notes.txt",
        "file_type": "TXT",
        "content": load_material_file("python_notes.txt"),
    },
]


@app.get("/", status_code=status.HTTP_200_OK)
def read_root():
    """Health-check endpoint to verify that the FastAPI server is running."""
    return {"message": "API is running."}


@app.get(
    "/documents",
    response_model=list[DocumentItem],
    status_code=status.HTTP_200_OK,
)
def get_documents():
    """Retrieve all study documents currently stored in memory."""
    return [serialize_document_item(doc) for doc in documents_store]


@app.post(
    "/documents",
    response_model=DocumentItem,
    status_code=status.HTTP_201_CREATED,
)
def create_document(document: DocumentCreate):
    """Validate and add a new study document with its original content."""
    next_id = max((doc["id"] for doc in documents_store), default=0) + 1
    cleaned_content = (document.content or "").strip()[:20000]
    new_document = {
        "id": next_id,
        "title": document.title,
        "file_type": document.file_type,
        "content": cleaned_content,
    }
    documents_store.append(new_document)
    return serialize_document_item(new_document)


@app.post(
    "/extract-text",
    response_model=ExtractTextResponse,
    status_code=status.HTTP_200_OK,
)
def extract_text(payload: ExtractTextRequest):
    """Extract text from a base64-encoded PDF or TXT file."""
    try:
        raw_bytes = base64.b64decode(payload.content_base64)
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid base64 file content.",
        ) from exc

    lower_name = payload.filename.lower()
    if lower_name.endswith(".pdf"):
        try:
            reader = PdfReader(io.BytesIO(raw_bytes))
            pages_text = [page.extract_text() or "" for page in reader.pages]
            extracted = "\n\n".join(pages_text).strip()
        except Exception as exc:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Unable to extract text from the selected PDF file.",
            ) from exc
    elif lower_name.endswith(".txt"):
        extracted = raw_bytes.decode("utf-8", errors="replace").strip()
    else:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Only PDF and TXT files are supported.",
        )

    return {"text": extracted[:20000]}


def resolve_document_context(payload: ChatRequest) -> tuple[str | None, str]:
    """Find the study material content from attached file or stored documents."""
    direct_content = (payload.document_content or "").strip()
    if direct_content:
        return payload.document_title or "Attached Study Material", direct_content

    if payload.document_id is not None:
        for doc in documents_store:
            if doc["id"] == payload.document_id:
                return doc["title"], doc.get("content", "").strip()

    if payload.document_title:
        for doc in documents_store:
            if doc["title"].lower() == payload.document_title.strip().lower():
                return doc["title"], doc.get("content", "").strip()

    return payload.document_title, ""


@app.post(
    "/chat",
    response_model=ChatResponse,
    status_code=status.HTTP_200_OK,
)
def chat_with_assistant(payload: ChatRequest):
    """Answer or summarize strictly grounded in the selected study material when available."""
    groq_key = os.getenv("GROQ_API_KEY", "").strip()
    openai_key = os.getenv("OPENAI_API_KEY", "").strip()

    use_groq = False
    api_key = ""
    base_url = None
    model = "gpt-4o-mini"

    if groq_key and groq_key != "your_groq_api_key_here":
        use_groq = True
        api_key = groq_key
    elif openai_key.startswith("gsk_"):
        use_groq = True
        api_key = openai_key
    elif openai_key and openai_key != "your_openai_api_key_here":
        api_key = openai_key

    if not api_key:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=(
                "No LLM API key is configured. Please add GROQ_API_KEY (or OPENAI_API_KEY) "
                "to backend/.env and restart the backend server."
            ),
        )

    if use_groq:
        base_url = "https://api.groq.com/openai/v1"
        model = os.getenv("GROQ_MODEL", "openai/gpt-oss-20b").strip() or "openai/gpt-oss-20b"
    else:
        model = os.getenv("OPENAI_MODEL", "gpt-4o-mini").strip() or "gpt-4o-mini"

    provider_name = "Groq" if use_groq else "OpenAI"

    doc_label, context_text = resolve_document_context(payload)

    system_prompt = (
        "You are an intelligent, helpful AI Study Assistant. Answer the user's questions "
        "using your general knowledge, even when no document is attached. You can explain "
        "concepts, generate notes, summarize topics, answer technical questions, provide "
        "examples and help with interview preparation.\n\n"
        "When documents are attached, use their extracted content as additional context when "
        "relevant. Clearly distinguish document-based information from general knowledge "
        "(cite the source document name when using document content, and if a document does "
        "not contain the answer to a question, state that briefly and still provide a helpful "
        "general explanation). Never ask users to upload a document just to answer a general "
        "question.\n\n"
        "Provide accurate, clear, structured and educational answers. If you do not know "
        "something, acknowledge the uncertainty instead of inventing information."
    )

    user_content = payload.message
    if context_text:
        user_content = (
            f"Attached Study Material ({doc_label}):\n"
            f"\"\"\"\n{context_text[:15000]}\n\"\"\"\n\n"
            f"User Question / Request: {payload.message}\n\n"
            "Note: Use the attached study material above if it is relevant to this request "
            "(for example, to summarize it or answer questions about it, citing the source "
            f"'{doc_label}'). If the user is asking a general question unrelated to the "
            "document, answer normally using your general knowledge."
        )

    llm_messages = [{"role": "system", "content": system_prompt}]
    for item in payload.history[-10:]:
        role = "assistant" if item.role == "assistant" else "user"
        if item.content.strip():
            llm_messages.append({"role": role, "content": item.content.strip()})
    llm_messages.append({"role": "user", "content": user_content})

    try:
        client = OpenAI(api_key=api_key, base_url=base_url) if base_url else OpenAI(api_key=api_key)
        completion = client.chat.completions.create(
            model=model,
            messages=llm_messages,
            temperature=0.4,
        )
        reply = completion.choices[0].message.content or "No response generated."
        return {"reply": reply.strip()}
    except AuthenticationError as exc:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail=f"Invalid {provider_name} API key. Please check backend/.env.",
        ) from exc
    except RateLimitError as exc:
        raise HTTPException(
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            detail=f"{provider_name} API rate limit or quota exceeded. Please check your {provider_name} usage.",
        ) from exc
    except APIError as exc:
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail=f"{provider_name} API error: {exc}",
        ) from exc
