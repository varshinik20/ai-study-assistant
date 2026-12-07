# Week 2 Interview & Mentor Preparation Q&A

All answers below are grounded directly in the Week 2 implementation of **AI Study Material Assistant**.

---

### 1. Why React?
React lets us build the UI as small, reusable components (`Sidebar`, `ChatWindow`, `DocumentPanel`, etc.) and automatically updates the DOM whenever state changes—such as adding a chat message or filtering study materials—without manual DOM manipulation.

### 2. What is Vite?
Vite is a modern frontend build tool and development server. During development (`npm run dev`), it serves ES modules instantly with fast Hot Module Replacement (HMR). For production (`npm run build`), it bundles our JSX and CSS into optimized static assets in `frontend/dist/`.

### 3. What is JSX?
JSX (JavaScript XML) is a syntax extension that lets us write HTML-like markup directly inside JavaScript functions—for example, returning `<section className="welcome-screen">...</section>` from `WelcomeScreen.jsx`.

### 4. What are functional components?
Functional components are plain JavaScript functions that accept `props` and return JSX. Every component in `frontend/src/components/` (such as `MessageBubble.jsx` and `SuggestionCards.jsx`) is a functional component.

### 5. What are props?
Props (properties) are read-only inputs passed from a parent component to a child component. For example, `App.jsx` passes `documents`, `searchQuery`, and `onSelectDocument` down to `Sidebar.jsx`, which passes them to `DocumentPanel.jsx`.

### 6. What is `useState`?
`useState` is a React hook that adds local reactive state to a functional component. For example, in `App.jsx`:
```jsx
const [inputText, setInputText] = useState('');
```
`inputText` holds the current composer text, and `setInputText` updates it and triggers a re-render.

### 7. What is `useEffect`?
`useEffect` lets a component perform side effects after React renders the DOM. In `ChatWindow.jsx`, we use `useEffect` to smoothly scroll `messagesEndRef` into view whenever new messages are added.

### 8. What is the dependency array?
The second argument to `useEffect` (e.g., `[messages]` in `ChatWindow.jsx`) tells React when to re-run the effect. Because `[messages]` is specified, the scroll effect runs only when `messages` changes—not on every keystroke in `inputText`.

### 9. What is component re-rendering?
Re-rendering is React calling a component function again to compute updated JSX when its state or props change. For instance, typing in `DocumentPanel`'s search box calls `setSearchQuery`, which re-renders `DocumentPanel` with the newly filtered document list.

### 10. What is conditional rendering?
Conditional rendering displays different UI based on state. In `ChatWindow.jsx`, `{messages.length === 0 ? <WelcomeScreen ... /> : <div className="messages-container">...</div>}` switches between the Welcome Screen and the message log.

### 11. What is `map()`?
`Array.prototype.map()` transforms an array of data into an array of JSX elements. We use `map()` in `SuggestionCards.jsx`, `DocumentPanel.jsx`, `Sidebar.jsx`, and `ChatWindow.jsx` to render cards, documents, conversations, and messages.

### 12. What is `filter()`?
`Array.prototype.filter()` creates a new array containing only elements that match a condition. In `DocumentPanel.jsx`, `documents.filter(...)` returns only the documents whose `name` or `type` matches `searchQuery`.

### 13. Why are React keys important?
Keys (like `key={doc.id}` or `key={msg.id}`) uniquely identify items in a list across renders so React can update, reorder, or remove the right DOM nodes efficiently without bugs.

### 14. What are controlled inputs?
A controlled input has its value driven by React state (`value={inputText}`) and updates state via `onChange`. Both the chat `<textarea>` in `ChatInput.jsx` and the search `<input>` in `DocumentPanel.jsx` are controlled inputs.

### 15. What is lifting state up?
Lifting state up means moving shared state to the closest common ancestor of the components that need it. We lifted `inputText`, `selectedDocument`, `selectedFile`, and `messages` to `App.jsx` so `Sidebar`, `SuggestionCards`, `FilePicker`, and `ChatInput` stay synchronized.

### 16. How do components communicate?
Parent components pass data down via props, and child components notify parents of user actions by calling callback props (like `onSelectSuggestion` or `onSendMessage`).

### 17. Why did we choose this chat interface?
A ChatGPT-inspired layout with a dark sidebar and clean white workspace keeps the student focused on their study materials and questions while making navigation, document selection, and prompt input immediately familiar.

### 18. Why did we use local sample data?
Using `sampleDocuments.js` and `sampleConversations.js` lets us build and test realistic UI flows (search, selection, conversation switching) in Week 2 without needing a backend server or database yet.

### 19. Why is AI integration not included in Week 2?
Week 2 focuses strictly on React fundamentals and UI/UX structure. Backend APIs (FastAPI), vector search (FAISS), and LLM integration are planned for later weeks, so the app displays an honest prototype notice instead of faking AI replies.

### 20. What is a production build?
Running `npm run build` compiles and minifies the React source code and CSS into static files in `frontend/dist/` that are optimized for fast loading in production.

### 21. What is a Git branch?
A Git branch is an isolated line of development. Creating `feature/week-2-react-frontend` let us build the entire React frontend without risking or breaking the working Week 1 Python code on `main`.

### 22. What is a Pull Request?
A Pull Request (PR) is a GitHub request to merge changes from a feature branch (`feature/week-2-react-frontend`) into a target branch (`main`), enabling code review and verification before merging.

### 23. What is the difference between `git pull` and a Pull Request?
`git pull` is a local Git command that fetches and merges remote commits into your current local branch. A Pull Request is a GitHub collaboration workflow for reviewing and approving changes before merging them on the remote repository.

### 24. Why should we review code before merging?
Code review catches bugs, unused code, styling/responsiveness regressions (like our mobile horizontal overflow fix), and scope creep before changes become part of `main`.
