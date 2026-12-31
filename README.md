# AI Study Material Assistant

An intelligent, AI-powered study material assistant designed to help students analyze, summarize, and interact with their study materials for higher retention and efficient learning.

---

## Project Overview

The **AI Study Material Assistant** is being developed as an 8-week capstone project. It bridges the gap between passive reading and active recall by allowing learners to ingest study materials, review automated lexical analysis, query their notes using context-grounded AI (Retrieval-Augmented Generation), generate interactive self-assessment quizzes, and monitor learning progress over time.

---

## Milestone Progress (Weeks 1–6 Completed)

| Milestone | Folder | Status | Summary |
|---|---|---|---|
| **Week 1** | `week-01/`, `tests/` | Completed | Python CLI Study Notes Analyzer (`pathlib`, keyword validation, paragraph counting, 20 `unittest` cases) |
| **Week 2** | `frontend/` | Completed | React + Vite light-theme chat UI, sidebar navigation, document search/selection, local PDF/TXT picker, responsive mobile drawer |
| **Week 3** | `backend/`, `frontend/` | Completed | Python FastAPI backend (`GET /`, `GET /documents`, `POST /documents`, `POST /chat`), Pydantic validation, CORS, and React `fetch()` integration |
| **Week 4** | `backend/database/`, `frontend/` | Completed | PostgreSQL 18 + Psycopg 3 connection pool, `documents` schema, parameterized CRUD (`GET/POST/DELETE`), persistent React UI, plus live Groq LLM chat & PDF/TXT text extraction |
| **Week 5** | `docs/` | Completed | Generative AI & LLM fundamentals, prompt engineering comparison, ML summarization/simplification/quiz experiments, and responsible AI |
| **Week 6** | `week-06/`, `docs/` | Completed | Standalone Groq Python SDK (`groq==1.7.0`) text summarizer (`week-06/summarizer.py`), three live prompt experiments, and prompt comparison docs |

---

## Features Currently Implemented (Weeks 1–6)

### Week 1 – Python Study Notes Analyzer (`week-01/`)
- **OS-Independent Path Resolution:** Uses Python's `pathlib.Path` to resolve files relative to `main.py`, allowing reliable execution from any working directory.
- **Text File Reading & Metrics:** Safely reads UTF-8 notes (`sample_notes.txt`), counts characters, words, lines, and continuous non-empty paragraphs.
- **Interactive Keyword Search & Validation:** Case-insensitive frequency count rejecting empty/whitespace inputs.
- **Automated Report & Unit Tests:** Exports reports to `week-01/output/analysis_report.txt` and includes 20 `unittest` test cases in `tests/test_analyzer.py`.

### Week 2 – React Frontend Prototype (`frontend/`)
- **ChatGPT-Inspired Workspace:** Dark charcoal sidebar + white central workspace with emerald green accents.
- **Interactive Navigation & Welcome Screen:** **New Chat**, **My Conversations**, **My Study Materials**, **Recent Activity**, and 4 prompt suggestion cards.
- **Local File Picker & Responsive Layout:** Browser-local `.pdf`/`.txt` validation and mobile slide-out drawer.

### Week 3 – FastAPI Backend & React Integration (`backend/`)
- **REST API Endpoints:** `GET /`, `GET /documents`, `POST /documents` (`201 Created`), and `POST /chat`.
- **Pydantic Validation & CORS:** Validates non-empty titles, supported file types (`PDF`, `TXT`), and non-empty chat messages (`422`), with CORS configured for `http://localhost:5173`.
- **Frontend `fetch()` Integration:** Loads and adds documents from FastAPI and sends chat prompts to `/chat`.

### Week 4 – PostgreSQL Persistence & Live LLM Chat (`backend/database/`, `backend/main.py`, `frontend/`)
- **PostgreSQL 18 + Psycopg 3:** Connection pool (`psycopg_pool`) reading `DATABASE_URL` from `backend/.env`, `backend/database/schema.sql`, safe one-time seeding of sample materials, and parameterized SQL queries.
- **Full Document CRUD:** `GET /documents`, `GET /documents/{document_id}`, `POST /documents`, and `DELETE /documents/{document_id}` wired to React with database-generated IDs and delete confirmation.
- **Live LLM Q&A & File Text Extraction:** `POST /chat` connected to Groq/OpenAI (`openai` SDK) supporting general questions without attachments, follow-up conversation history, grounded summarization/Q&A from `backend/materials/` or uploaded `.pdf`/`.txt` files (`POST /extract-text`), and Markdown-formatted responses in `MessageBubble.jsx`.

### Week 5 – Generative AI & LLM Concepts (`docs/week-05-generative-ai-basics.md`)
- **Core Concepts & Responsible AI:** Explains AI, ML, GenAI, LLMs, prompts, tokens, context windows, hallucinations, bias, and data privacy.
- **Prompt & Practical Experiments:** Executed live prompt comparison and summarization/simplification/quiz generation experiments.

### Week 6 – Practical LLM Integration & Prompt Engineering (`week-06/`, `docs/week-06-llm.md`)
- **Official Groq SDK Summarizer:** Standalone `week-06/summarizer.py` using `groq==1.7.0` (`openai/gpt-oss-20b`) with system instructions, user prompts, `temperature`, `max_tokens`, and full error handling.
- **Three Live Prompt Experiments:** Compares General Summary, Three-Bullet Summary, and Beginner-Friendly Explanation on identical source notes.

---

## Planned Future Features (Weeks 7–8)

- **Extended Document Ingestion:** Server-side parsing for DOCX, PPTX, Markdown, and CSV formats.
- **Semantic Search & Vector Storage (FAISS):** Text chunking, embeddings, and FAISS similarity retrieval.
- **Full RAG Pipeline:** Retrieval-Augmented Generation with page/section citations.
- **Intelligent Quiz Generation & Analytics:** Multi-format diagnostic quizzes and student mastery dashboards.

---

## Project Structure

```text
ai-study-assistant/
├── .gitignore
├── README.md
├── backend/
│   ├── .env.example
│   ├── main.py
│   ├── requirements.txt
│   ├── database/
│   │   ├── __init__.py
│   │   ├── connection.py
│   │   └── schema.sql
│   └── materials/
│       ├── deep_learning.txt
│       ├── machine_learning.txt
│       └── python_notes.txt
├── docs/
│   ├── architecture.md
│   ├── project-proposal.md
│   ├── week-02-demo-guide.md
│   ├── week-02-frontend.md
│   ├── week-02-interview-preparation.md
│   ├── week-03-backend.md
│   ├── week-03-demo-guide.md
│   ├── week-03-interview-preparation.md
│   ├── week-05-generative-ai-basics.md
│   ├── week-06-llm.md
│   └── screenshots/
│       ├── desktop.png
│       ├── mobile.png
│       ├── swagger-ui.png
│       ├── week3-frontend.png
│       └── week4-frontend.png
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   │   ├── ChatInput.jsx
│   │   │   ├── ChatWindow.jsx
│   │   │   ├── DocumentPanel.jsx
│   │   │   ├── FilePicker.jsx
│   │   │   ├── MessageBubble.jsx
│   │   │   ├── Sidebar.jsx
│   │   │   ├── SuggestionCards.jsx
│   │   │   └── WelcomeScreen.jsx
│   │   ├── data/
│   │   │   ├── sampleConversations.js
│   │   │   └── sampleDocuments.js
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── styles.css
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── tests/
│   ├── __init__.py
│   └── test_analyzer.py
└── week-01/
    ├── main.py
    ├── sample_notes.txt
    └── output/
        └── analysis_report.txt
└── week-06/
    ├── .env.example
    ├── README.md
    ├── requirements.txt
    └── summarizer.py
```

---

## Prerequisites

- **Python 3.10+** installed on your system.
- **Git** installed for version control.
- Windows PowerShell, macOS Terminal, or Linux Bash.

---

## Setup Instructions

### 1. Clone the Repository
```powershell
git clone https://github.com/varshinik20/ai-study-assistant.git
cd "ai-study-assistant"
```

### 2. Python Virtual Environment Setup (Windows PowerShell)
Create and activate an isolated virtual environment:

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
```

> **Note on Dependencies:** The Week 1 Study Notes Analyzer utilizes standard Python libraries (`pathlib`, `unittest`, `os`, `sys`). No third-party packages are required for running Week 1. If a `requirements.txt` is added in subsequent weeks, install dependencies using `pip install -r requirements.txt`.

---

## How to Run the Application

### Option A: Running from the `week-01` Directory
```powershell
cd "D:\Study Notes Analyzer\week-01"
python main.py
```

### Option B: Running from the Project Root Directory
Because path handling is resolved relative to `main.py` via `pathlib.Path`, the script can be launched directly from the root workspace:

```powershell
cd "D:\Study Notes Analyzer"
python week-01/main.py
```

### Option C: Running from any Arbitrary Working Directory
You can invoke `main.py` using its absolute path from any location in your terminal:

```powershell
cd "C:\"
python "D:\Study Notes Analyzer\week-01\main.py"
```

The output report will always be safely written to `week-01/output/analysis_report.txt` relative to the script location.

---

## Sample Input and Expected Output

### Sample Input (`sample_notes.txt`)
```text
Python is a high-level programming language.

Python is widely used in Artificial Intelligence and Machine Learning.

Python supports functions, loops, variables and data structures.

Machine Learning helps computers learn patterns from data.

Artificial Intelligence enables machines to perform tasks that normally require human intelligence.
```

### Sample CLI Run
```text
===== STUDY NOTES =====
-----------------------
Python is a high-level programming language.

Python is widely used in Artificial Intelligence and Machine Learning.

Python supports functions, loops, variables and data structures.

Machine Learning helps computers learn patterns from data.

Artificial Intelligence enables machines to perform tasks that normally require human intelligence.

===== NOTES ANALYSIS =====
Total Characters: 343
Total Words: 44
Total Lines: 9
Total Paragraphs: 5

Enter a keyword to search:   
Please enter a valid keyword. Empty keywords are not allowed.

Enter a keyword to search: python
Keyword: python
Keyword Occurrences: 3

Report saved successfully to analysis_report.txt!
```

### Sample Output Report (`week-01/output/analysis_report.txt`)
```text
===== STUDY NOTES ANALYSIS =====

Characters: 343
Words: 44
Lines: 9
Paragraphs: 5

Keyword: python
Keyword Occurrences: 3
```

---

## Running Automated Tests

A dedicated test suite is located under `tests/` verifying file paths, keyword input validation, and paragraph counting edge cases:

```powershell
# From the project root
python -m unittest discover -s tests -p "test_*.py" -v
```

All tests execute inside isolated temporary directories to protect actual project files.

---

## Documentation Links

- [Project Proposal](./docs/project-proposal.md): Outlines the problem statement, measurable objectives, functional/non-functional requirements, and project roadmap.
- [System Architecture](./docs/architecture.md): Contains the system component design, data flow pipelines, technology stack, and Mermaid architecture diagram.
- [Week 2 Frontend Documentation](./docs/week-02-frontend.md): Detailed guide to the React + Vite frontend architecture, React concepts (`useState`, `useEffect`, props, state lifting), and testing results.
- [Week 2 Live Demo Guide](./docs/week-02-demo-guide.md): 5–7 minute demonstration script covering UI walkthrough, code architecture, and Git workflow.
- [Week 2 Interview & Mentor Preparation](./docs/week-02-interview-preparation.md): 24 Q&As grounded in the actual Week 2 React implementation.
- [Week 3 Backend Documentation](./docs/week-03-backend.md): FastAPI architecture, Pydantic validation, CORS, `fetch()` integration, and API testing results.
- [Week 3 Live Demo Guide](./docs/week-03-demo-guide.md): 5–7 minute demonstration script for the FastAPI backend and React integration.
- [Week 3 Interview & Mentor Preparation](./docs/week-03-interview-preparation.md): 25 Q&As grounded in the actual Week 3 FastAPI + React implementation.
- [Week 5 Generative AI Concepts](./docs/week-05-generative-ai-basics.md): GenAI/LLM terminology, prompt engineering comparison, practical experiments, and responsible AI.
- [Week 6 Practical LLM Integration](./docs/week-06-llm.md): Official Groq Python SDK integration, system vs. user prompts, temperature/tokens, and three live prompt experiments.

---

## Week 2 Progress – React Frontend Prototype

### Overview
In Week 2, the first working frontend prototype of **AI Study Material Assistant** was built using **React, JavaScript (JSX), Vite, and standard CSS**. It provides a ChatGPT-inspired light-theme study workspace with a dark charcoal sidebar, interactive prompt suggestion cards, study material search and selection, browser-local PDF/TXT file picking, and responsive desktop/mobile layouts.

### Frontend Technology Stack
- **UI Library:** React (Functional Components, Hooks `useState`)
- **Language:** JavaScript (ES Modules, JSX)
- **Build Tool:** Vite (`@vitejs/plugin-react`)
- **Styling:** Standard CSS (Flexbox, CSS Grid, Media Queries)

### Installation & Running the Frontend

```powershell
# Navigate to the frontend directory
cd frontend

# Install dependencies
npm install

# Start the Vite development server
npm run dev
```

Open `http://localhost:5173/` in your browser.

### Production Build

```powershell
cd frontend
npm run build
```

### Screenshots

#### Desktop View
![Desktop View](./docs/screenshots/desktop.png)

#### Mobile View
![Mobile View](./docs/screenshots/mobile.png)

### Week 2 Implementation Status
- **Status:** Completed (Frontend-only prototype; AI responses, backend API, and database persistence are planned for upcoming weeks).

---

## Week 3 Progress – FastAPI Backend & React Integration

### Overview
In Week 3, a Python **FastAPI** backend (`backend/main.py`) was implemented and connected to the React frontend via `fetch()`. It provides in-memory study document management (`GET /documents`, `POST /documents`), a temporary mock chat endpoint (`POST /chat`), Pydantic request validation, and explicit CORS configuration for the React dev server.

### Backend Technology Stack
- **Framework:** FastAPI (`0.162.5`)
- **ASGI Server:** Uvicorn (`0.54.0`)
- **Validation:** Pydantic (`2.14.4`)

### Backend Setup & Running (Windows PowerShell)

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn main:app --reload
```

- **Backend API:** `http://127.0.0.1:8000`
- **Swagger UI:** `http://127.0.0.1:8000/docs`

### Week 3 Screenshots

#### FastAPI Swagger UI
![FastAPI Swagger UI](./docs/screenshots/swagger-ui.png)

#### React Frontend Connected to FastAPI
![React Frontend with FastAPI Documents](./docs/screenshots/week3-frontend.png)

### Week 3 Implementation Status
- **Status:** Completed (Replaced by PostgreSQL persistence and live Groq LLM chat in Week 4).

---

## Week 4 – PostgreSQL Database Integration & Live AI Chat

### Overview
In Week 4, the in-memory `documents_store` list was replaced with **PostgreSQL 18** persistence using **Psycopg 3** (`psycopg[binary]`, `psycopg_pool`), and the `/chat` endpoint was upgraded to real LLM Q&A via Groq/OpenAI with support for general questions, follow-up history, and grounded study-material summarization.

### Database & Environment Configuration (`backend/.env`)
```env
GROQ_API_KEY=your_groq_api_key_here
GROQ_MODEL=openai/gpt-oss-20b
DATABASE_URL=postgresql://postgres:YOUR_PASSWORD@localhost:5432/ai_study_assistant
```

### API Endpoints
- `GET /` – Health check
- `GET /documents` – List all documents from PostgreSQL (`ORDER BY created_at DESC, id DESC`)
- `GET /documents/{document_id}` – Retrieve a single document by ID (`404` if missing)
- `POST /documents` – Insert a document into PostgreSQL (`201 Created`)
- `DELETE /documents/{document_id}` – Delete a document by ID (`404` if missing)
- `POST /extract-text` – Extract text from base64-encoded `.pdf` or `.txt` files
- `POST /chat` – Live LLM chat supporting general Q&A, conversation history, and optional document context

### Week 4 Screenshot
![React Frontend with PostgreSQL Documents](./docs/screenshots/week4-frontend.png)

---

## Week 5 – Introduction to Generative AI and LLM Concepts

- **Status:** Completed
- **Documentation:** [docs/week-05-generative-ai-basics.md](./docs/week-05-generative-ai-basics.md)
- **Highlights:** Covers core GenAI/LLM terminology, prompt engineering comparison, practical summarization/simplification/quiz experiments, responsible AI limitations, and project use cases.

---

## Week 6 – Practical LLM Integration & Prompt Engineering

- **Status:** Completed
- **Folder & Documentation:** [`week-06/`](./week-06/) | [docs/week-06-llm.md](./docs/week-06-llm.md)
- **Highlights:**
  - Standalone Python text summarizer (`week-06/summarizer.py`) using the official `groq` Python SDK (`openai/gpt-oss-20b`).
  - Demonstrates system instructions vs. user prompts, LLM request–response flow, `temperature`, `max_tokens`, and API error handling.
  - Compares three live prompt experiments (General Summary, Three-Bullet Summary, Beginner-Friendly Explanation).
