# Week 2 Frontend Documentation – AI Study Material Assistant

## 1. Week 2 Objective
The objective of Week 2 is to build the first working frontend prototype of the **AI Study Material Assistant** using **React, JavaScript (JSX), Vite, and standard CSS**. This milestone focuses on mastering core React fundamentals—functional components, props, `useState`, `useEffect`, controlled inputs, array rendering with `map()` and `filter()`, conditional rendering, and responsive layout design—without introducing backend APIs, databases, authentication, or third-party UI libraries.

---

## 2. Technology Stack
- **UI Library:** React 19 (Functional Components, `useState`, `useEffect`, `useRef`)
- **Language:** JavaScript (ES Modules, JSX)
- **Build Tool:** Vite 8 (`@vitejs/plugin-react`)
- **Styling:** Standard CSS (Flexbox, CSS Grid, Media Queries, CSS Custom Properties)

---

## 3. Application Features
- **ChatGPT-Inspired Light Workspace:** Dark charcoal sidebar paired with a white central study workspace and emerald green accents.
- **Sidebar Navigation:** Switch between **My Conversations**, **My Study Materials**, and **Recent Activity**, or click **+ New Chat** to reset the active session.
- **Welcome Screen & Prompt Suggestions:** Displays `"What shall we study today?"` with four suggestion cards (**Summarize Notes**, **Explain Concepts**, **Practice Questions**, **Find Information**) that populate the composer without fabricating AI replies.
- **Chat Message Interface:** Renders user messages and honest prototype notices with sender labels, timestamps, and automatic scrolling to the latest message.
- **Multiline Composer:** Supports `Enter` to send, `Shift + Enter` for a newline, and disables sending when input is empty or whitespace-only.
- **Study Materials Search & Selection:** Filters sample documents (`Machine Learning.pdf`, `Deep Learning.pdf`, `Python Notes.txt`) in real time and highlights the active selection in both the sidebar and workspace header.
- **Browser-Local File Picker:** Accepts `.pdf` and `.txt` files only, displays filename and human-readable size (`B`, `KB`, `MB`), validates unsupported file types, and allows clearing the selection.

---

## 4. Frontend Architecture & Folder Structure
The frontend lives inside [`frontend/`](../frontend/) and follows unidirectional data flow, with [`App.jsx`](../frontend/src/App.jsx) acting as the shared state owner:

```text
frontend/
├── public/
│   ├── favicon.svg
│   └── icons.svg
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
├── package.json
└── vite.config.js
```

---

## 5. Component Responsibilities

| Component | Responsibility |
|---|---|
| [`App.jsx`](../frontend/src/App.jsx) | Owns shared application state and coordinates data/callbacks between `Sidebar` and `ChatWindow`. |
| [`Sidebar.jsx`](../frontend/src/components/Sidebar.jsx) | Renders branding, **New Chat** button, section navigation, conversation history, `DocumentPanel`, and student profile footer. |
| [`DocumentPanel.jsx`](../frontend/src/components/DocumentPanel.jsx) | Controlled search input + `.filter()` + `.map()` rendering of study materials with selection highlighting. |
| [`ChatWindow.jsx`](../frontend/src/components/ChatWindow.jsx) | Workspace header, conditional rendering of `WelcomeScreen` vs. `MessageBubble` log, auto-scroll `useEffect`, `FilePicker` toggle, and `ChatInput`. |
| [`WelcomeScreen.jsx`](../frontend/src/components/WelcomeScreen.jsx) | Renders `"What shall we study today?"`, active document/file pills, and `SuggestionCards`. |
| [`SuggestionCards.jsx`](../frontend/src/components/SuggestionCards.jsx) | Maps `suggestionCardsData` into 4 clickable prompt cards. |
| [`MessageBubble.jsx`](../frontend/src/components/MessageBubble.jsx) | Displays individual user or assistant-notice messages with avatar, sender name, timestamp, and text. |
| [`ChatInput.jsx`](../frontend/src/components/ChatInput.jsx) | Controlled multiline `<textarea>`, attachment toggle button, and form submit / `Enter` key handling. |
| [`FilePicker.jsx`](../frontend/src/components/FilePicker.jsx) | Browser-local `.pdf`/`.txt` input with extension/MIME validation, human-readable size formatting, and clear button. |

---

## 6. Props Explanation
Data flows down from parent components to child components, while user actions flow back up through callback props:

- **`App.jsx` → `Sidebar.jsx`:**
  - Data props: `isOpen`, `activeSection`, `conversations`, `activeConversationId`, `documents`, `searchQuery`, `selectedDocument`, `activities`.
  - Callback props: `onClose`, `onSelectSection`, `onNewChat`, `onSelectConversation`, `onSearchChange`, `onSelectDocument`.
- **`Sidebar.jsx` → `DocumentPanel.jsx`:**
  - Passes `documents`, `searchQuery`, `onSearchChange`, `selectedDocument`, `onSelectDocument`.
- **`App.jsx` → `ChatWindow.jsx`:**
  - Data props: `conversationTitle`, `messages`, `suggestions`, `inputText`, `selectedDocument`, `selectedFile`.
  - Callback props: `onOpenSidebar`, `onInputChange`, `onSendMessage`, `onSelectSuggestion`, `onClearDocument`, `onSelectFile`, `onClearFile`.
- **`ChatWindow.jsx` → `WelcomeScreen.jsx` → `SuggestionCards.jsx`:**
  - Passes `suggestions` and `onSelectSuggestion` so clicking a card updates `inputText` in `App.jsx`.
- **`ChatWindow.jsx` → `ChatInput.jsx`:**
  - Passes `inputText`, `onInputChange`, `onSendMessage`, `isFilePickerOpen`, `onToggleFilePicker`, `hasSelectedFile`.
- **`ChatWindow.jsx` → `FilePicker.jsx`:**
  - Passes `selectedFile`, `onSelectFile`, `onClearFile`.

---

## 7. `useState` Explanation
Every interactive state variable in the application is managed with `useState`:

| State Variable | Owner | Purpose | Components Depending on It |
|---|---|---|---|
| `activeSection` | `App.jsx` | Tracks `'conversations'`, `'materials'`, or `'activity'` in the sidebar. | `Sidebar` |
| `conversations` | `App.jsx` | Stores the list of sample and newly created conversations. | `Sidebar`, `App` |
| `activeConversationId` | `App.jsx` | Tracks the selected conversation (`null` for a new chat). | `Sidebar`, `ChatWindow` |
| `messages` | `App.jsx` | Holds the active conversation's message array. | `ChatWindow`, `WelcomeScreen`, `MessageBubble` |
| `inputText` | `App.jsx` | Controlled value of the chat composer `<textarea>`. | `ChatInput`, `SuggestionCards` |
| `searchQuery` | `App.jsx` | Controlled value of the study material search input. | `DocumentPanel` |
| `selectedDocument` | `App.jsx` | Currently selected sample document object or `null`. | `DocumentPanel`, `ChatWindow`, `WelcomeScreen` |
| `selectedFile` | `App.jsx` | Metadata (`name`, `size`, `formattedSize`, `type`) of the local file. | `FilePicker`, `ChatWindow`, `WelcomeScreen`, `ChatInput` |
| `isSidebarOpen` | `App.jsx` | Controls mobile/tablet drawer visibility. | `Sidebar`, `ChatWindow` |
| `isFilePickerOpen` | `ChatWindow.jsx` | Local UI toggle for expanding/collapsing `FilePicker`. | `ChatWindow`, `ChatInput` |
| `errorMessage`, `inputKey` | `FilePicker.jsx` | Validation error text and input reset key after clearing/rejecting files. | `FilePicker` |

Calling any state setter (e.g., `setMessages`, `setInputText`, `setSearchQuery`) schedules a React re-render of the owning component and its affected children.

---

## 8. `useEffect` Explanation (Actual Code)
The application uses a single `useEffect` hook in [`ChatWindow.jsx`](../frontend/src/components/ChatWindow.jsx):

```jsx
const messagesEndRef = useRef(null);

useEffect(() => {
  if (messages.length > 0 && messagesEndRef.current) {
    messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
  }
}, [messages]);
```

- **Side Effect Handled:** Smoothly scrolls the chat log container to the bottom (`messagesEndRef`) so the newest message is always visible.
- **Why It Is Necessary:** DOM scrolling is an imperative browser side effect that must run *after* React commits the updated `messages` list to the DOM.
- **Dependency Array (`[messages]`):** Ensures the effect runs after initial mount and whenever `messages` changes (such as sending a message or switching conversations), rather than on unrelated keystrokes in `inputText`.
- **Cleanup:** No cleanup function is needed because `scrollIntoView` is a one-time DOM call with no subscriptions, timers, or event listeners.

---

## 9. State Management Across Components
State is **lifted up** to `App.jsx` whenever sibling components need to stay synchronized:
- **Suggestion Cards → Chat Composer:** Clicking a card in `SuggestionCards` calls `onSelectSuggestion(prompt)` → `setInputText(prompt)` in `App.jsx` → updates the controlled `value` in `ChatInput`.
- **Document Selection → Workspace Header:** Clicking a document in `DocumentPanel` calls `handleSelectDocument(doc)` in `App.jsx` → updates `selectedDocument` → renders the active document chip in `ChatWindow` and `WelcomeScreen`.
- **Message Submission:** Submitting `ChatInput` triggers `handleSendMessage()` in `App.jsx`, which appends both the user message and the prototype notice immutably (`[...messages, userMessage, noticeMessage]`) and updates `conversations`.

---

## 10. Local File Selection Implementation
[`FilePicker.jsx`](../frontend/src/components/FilePicker.jsx) uses a labelled `<input type="file" accept=".pdf,.txt,application/pdf,text/plain" />`:
- Validates both file extension (`.pdf`, `.txt`) and MIME type (`application/pdf`, `text/plain`).
- Rejects unsupported files with an accessible `role="alert"` error message and resets the input.
- Formats byte sizes into `B`, `KB`, or `MB`.
- Provides a **Clear** button to remove the selected file.
- Operates strictly in browser memory—no files are uploaded or persisted to a server.

---

## 11. Responsive Design Decisions
- **Desktop (`> 900px`):** Flex layout with a persistent `296px` dark charcoal sidebar and a fluid light-theme workspace.
- **Tablet & Mobile (`<= 900px` and `<= 640px`):**
  - Sidebar transitions into an off-canvas slide-over drawer with a backdrop overlay and hamburger toggle in the workspace header.
  - Suggestion cards collapse from a 2-column CSS Grid to a single column (`1fr`).
  - `min-width: 0` on flex children (`.chat-workspace`, `.composer-textarea`) prevents horizontal overflow on narrow mobile viewports.

---

## 12. Local Setup, Dev Server & Production Build

```powershell
# 1. Navigate to the frontend directory
cd frontend

# 2. Install dependencies
npm install

# 3. Start the Vite development server (http://localhost:5173/)
npm run dev

# 4. Build for production (outputs to frontend/dist/)
npm run build
```

---

## 13. Testing Performed & Known Limitations
- **Production Build:** `npm run build` (`vite build`) completed cleanly in `454ms` (`26 modules transformed`, 0 errors), generating `dist/index.html`, `dist/assets/index-*.css`, and `dist/assets/index-*.js`.
- **Dev Server Verification:** Verified Vite dev server serves `http://localhost:5173/` with HTTP `200`.
- **Screenshots:** Genuine desktop (`1440x900`) and mobile (`500x844`) screenshots captured in [`docs/screenshots/`](./screenshots/).
- **Week 1 Preservation:** All Week 1 Python files (`week-01/`) and unit tests (`tests/`) remain untouched.
- **Known Limitations:** Frontend-only prototype; no backend server, database persistence, authentication, or real AI/LLM responses yet.

---

## 14. Screenshots

### Desktop View
![Desktop View](./screenshots/desktop.png)

### Mobile View
![Mobile View](./screenshots/mobile.png)
