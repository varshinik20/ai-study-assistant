# Week 3 Live Demonstration Guide (5–7 Minutes)

Follow this sequence to demonstrate the **Week 3 FastAPI Backend & React Integration** to your mentor.

---

## 1. Introduce the Project (~20s)
- **What to click/show:** Show the project folder structure (`week-01/`, `frontend/`, `backend/`).
- **What to say:** *"This is the AI Study Material Assistant capstone project. Week 1 built the Python CLI notes analyzer, Week 2 built the React frontend, and Week 3 connects React to a Python FastAPI backend."*

## 2. Explain Why a Backend Is Needed (~20s)
- **What to click/show:** Keep the architecture in mind or point to `backend/main.py`.
- **What to say:** *"A React frontend runs in the browser and cannot safely store shared data, connect to databases, or call protected AI APIs. A backend centralizes validation, data management, and future AI orchestration."*

## 3. Show the FastAPI Application (`backend/main.py`) (~30s)
- **What to click/show:** Open `backend/main.py` in your editor and point to `app = FastAPI(...)`, `CORSMiddleware`, `DocumentCreate`, and `documents_store`.
- **What to say:** *"In `backend/main.py`, I created a FastAPI app with CORS middleware, Pydantic models for validation, and an in-memory Python list `documents_store` pre-loaded with three sample study materials."*

## 4. Open Swagger Documentation (~25s)
- **What to click/show:** Open `http://127.0.0.1:8000/docs` in the browser.
- **What to say:** *"FastAPI automatically generates interactive Swagger UI documentation from our Python type hints and Pydantic schemas, listing `GET /`, `GET /documents`, `POST /documents`, and `POST /chat`."*

## 5. Demonstrate `GET /documents` (~25s)
- **What to click/show:** Expand `GET /documents` in Swagger UI → click **Try it out** → click **Execute**.
- **What to say:** *"Executing `GET /documents` returns HTTP 200 OK with the JSON array of study documents stored in Python."*

## 6. Demonstrate `POST /documents` & Explain Pydantic Validation (~40s)
- **What to click/show:** Expand `POST /documents` → **Try it out** → submit `{"title": "Linear Algebra.pdf", "file_type": "PDF"}` (201 Created), then submit `{"title": "  ", "file_type": "DOCX"}` (422 Unprocessable Entity).
- **What to say:** *"Valid input returns HTTP 201 Created and adds the document to `documents_store`. When I send an empty title or unsupported file type, Pydantic's `@field_validator` rejects it and FastAPI automatically returns HTTP 422 with detailed validation errors."*

## 7. Demonstrate the React Frontend & Documents Fetched from FastAPI (~30s)
- **What to click/show:** Switch to `http://localhost:5173/` and point to the sidebar's **Uploaded Study Materials** list.
- **What to say:** *"When React loads, a `useEffect` hook in `App.jsx` calls `fetch('http://127.0.0.1:8000/documents')` and displays the live documents from FastAPI, including the one we just added in Swagger."*

## 8. Add a Document from React (~30s)
- **What to click/show:** In the sidebar's **Add Document** form, type `"Operating Systems Notes"`, select `TXT`, and click **Add Document**.
- **What to say:** *"Submitting this form sends a `POST /documents` JSON request via `fetch()`, waits for 201 Created, and refreshes the document list from FastAPI."*

## 9. Demonstrate Mock Chat (`POST /chat`) (~30s)
- **What to click/show:** Type `"Explain supervised learning"` in the chat composer and press `Enter`.
- **What to say:** *"The message is sent to `POST /chat` on FastAPI. FastAPI validates it with `ChatRequest` and returns a temporary mock reply so we can test end-to-end communication before connecting a real LLM."*

## 10. Explain `fetch()`, CORS, Status Codes & Error Handling (~45s)
- **What to click/show:** Briefly show `frontend/src/config/api.js` and `handleSendMessage` in `App.jsx`.
- **What to say:**
  - **`fetch()`:** *"We centralize `API_BASE_URL` in `src/config/api.js` and use `async/await` with `fetch()` plus loading and error states."*
  - **CORS:** *"Because React runs on port 5173 and FastAPI runs on port 8000, `CORSMiddleware` explicitly allows `http://localhost:5173` so the browser permits these cross-origin requests."*
  - **Status codes:** *"We use `200` for reads/chat, `201` for created documents, and `422` for validation failures, while `try/catch` handles network errors cleanly in the UI."*
