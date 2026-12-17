"""
AI Study Material Assistant – FastAPI Backend
Provides PostgreSQL-backed study document management, PDF/TXT extraction,
and Groq/OpenAI-powered grounded Q&A and summarization.
"""

import base64
from contextlib import asynccontextmanager
from datetime import datetime
import io
import os
from pathlib import Path

from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from openai import APIError, AuthenticationError, OpenAI, RateLimitError
import psycopg
from pydantic import BaseModel, Field, field_validator
from pypdf import PdfReader

from database.connection import (
    DatabaseConfigError,
    close_pool,
    get_db_connection,
    init_pool,
    initialize_database,
)

BASE_DIR = Path(__file__).resolve().parent
MATERIALS_DIR = BASE_DIR / "materials"
load_dotenv(BASE_DIR / ".env")

ALLOWED_FILE_TYPES = {"PDF", "TXT"}

ALLOWED_ORIGINS = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
]

SAMPLE_MATERIAL_FILES: dict[str, str] = {
    "Machine Learning.pdf": "machine_learning.txt",
    "Deep Learning.pdf": "deep_learning.txt",
    "Python Notes.txt": "python_notes.txt",
}


def load_material_file(filename: str) -> str:
    """Load original study material text from backend/materials/."""
    file_path = MATERIALS_DIR / filename
    if file_path.exists():
        return file_path.read_text(encoding="utf-8").strip()
    return ""


def get_sample_content_for_title(title: str) -> str:
    """Return built-in study material content when title matches a default sample."""
    material_filename = SAMPLE_MATERIAL_FILES.get(title)
    if material_filename:
        return load_material_file(material_filename)
    return ""


def serialize_document_row(row: dict) -> dict:
    """Format a PostgreSQL documents row into the API response shape."""
    sample_content = get_sample_content_for_title(row["title"])
    return {
        "id": row["id"],
        "title": row["title"],
        "file_type": row["file_type"],
        "created_at": row["created_at"],
        "has_content": bool(sample_content),
        "char_count": len(sample_content),
    }


@asynccontextmanager
async def lifespan(_app: FastAPI):
    """Manage PostgreSQL connection pool and schema initialization."""
    init_pool()
    initialize_database()
    try:
        yield
    finally:
        close_pool()


app = FastAPI(
    title="AI Study Material Assistant API",
    description="FastAPI backend with PostgreSQL persistence, PDF/TXT extraction, and LLM Q&A.",
    version="0.6.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["GET", "POST", "DELETE", "OPTIONS"],
    allow_headers=["Content-Type"],
)


class DocumentCreate(BaseModel):
    """Request schema for adding a new study document."""

    title: str = Field(..., description="Document title (must not be empty)")
    file_type: str = Field(..., description="Document format: PDF or TXT")
    content: str | None = Field(
        default=None,
        description="Optional client-side text (not persisted in Week 4 metadata table)",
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
    created_at: datetime
    has_content: bool = False
    char_count: int = 0


class DocumentDeleteResponse(BaseModel):
    """Response schema confirming deletion of a document."""

    message: str
    deleted_id: int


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
    """Retrieve all study documents stored in PostgreSQL."""
    try:
        with get_db_connection() as conn:
            with conn.cursor() as cur:
                cur.execute(
                    """
                    SELECT id, title, file_type, created_at
                    FROM documents
                    ORDER BY created_at DESC, id DESC
                    """
                )
                rows = cur.fetchall()
        return [serialize_document_row(row) for row in rows]
    except (DatabaseConfigError, psycopg.Error) as exc:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=f"Database error while fetching documents: {exc}",
        ) from exc


@app.get(
    "/documents/{document_id}",
    response_model=DocumentItem,
    status_code=status.HTTP_200_OK,
)
def get_document_by_id(document_id: int):
    """Retrieve a single study document by ID from PostgreSQL."""
    try:
        with get_db_connection() as conn:
            with conn.cursor() as cur:
                cur.execute(
                    """
                    SELECT id, title, file_type, created_at
                    FROM documents
                    WHERE id = %s
                    """,
                    (document_id,),
                )
                row = cur.fetchone()
    except (DatabaseConfigError, psycopg.Error) as exc:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=f"Database error while retrieving document: {exc}",
        ) from exc

    if row is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Document with id {document_id} was not found.",
        )

    return serialize_document_row(row)


@app.post(
    "/documents",
    response_model=DocumentItem,
    status_code=status.HTTP_201_CREATED,
)
def create_document(document: DocumentCreate):
    """Validate and insert a new study document into PostgreSQL."""
    try:
        with get_db_connection() as conn:
            with conn.cursor() as cur:
                cur.execute(
                    """
                    INSERT INTO documents (title, file_type)
                    VALUES (%s, %s)
                    RETURNING id, title, file_type, created_at
                    """,
                    (document.title, document.file_type),
                )
                created_row = cur.fetchone()
        return serialize_document_row(created_row)
    except (DatabaseConfigError, psycopg.Error) as exc:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=f"Database error while creating document: {exc}",
        ) from exc


@app.delete(
    "/documents/{document_id}",
    response_model=DocumentDeleteResponse,
    status_code=status.HTTP_200_OK,
)
def delete_document(document_id: int):
    """Delete a study document by ID from PostgreSQL."""
    try:
        with get_db_connection() as conn:
            with conn.cursor() as cur:
                cur.execute(
                    """
                    DELETE FROM documents
                    WHERE id = %s
                    RETURNING id
                    """,
                    (document_id,),
                )
                deleted_row = cur.fetchone()
    except (DatabaseConfigError, psycopg.Error) as exc:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=f"Database error while deleting document: {exc}",
        ) from exc

    if deleted_row is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Document with id {document_id} was not found.",
        )

    return {
        "message": f"Document {document_id} deleted successfully.",
        "deleted_id": deleted_row["id"],
    }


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
    """Find the study material content from attached file or PostgreSQL-backed title."""
    direct_content = (payload.document_content or "").strip()
    if direct_content:
        return payload.document_title or "Attached Study Material", direct_content

    doc_title = payload.document_title
    if payload.document_id is not None:
        try:
            with get_db_connection() as conn:
                with conn.cursor() as cur:
                    cur.execute(
                        "SELECT title FROM documents WHERE id = %s",
                        (payload.document_id,),
                    )
                    row = cur.fetchone()
                    if row:
                        doc_title = row["title"]
        except (DatabaseConfigError, psycopg.Error):
            pass

    if doc_title:
        return doc_title, get_sample_content_for_title(doc_title)

    return doc_title, ""


@app.post(
    "/chat",
    response_model=ChatResponse,
    status_code=status.HTTP_200_OK,
)
def chat_with_assistant(payload: ChatRequest):
    """Answer or summarize using Groq/OpenAI, with optional study material context."""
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
