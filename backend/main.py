"""
Week 3 Backend – AI Study Material Assistant
FastAPI application providing in-memory document management and mock chat APIs.
"""

from fastapi import FastAPI, status
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field, field_validator

# Allowed file types for Week 3 document registration
ALLOWED_FILE_TYPES = {"PDF", "TXT"}

# Explicit React (Vite) development origins allowed by CORS
ALLOWED_ORIGINS = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
]

app = FastAPI(
    title="AI Study Material Assistant API",
    description="Week 3 FastAPI backend for managing study documents and mock chat responses.",
    version="0.3.0",
)

# Configure CORS so the React frontend (port 5173) can call FastAPI (port 8000)
app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["Content-Type"],
)


# ---------------------------------------------------------------------------
# Pydantic Request & Response Models (Automatic validation + Swagger schemas)
# ---------------------------------------------------------------------------


class DocumentCreate(BaseModel):
    """Request schema for adding a new study document."""

    title: str = Field(..., description="Document title (must not be empty)")
    file_type: str = Field(..., description="Document format: PDF or TXT")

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


class ChatRequest(BaseModel):
    """Request schema for sending a student message to the mock chat API."""

    message: str = Field(..., description="Student question or prompt")

    @field_validator("message")
    @classmethod
    def validate_message_not_empty(cls, value: str) -> str:
        cleaned = value.strip()
        if not cleaned:
            raise ValueError("Message must not be empty or whitespace.")
        return cleaned


class ChatResponse(BaseModel):
    """Response schema returning the temporary mock assistant reply."""

    reply: str


# ---------------------------------------------------------------------------
# In-Memory Storage (Temporary Python list; resets when backend restarts)
# ---------------------------------------------------------------------------

documents_store: list[dict] = [
    {"id": 1, "title": "Machine Learning.pdf", "file_type": "PDF"},
    {"id": 2, "title": "Deep Learning.pdf", "file_type": "PDF"},
    {"id": 3, "title": "Python Notes.txt", "file_type": "TXT"},
]


# ---------------------------------------------------------------------------
# API Endpoints
# ---------------------------------------------------------------------------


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
    return documents_store


@app.post(
    "/documents",
    response_model=DocumentItem,
    status_code=status.HTTP_201_CREATED,
)
def create_document(document: DocumentCreate):
    """Validate and add a new study document to the in-memory list."""
    next_id = max((doc["id"] for doc in documents_store), default=0) + 1
    new_document = {
        "id": next_id,
        "title": document.title,
        "file_type": document.file_type,
    }
    documents_store.append(new_document)
    return new_document


@app.post(
    "/chat",
    response_model=ChatResponse,
    status_code=status.HTTP_200_OK,
)
def chat_with_assistant(payload: ChatRequest):
    """
    Accept a validated student message and return a fixed mock reply.
    Real LLM and RAG integration will be implemented in a future milestone.
    """
    _ = payload.message
    return {
        "reply": (
            "This is a mock response from the AI Study Material Assistant. "
            "Real AI integration will be implemented in a future milestone."
        )
    }
