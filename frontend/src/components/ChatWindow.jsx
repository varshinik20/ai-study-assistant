import { useEffect, useRef, useState } from 'react';
import ChatInput from './ChatInput';
import FilePicker from './FilePicker';
import MessageBubble from './MessageBubble';
import WelcomeScreen from './WelcomeScreen';

function ChatWindow({
  onOpenSidebar,
  conversationTitle,
  messages,
  isChatLoading,
  chatError,
  suggestions,
  inputText,
  onInputChange,
  onSendMessage,
  onSelectSuggestion,
  selectedDocument,
  onClearDocument,
  selectedFile,
  onSelectFile,
  onClearFile,
}) {
  const [isFilePickerOpen, setIsFilePickerOpen] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    if (messages.length > 0 && messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isChatLoading]);

  return (
    <main className="chat-workspace">
      <header className="workspace-header">
        <div className="header-left">
          <button
            type="button"
            className="mobile-menu-btn"
            onClick={onOpenSidebar}
            aria-label="Open navigation sidebar"
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              aria-hidden="true"
            >
              <line x1="3" y1="6" x2="21" y2="6" />
              <line x1="3" y1="12" x2="21" y2="12" />
              <line x1="3" y1="18" x2="21" y2="18" />
            </svg>
          </button>

          <div className="header-title-group">
            <span className="header-title">
              {conversationTitle || 'New Study Session'}
            </span>
            <span className="prototype-badge">FastAPI Connected • Mock AI</span>
          </div>
        </div>

        <div className="header-right">
          {selectedDocument && (
            <div className="active-doc-chip" title="Selected study material">
              <span aria-hidden="true">{selectedDocument.icon}</span>
              <span className="active-doc-name">{selectedDocument.name}</span>
              <button
                type="button"
                className="chip-clear-btn"
                onClick={onClearDocument}
                aria-label={`Deselect ${selectedDocument.name}`}
              >
                ✕
              </button>
            </div>
          )}
        </div>
      </header>

      <div className="workspace-body">
        {messages.length === 0 ? (
          <WelcomeScreen
            suggestions={suggestions}
            onSelectSuggestion={onSelectSuggestion}
            selectedDocument={selectedDocument}
            selectedFile={selectedFile}
          />
        ) : (
          <div className="messages-container" role="log" aria-live="polite">
            {messages.map((msg) => (
              <MessageBubble key={msg.id} message={msg} />
            ))}
            {isChatLoading && (
              <p className="chat-loading-indicator">
                Waiting for mock response from FastAPI...
              </p>
            )}
            {chatError && (
              <p className="chat-error-banner" role="alert">
                {chatError}
              </p>
            )}
            <div ref={messagesEndRef} />
          </div>
        )}
      </div>

      <div className="workspace-footer">
        {(isFilePickerOpen || selectedFile) && (
          <FilePicker
            selectedFile={selectedFile}
            onSelectFile={onSelectFile}
            onClearFile={onClearFile}
          />
        )}

        <ChatInput
          inputText={inputText}
          onInputChange={onInputChange}
          onSendMessage={onSendMessage}
          isSending={isChatLoading}
          isFilePickerOpen={isFilePickerOpen}
          onToggleFilePicker={() => setIsFilePickerOpen((prev) => !prev)}
          hasSelectedFile={Boolean(selectedFile)}
        />
      </div>
    </main>
  );
}

export default ChatWindow;
