# Week 2 Frontend Documentation – AI Study Material Assistant

## 1. Week 2 Objective
The objective of Week 2 is to build the first working frontend prototype of the **AI Study Material Assistant** using **React, JavaScript (JSX), Vite, and standard CSS**. This milestone focuses on mastering core React fundamentals—component composition, props, `useState`, controlled inputs, array rendering with `map()` and `filter()`, conditional rendering, and responsive layout design—without introducing backend APIs, databases, authentication, or third-party UI libraries.

---

## 2. Application Architecture
The frontend lives inside the [`frontend/`](../frontend/) directory and follows a clean, unidirectional data-flow architecture:

```text
frontend/
├── public/
├── src/
│   ├── components/
│   │   ├── Sidebar.jsx
│   │   ├── ChatWindow.jsx
│   │   ├── WelcomeScreen.jsx
│   │   ├── MessageBubble.jsx
│   │   ├── ChatInput.jsx
│   │   ├── SuggestionCards.jsx
│   │   ├── DocumentPanel.jsx
│   │   └── FilePicker.jsx
│   ├── data/
│   │   ├── sampleDocuments.js
│   │   └── sampleConversations.js
│   ├── App.jsx
│   ├── main.jsx
│   └── styles.css
├── index.html
├── vite.config.js
└── package.json
```

`App.jsx` acts as the central state owner and coordinates communication between the dark charcoal navigation sidebar (`Sidebar`) and the white central study workspace (`ChatWindow`).

---

## 3. Component Responsibilities

| Component | Responsibility |
|---|---|
| [`App.jsx`](../frontend/src/App.jsx) | Holds shared application state (`activeSection`, `conversations`, `activeConversationId`, `messages`, `inputText`, `searchQuery`, `selectedDocument`, `selectedFile`, `isSidebarOpen`) and passes state + callbacks down via props. |
| [`Sidebar.jsx`](../frontend/src/components/Sidebar.jsx) | Renders the product logo and title, **New Chat** button, section navigation (**My Conversations**, **My Study Materials**, **Recent Activity**), conversation history list, `DocumentPanel`, and student profile footer. Behaves as a persistent panel on desktop and a slide-out drawer on mobile. |
| [`DocumentPanel.jsx`](../frontend/src/components/DocumentPanel.jsx) | Provides a controlled search input and filters sample study documents using `.filter()`, rendering each item with `.map()` and stable `key` props, and highlighting the selected document. |
| [`ChatWindow.jsx`](../frontend/src/components/ChatWindow.jsx) | Renders the workspace header (with mobile menu button and selected-document badge), conditionally displays `WelcomeScreen` or `MessageBubble` history, auto-scrolls to the newest message, and hosts `FilePicker` + `ChatInput`. |
| [`WelcomeScreen.jsx`](../frontend/src/components/WelcomeScreen.jsx) | Displays the `"What shall we study today?"` heading, description, active document/file context pills, and `SuggestionCards`. |
| [`SuggestionCards.jsx`](../frontend/src/components/SuggestionCards.jsx) | Renders the four study prompt cards (**Summarize Notes**, **Explain Concepts**, **Practice Questions**, **Find Information**). Clicking a card populates `ChatInput` without fabricating an AI reply. |
| [`MessageBubble.jsx`](../frontend/src/components/MessageBubble.jsx) | Renders individual user and assistant-notice messages with distinct visual styling, sender labels, and timestamps. |
| [`ChatInput.jsx`](../frontend/src/components/ChatInput.jsx) | Rounded multiline message composer supporting `Enter` to send, `Shift + Enter` for a newline, attachment toggle, and disabled send button when input is empty/whitespace. |
| [`FilePicker.jsx`](../frontend/src/components/FilePicker.jsx) | Browser-local file selector accepting only `.pdf` and `.txt` files, displaying filename and human-readable file size, validating unsupported formats, and allowing file clearing. |

---

## 4. React Concepts Implemented
1. **JSX:** Declarative UI markup combining HTML-like syntax with JavaScript expressions.
2. **Functional Components:** Every UI unit is implemented as a focused functional component.
3. **Props & Component Composition:** Parent components pass data and event callbacks down to reusable child components (`Sidebar` → `DocumentPanel`, `ChatWindow` → `WelcomeScreen` → `SuggestionCards`).
4. **JavaScript ES Modules:** Clean `import`/`export` separation across `src/components/` and `src/data/`.
5. **Arrays, `map()`, `filter()`, and Stable Keys:** Dynamic rendering of conversations, activities, suggestion cards, messages, and filtered study documents with unique, stable `key` props (`doc.id`, `msg.id`, `conv.id`, `item.id`).
6. **Conditional Rendering:** Switching between `WelcomeScreen` and message history, toggling sidebar sections, showing/hiding `FilePicker`, and displaying validation errors.
7. **`useState` Hook & Lifting State Up:** Managing interactive UI state in `App.jsx` and local UI toggles in `ChatWindow.jsx` / `FilePicker.jsx`.
8. **Controlled Inputs & Form Submission:** Binding `<input>` and `<textarea>` values to React state (`value` + `onChange`) and handling `onSubmit` / `onKeyDown`.

---

## 5. State Management Explanation
State is lifted to [`App.jsx`](../frontend/src/App.jsx) whenever multiple sibling components need access to it:
- `activeSection` controls which sidebar list (**My Conversations** or **Recent Activity**) is expanded alongside **Uploaded Study Materials**.
- `activeConversationId` and `messages` track the current chat session. Clicking **New Chat** resets `activeConversationId` to `null` and `messages` to `[]`, returning the user to the Welcome Screen.
- `inputText` is shared between `SuggestionCards` (which populates the prompt) and `ChatInput` (which edits and submits it).
- `searchQuery` and `selectedDocument` connect `DocumentPanel` in the sidebar with `WelcomeScreen` and the workspace header chip.
- `selectedFile` connects `FilePicker` with `WelcomeScreen` and the attachment button state.
- `isSidebarOpen` controls the mobile/tablet slide-over drawer.

---

## 6. User Interactions
- **New Chat:** Clears active conversation and returns to `"What shall we study today?"`.
- **Sidebar Navigation:** Switches between **My Conversations**, **My Study Materials**, and **Recent Activity**; clicking a conversation loads its messages.
- **Suggestion Cards:** Clicking any of the four cards fills the message composer with a relevant study prompt.
- **Message Submission:** Submitting a non-empty message appends the user message with a timestamp plus an honest prototype notice explaining that AI integration is planned for a future milestone. Empty or whitespace-only submissions are blocked.
- **Document Search & Selection:** Typing in the sidebar search box filters documents in real time; clicking a document toggles its selection and displays it in the workspace header.

---

## 7. File Selection Implementation
[`FilePicker.jsx`](../frontend/src/components/FilePicker.jsx) uses a labelled `<input type="file" accept=".pdf,.txt,application/pdf,text/plain" />`:
- Validates both file extension (`.pdf`, `.txt`) and MIME type (`application/pdf`, `text/plain`).
- Rejects unsupported files with an accessible `role="alert"` error message and resets the input.
- Formats byte sizes into `B`, `KB`, or `MB`.
- Provides a **Clear** button to remove the selected file.
- Operates strictly in browser memory—no files are uploaded or persisted to a server.

---

## 8. Responsive Design Decisions
- **Desktop (`> 900px`):** Flex layout with a persistent `296px` dark charcoal sidebar and a fluid light-theme workspace.
- **Tablet & Mobile (`<= 900px` and `<= 640px`):**
  - Sidebar transitions into an off-canvas slide-over drawer with a backdrop overlay and hamburger toggle in the workspace header.
  - Suggestion cards collapse from a 2-column CSS Grid to a single column (`1fr`).
  - `min-width: 0` on flex children (`.chat-workspace`, `.composer-textarea`) prevents horizontal overflow on narrow mobile viewports.

---

## 9. Frontend-Only Limitations
- No backend server, database persistence, or user authentication.
- Conversations and newly sent messages exist in React memory for the current browser session only.
- No real AI/LLM API calls or server-side PDF/TXT parsing are connected yet; submitted prompts receive a clear prototype notice rather than fabricated AI answers.

---

## 10. Testing Results
- **Production Build:** `npm run build` (`vite build`) completed cleanly in `146ms` (`26 modules transformed`, 0 errors).
- **Dev Server & Browser Verification:** Verified live rendering on `http://localhost:5173/` across desktop (`1440x900`) and mobile (`500x844`) viewports with genuine screenshots saved in [`docs/screenshots/`](./screenshots/).
- **Week 1 Regression Check:** All Week 1 Python files (`week-01/`) and unit tests (`tests/`) remain untouched.

---

## 11. Issues Encountered and Resolutions
1. **Vite Template Scaffolding:** `npm create vite@latest -- --template react` with `create-vite@9.4.0` initially scaffolded a vanilla TypeScript template. Resolved by removing TypeScript files, installing `react`, `react-dom`, and `@vitejs/plugin-react`, adding `vite.config.js`, and configuring `index.html` for `/src/main.jsx`.
2. **Mobile Horizontal Overflow:** Initial mobile screenshot (`390x844`) showed right-edge clipping because `.composer-textarea` inside a flex container lacked `min-width: 0`. Resolved by adding `min-width: 0; width: 100%;` to `.composer-textarea`, `.chat-composer`, and `.chat-workspace`, and verified clean mobile rendering.
