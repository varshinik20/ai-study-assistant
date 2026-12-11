# Week 3 Interview & Mentor Preparation Q&A

All answers below are grounded in the actual Week 3 implementation in `backend/main.py` and `frontend/src/`.

---

1. **What is client-server architecture?**
   A model where the client (our React app on port `5173`) handles the user interface and sends requests over HTTP to the server (our FastAPI app on port `8000`), which processes logic and returns JSON responses.

2. **What is a REST API?**
   REST (Representational State Transfer) is an architectural style using standard HTTP methods (`GET`, `POST`) and resource URLs (like `/documents`) to exchange stateless JSON data.

3. **How does an HTTP request and response work?**
   The client sends a request containing a method (`POST`), URL (`/documents`), headers (`Content-Type: application/json`), and optional JSON body. FastAPI processes it and returns a status code (`201`), headers, and a JSON response body.

4. **What is the difference between `GET` and `POST`?**
   `GET` retrieves data without changing server state (e.g., `GET /documents`). `POST` sends data in a request body to create a resource (`POST /documents`) or submit a payload (`POST /chat`).

5. **What is the difference between `PUT` and `PATCH`?**
   `PUT` replaces an entire existing resource, whereas `PATCH` applies a partial update to specific fields. Neither is needed in Week 3.

6. **What is `DELETE`?**
   `DELETE` removes a specific resource from the server. It is not required in Week 3's scope.

7. **What is JSON?**
   JSON (JavaScript Object Notation) is a lightweight key-value text format (`{"title": "Python Notes.txt", "file_type": "TXT"}`) used for communication between React (`JSON.stringify` / `response.json()`) and FastAPI.

8. **What is FastAPI?**
   FastAPI is a modern, high-performance Python web framework that uses Python type hints and Pydantic to validate requests, serialize JSON, and auto-generate OpenAPI/Swagger docs.

9. **What is Uvicorn?**
   Uvicorn is an ASGI (Asynchronous Server Gateway Interface) server that runs `main:app`, listens on `127.0.0.1:8000`, and passes HTTP requests to FastAPI.

10. **How does API routing work in FastAPI?**
    Decorators like `@app.get("/documents")` and `@app.post("/chat")` bind HTTP methods and URL paths to Python handler functions.

11. **What is Pydantic?**
    Pydantic is a Python data validation library used in `backend/main.py` (`DocumentCreate`, `DocumentItem`, `ChatRequest`, `ChatResponse`) to enforce field types and custom rules.

12. **How does request validation work in our backend?**
    `@field_validator("title")` and `@field_validator("file_type")` in `DocumentCreate` reject empty titles and unsupported file types (`DOCX`), causing FastAPI to return HTTP `422`.

13. **What are the key HTTP status codes used in Week 3?**
    `200 OK` (successful `GET` / `POST /chat`), `201 Created` (`POST /documents`), `400 Bad Request`, `404 Not Found`, `422 Unprocessable Entity` (Pydantic validation failure), and `500 Internal Server Error`.

14. **What is the difference between validation errors (`422`) and server errors (`500`)?**
    A `422` means the client sent invalid input (e.g., empty message), whereas a `500` means an unexpected bug or crash occurred on the server.

15. **What is CORS and why did we configure it?**
    Cross-Origin Resource Sharing (CORS) is a browser security policy. Because React (`localhost:5173`) and FastAPI (`127.0.0.1:8000`) use different ports, `CORSMiddleware` explicitly allows `http://localhost:5173` and `http://127.0.0.1:5173`.

16. **Why avoid `allow_origins=["*"]` in production?**
    Wildcard `*` allows any website to make requests to your API; restricting `ALLOWED_ORIGINS` to known frontend URLs is much safer.

17. **What is `fetch()`?**
    `fetch()` is the built-in browser JavaScript API used in `App.jsx` to make asynchronous HTTP requests to `${API_BASE_URL}/documents` and `${API_BASE_URL}/chat`.

18. **How do `async` and `await` work with `fetch()`?**
    `async` marks functions like `fetchDocuments` and `handleSendMessage` as asynchronous, and `await` pauses execution cleanly until the `fetch()` Promise and `response.json()` resolve.

19. **Why do we centralize `API_BASE_URL` in `frontend/src/config/api.js`?**
    Keeping `'http://127.0.0.1:8000'` in one file makes it easy to change the backend URL later (for deployment or staging) without editing multiple components.

20. **How are loading and error states handled in React?**
    `App.jsx` tracks `isDocumentsLoading`, `documentsError`, `isAddingDocument`, `addDocumentError`, `isChatLoading`, and `chatError` with `useState`, so `DocumentPanel` and `ChatWindow` show clear feedback and a Retry button when needed.

21. **Where are documents stored in Week 3, and what is the limitation?**
    They are stored in `documents_store` (a Python `list` in `backend/main.py`). Because it is in-memory, any newly added documents reset when Uvicorn restarts.

22. **Why does `POST /chat` return a mock response?**
    Week 3 focuses on backend API fundamentals and React-to-FastAPI integration. Real LLM/RAG integration is reserved for future weeks, so `POST /chat` returns an honest fixed mock reply.

23. **How does `DocumentPanel` update after adding a new document?**
    `handleAddDocument` sends `POST /documents`, and on success calls `await fetchDocuments()` to re-fetch the latest list from FastAPI and update `documents` state.

24. **Why does FastAPI provide `/docs` automatically?**
    FastAPI inspects route decorators and Pydantic models (`DocumentCreate`, `ChatRequest`) to generate an OpenAPI schema, which Swagger UI renders interactively at `/docs`.

25. **Why did we keep Week 1 and Week 2 code preserved?**
    Each week builds incrementally on a separate feature branch (`feature/week-3-fastapi`), ensuring earlier milestones (`week-01/` CLI + tests and Week 2 UI components) remain intact.
