# Week 3 Backend Documentation – AI Study Material Assistant

## 1. Week 3 Objective
The objective of Week 3 is to build a **Python + FastAPI** backend for the **AI Study Material Assistant** and connect it to the existing Week 2 React frontend using `fetch()`. This milestone introduces client-server architecture, RESTful APIs, Pydantic request validation, HTTP status codes, CORS configuration, and asynchronous frontend-backend communication without adding a database, authentication, or real AI models.

---

## 2. Client-Server Architecture
- **Client (Frontend):** The React + Vite application (`http://localhost:5173`) running in the user's browser. It renders the UI, captures user input, and sends HTTP requests via `fetch()`.
- **Server (Backend):** The FastAPI + Uvicorn server (`http://127.0.0.1:8000`) running in Python. It validates incoming JSON payloads, manages the in-memory `documents_store` list, and returns structured JSON responses.
- **Request Flow:**
  `React UI → fetch() → FastAPI Endpoint → Pydantic Validation & Python Logic → JSON Response → React useState Update → UI Re-render`

---

## 3. REST API & HTTP Methods
REST (Representational State Transfer) organizes backend functionality around resources (like `/documents`) and standard HTTP methods:
- **`GET`** – Retrieve data without modifying server state (`GET /`, `GET /documents`).
- **`POST`** – Send data to create a resource or trigger an action (`POST /documents`, `POST /chat`).
- **`PUT` / `PATCH`** – Update or partially update an existing resource (not needed in Week 3).
- **`DELETE`** – Remove a resource (not needed in Week 3).

---

## 4. JSON Request & Response
JSON (JavaScript Object Notation) is the lightweight text format used to exchange data between React and FastAPI:
- React converts JavaScript objects to JSON strings using `JSON.stringify({ title, file_type })`.
- FastAPI automatically parses incoming JSON into Pydantic models and serializes Python dicts/lists back into JSON responses.

---

## 5. FastAPI Structure
```text
backend/
├── .venv/               # Isolated Python virtual environment (ignored by Git)
├── main.py              # FastAPI app, CORS, Pydantic models, endpoints, in-memory list
└── requirements.txt     # Pinned Python dependencies (fastapi, uvicorn, pydantic)
```

- **Uvicorn:** The ASGI web server that runs `main:app`, listens on `127.0.0.1:8000`, and forwards HTTP requests to FastAPI.
- **Swagger UI (`/docs`):** FastAPI automatically generates interactive OpenAPI documentation at `http://127.0.0.1:8000/docs` from our Python type hints and Pydantic models.

---

## 6. Pydantic Validation
[`backend/main.py`](../backend/main.py) defines Pydantic `BaseModel` classes (`DocumentCreate`, `ChatRequest`) with `@field_validator` rules:
- `DocumentCreate`: Trims `title` and raises `ValueError` if empty/whitespace; normalizes `file_type` and allows only `"PDF"` or `"TXT"`.
- `ChatRequest`: Trims `message` and raises `ValueError` if empty/whitespace.
When validation fails, FastAPI automatically returns **`422 Unprocessable Entity`** with a structured JSON error detail.

---

## 7. API Endpoint Documentation

| Method | Endpoint | Status | Purpose |
|---|---|---|---|
| `GET` | `/` | `200 OK` | Health check returning `{"message": "API is running."}` |
| `GET` | `/documents` | `200 OK` | Returns all documents in `documents_store` |
| `POST` | `/documents` | `201 Created` | Validates `DocumentCreate`, assigns next `id`, appends to `documents_store`, returns created item |
| `POST` | `/chat` | `200 OK` | Validates `ChatRequest` and returns a fixed temporary mock reply |

---

## 8. HTTP Status Codes & Error Handling
- **`200 OK`:** Successful `GET` or `POST /chat` request.
- **`201 Created`:** New document successfully created via `POST /documents`.
- **`400 Bad Request`:** Malformed client request (e.g., invalid JSON syntax).
- **`404 Not Found`:** Requested route does not exist.
- **`422 Unprocessable Entity`:** Pydantic validation failed (e.g., empty title, unsupported `file_type`, empty chat message).
- **`500 Internal Server Error`:** Unhandled server-side exception.

---

## 9. CORS Configuration
Cross-Origin Resource Sharing (CORS) controls whether a browser allows `http://localhost:5173` (React) to call `http://127.0.0.1:8000` (FastAPI). In `backend/main.py`, `CORSMiddleware` explicitly allows only `["http://localhost:5173", "http://127.0.0.1:5173"]` rather than an unrestricted wildcard `["*"]`.

---

## 10. React `fetch()` Integration
- Base URL centralized in [`frontend/src/config/api.js`](../frontend/src/config/api.js) (`http://127.0.0.1:8000`).
- **Fetch Documents:** `useEffect` in [`App.jsx`](../frontend/src/App.jsx) calls `fetchDocuments()` on mount with loading (`isDocumentsLoading`) and error (`documentsError` + Retry button) states.
- **Add Document:** `DocumentPanel.jsx` submits title and `PDF`/`TXT` type to `POST /documents` via `handleAddDocument`, then refreshes the list from FastAPI.
- **Mock Chat:** `handleSendMessage()` posts to `POST /chat` with loading (`isChatLoading`) and error (`chatError`) states and displays the mock reply clearly prefixed with `[Temporary Mock Reply]`.

---

## 11. Setup Instructions

### Backend Setup (Windows PowerShell)
```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn main:app --reload
```
- Backend URL: `http://127.0.0.1:8000`
- Swagger UI: `http://127.0.0.1:8000/docs`

### Frontend Setup (Second Terminal)
```powershell
cd frontend
npm install
npm run dev
```
- Frontend URL: `http://localhost:5173`

---

## 12. Testing Results
- **Backend Endpoints:** Verified `GET /` (`200`), `GET /docs` (`200`), `GET /documents` (`200`), `POST /documents` valid (`201`), `POST /documents` empty title (`422`), `POST /documents` invalid `file_type` (`422`), `POST /chat` valid (`200`), `POST /chat` empty message (`422`), and CORS `OPTIONS` preflight (`200` with `access-control-allow-origin: http://localhost:5173`).
- **Frontend Production Build:** `npm run build` completed in `446ms` (`27 modules transformed`, 0 errors).

---

## 13. Limitations
- In-memory storage (`documents_store` Python list) resets whenever the FastAPI server restarts.
- No database persistence, authentication, server-side file parsing, or real LLM integration yet.

---

## 14. Screenshots

### FastAPI Swagger UI
![FastAPI Swagger UI](./screenshots/swagger-ui.png)

### React Frontend Connected to FastAPI
![React Frontend with FastAPI Documents](./screenshots/week3-frontend.png)
