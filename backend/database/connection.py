"""
PostgreSQL connection pool and lifecycle management using Psycopg 3.
Reads DATABASE_URL from backend/.env and provides safe, parameterized DB access.
"""

import os
from contextlib import contextmanager
from pathlib import Path

from dotenv import load_dotenv
import psycopg
from psycopg.rows import dict_row
from psycopg_pool import ConnectionPool

BACKEND_DIR = Path(__file__).resolve().parent.parent
SCHEMA_FILE = Path(__file__).resolve().parent / "schema.sql"
load_dotenv(BACKEND_DIR / ".env")

SAMPLE_DOCUMENTS = [
    ("Machine Learning.pdf", "PDF"),
    ("Deep Learning.pdf", "PDF"),
    ("Python Notes.txt", "TXT"),
]

_pool: ConnectionPool | None = None


class DatabaseConfigError(RuntimeError):
    """Raised when DATABASE_URL is missing or invalid."""


def get_database_url() -> str:
    """Read DATABASE_URL from environment variables."""
    load_dotenv(BACKEND_DIR / ".env")
    db_url = os.getenv("DATABASE_URL", "").strip()
    if not db_url or "YOUR_PASSWORD" in db_url:
        raise DatabaseConfigError(
            "DATABASE_URL is not configured. Add DATABASE_URL to backend/.env."
        )
    return db_url


def init_pool() -> ConnectionPool:
    """Initialize the Psycopg 3 connection pool on application startup."""
    global _pool
    if _pool is not None:
        return _pool

    db_url = get_database_url()
    _pool = ConnectionPool(
        conninfo=db_url,
        min_size=1,
        max_size=5,
        kwargs={"row_factory": dict_row},
        open=True,
    )
    _pool.wait(timeout=5.0)
    return _pool


def close_pool() -> None:
    """Close all pooled PostgreSQL connections on application shutdown."""
    global _pool
    if _pool is not None:
        _pool.close()
        _pool = None


@contextmanager
def get_db_connection():
    """
    Context manager yielding a pooled PostgreSQL connection.
    Commits automatically on success and rolls back on exception.
    """
    if _pool is None:
        init_pool()

    assert _pool is not None
    with _pool.connection() as conn:
        try:
            yield conn
            conn.commit()
        except Exception:
            conn.rollback()
            raise


def initialize_database() -> None:
    """Create the documents table if needed and seed default sample documents once."""
    schema_sql = SCHEMA_FILE.read_text(encoding="utf-8")

    with get_db_connection() as conn:
        with conn.cursor() as cur:
            cur.execute(schema_sql)

            # Seed sample documents only when the table is empty
            cur.execute("SELECT COUNT(*) AS total FROM documents")
            row = cur.fetchone()
            if row and row["total"] == 0:
                for title, file_type in SAMPLE_DOCUMENTS:
                    cur.execute(
                        """
                        INSERT INTO documents (title, file_type)
                        VALUES (%s, %s)
                        """,
                        (title, file_type),
                    )
