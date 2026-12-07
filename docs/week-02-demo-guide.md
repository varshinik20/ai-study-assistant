# Week 2 Live Demonstration Guide (5–7 Minutes)

This step-by-step script guides you through demonstrating the **Week 2 React Frontend** of **AI Study Material Assistant** to your mentor.

---

## Step 1: Introduce the AI Study Material Assistant (~20s)
- **What to show:** The full browser window at `http://localhost:5173/` (desktop view).
- **What to say:** *"This is the AI Study Material Assistant, my 8-week capstone project designed to help students organize study materials, review notes, and ask context-grounded questions."*
- **Component:** `App.jsx`
- **React concept:** Root functional component & component composition.

## Step 2: Explain the Purpose of Week 2 (~20s)
- **What to show:** Keep the main workspace visible.
- **What to say:** *"In Week 1, I built a Python CLI study notes analyzer. In Week 2, the goal was to build the first interactive frontend using React, JavaScript, Vite, and standard CSS—focusing on React fundamentals without any backend or AI API yet."*
- **Component:** `App.jsx`
- **React concept:** Frontend-only SPA architecture with Vite.

## Step 3: Show the Overall UI (~20s)
- **What to show:** Point out the dark charcoal sidebar on the left and the light white workspace on the right with emerald green accents.
- **What to say:** *"The UI uses a distraction-free, ChatGPT-inspired light theme for the reading/chat area and a high-contrast dark charcoal sidebar for navigation and study materials."*
- **Component:** `Sidebar.jsx`, `ChatWindow.jsx`, `styles.css`
- **React concept:** Flexbox layout & modular component separation.

## Step 4: Explain the Sidebar and Navigation (~30s)
- **What to show:** Click **My Conversations**, **My Study Materials**, and **Recent Activity** in the sidebar.
- **What to say:** *"The sidebar has our original logo, a New Chat button, three navigation sections, the uploaded study materials list, and the student profile footer. Clicking a navigation tab updates the active section state."*
- **Component:** `Sidebar.jsx`
- **React concept:** `useState` (`activeSection`), `.map()` over `NAV_ITEMS`, conditional rendering.

## Step 5: Demonstrate New Chat (~20s)
- **What to show:** Click a saved conversation (e.g., *Supervised vs. Unsupervised Learning*), then click **+ New Chat**.
- **What to say:** *"Clicking a saved conversation loads its message history. Clicking New Chat resets the active conversation ID to null and clears the messages array, returning us to the welcome screen."*
- **Component:** `Sidebar.jsx`, `App.jsx` (`handleNewChat`)
- **React concept:** Event handling (`onClick`) & resetting `useState`.

## Step 6: Demonstrate the Welcome Screen and Suggestion Cards (~30s)
- **What to show:** Point to `"What shall we study today?"` and click one of the 4 cards (e.g., **Summarize Notes**).
- **What to say:** *"When no conversation is active, the Welcome Screen displays four suggestion cards. Clicking a card populates the message input below with a prompt, without faking an AI response."*
- **Component:** `WelcomeScreen.jsx`, `SuggestionCards.jsx`, `ChatInput.jsx`
- **React concept:** Lifting state up (`inputText` in `App.jsx`) & callback props (`onSelectSuggestion`).

## Step 7: Send a Sample User Message (~25s)
- **What to show:** Show the disabled send button when input is empty, type a message (or use the populated prompt), press `Shift + Enter` for a newline, then press `Enter` to send.
- **What to say:** *"The composer is a controlled textarea. Empty or whitespace-only messages keep the send button disabled. Pressing Enter submits the form and adds the message with a timestamp."*
- **Component:** `ChatInput.jsx`, `MessageBubble.jsx`
- **React concept:** Controlled input (`value` + `onChange`), `onSubmit`, `onKeyDown`, immutable state update (`[...messages, ...]`).

## Step 8: Explain Why AI Responses Are Not Implemented Yet (~20s)
- **What to show:** Point to the assistant notice bubble and the disclaimer below the composer.
- **What to say:** *"Instead of fabricating AI answers, the app displays an honest prototype notice. Real LLM and RAG integration will be connected in upcoming weeks once the FastAPI backend is built."*
- **Component:** `App.jsx` (`handleSendMessage`), `MessageBubble.jsx`
- **React concept:** Honest UI state representation.

## Step 9: Demonstrate Document Search (~20s)
- **What to show:** Type `"Python"` into the `Search study materials...` box in the sidebar, then type `"xyz"` to show the empty search state, then clear the search.
- **What to say:** *"Typing in the search box filters the sample documents in real time using JavaScript's `.filter()` method and renders matching items using `.map()` with stable keys."*
- **Component:** `DocumentPanel.jsx`
- **React concept:** Controlled search input (`searchQuery`), `.filter()`, `.map()`, stable `key={doc.id}`.

## Step 10: Select a Document (~20s)
- **What to show:** Click `Machine Learning.pdf` in the sidebar and point to the emerald highlight and the header chip.
- **What to say:** *"Selecting a document highlights it in the sidebar and displays an active document chip in the workspace header and welcome screen."*
- **Component:** `DocumentPanel.jsx`, `ChatWindow.jsx`, `WelcomeScreen.jsx`
- **React concept:** Shared `selectedDocument` state in `App.jsx`.

## Step 11: Demonstrate Local PDF/TXT File Selection (~30s)
- **What to show:** Click the paperclip attachment icon in the composer, select a `.txt` or `.pdf` file, show the filename and formatted size, try an unsupported file (if handy) or click **Clear**.
- **What to say:** *"The local file picker accepts only PDF and TXT files, validates extensions and MIME types, formats the file size, and lets the user clear it—all strictly in browser memory with zero server uploads."*
- **Component:** `FilePicker.jsx`, `ChatInput.jsx`
- **React concept:** File input `onChange`, local validation state (`errorMessage`), conditional rendering.

## Step 12: Show the Responsive Mobile Layout (~25s)
- **What to show:** Open browser DevTools device toolbar (or resize window `< 640px`), show the 1-column cards, and click the hamburger menu to open the slide-out sidebar drawer.
- **What to say:** *"On mobile viewports, the sidebar becomes a slide-out drawer controlled by `isSidebarOpen`, suggestion cards stack into one column, and `min-width: 0` prevents horizontal overflow."*
- **Component:** `Sidebar.jsx`, `ChatWindow.jsx`, `styles.css`
- **React concept:** Conditional CSS classes (`is-open`) & CSS media queries.

## Step 13–17: Code Walkthrough (React Architecture, Props, `useState`, `useEffect`, Shared State) (~90s)
- **What to show:** Open `frontend/src/App.jsx` and `frontend/src/components/ChatWindow.jsx` in your editor.
- **What to say:**
  - **Architecture:** *"Each UI concern has its own component under `src/components/`, with sample data separated in `src/data/`."*
  - **Props:** *"Data flows down via props like `messages` and `selectedDocument`, while actions flow up via callbacks like `onSendMessage` and `onSelectDocument`."*
  - **`useState` example:** *"In `App.jsx`, `const [messages, setMessages] = useState([]);` stores the current chat messages; calling `setMessages(updatedMessages)` triggers React to re-render `ChatWindow`."*
  - **`useEffect` example:** *"In `ChatWindow.jsx`, `useEffect` watches `[messages]` and calls `messagesEndRef.current.scrollIntoView({ behavior: 'smooth' })` after React renders new messages."*
  - **Shared state:** *"State is lifted to `App.jsx` so `SuggestionCards`, `ChatInput`, `DocumentPanel`, and `ChatWindow` stay in sync without Redux."*

## Step 18: Show the Successful Production Build (~20s)
- **What to show:** Run `npm run build` inside `frontend/` in the terminal.
- **What to say:** *"`npm run build` bundles all 26 modules cleanly with Vite into `frontend/dist/` with zero errors."*

## Step 19: Explain the Git Feature Branch & Pull Request Workflow (~25s)
- **What to show:** Run `git branch --show-current` and show the GitHub PR page.
- **What to say:** *"Week 1 was merged into `main`, and all Week 2 work was developed on `feature/week-2-react-frontend` and pushed to GitHub for a Pull Request into `main`, keeping Week 1 files completely untouched."*
