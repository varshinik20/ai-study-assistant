function ChatInput({
  inputText,
  onInputChange,
  onSendMessage,
  isSending,
  isFilePickerOpen,
  onToggleFilePicker,
  hasSelectedFile,
}) {
  const isSendDisabled = inputText.trim().length === 0 || isSending;

  const handleSubmit = (event) => {
    event.preventDefault();
    if (isSendDisabled) return;
    onSendMessage();
  };

  const handleKeyDown = (event) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      if (!isSendDisabled) {
        onSendMessage();
      }
    }
  };

  return (
    <form className="chat-composer-form" onSubmit={handleSubmit}>
      <div className="chat-composer">
        <button
          type="button"
          className={`composer-attach-btn ${isFilePickerOpen || hasSelectedFile ? 'is-active' : ''}`}
          onClick={onToggleFilePicker}
          aria-label="Attach local study file"
          aria-expanded={isFilePickerOpen}
          title="Attach PDF or TXT file"
        >
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M21.44 11.05l-9.19 9.19a6 6 0 01-8.49-8.49l9.19-9.19a4 4 0 015.66 5.66l-9.2 9.19a2 2 0 01-2.83-2.83l8.49-8.48" />
          </svg>
        </button>

        <label htmlFor="chat-message-input" className="sr-only">
          Type your study question or prompt
        </label>
        <textarea
          id="chat-message-input"
          className="composer-textarea"
          rows={2}
          placeholder="Ask about your study materials... (Enter to send, Shift+Enter for new line)"
          value={inputText}
          onChange={(event) => onInputChange(event.target.value)}
          onKeyDown={handleKeyDown}
          disabled={isSending}
        />

        <button
          type="submit"
          className="composer-send-btn"
          disabled={isSendDisabled}
          aria-label="Send message"
          title={isSendDisabled ? 'Enter a message to send' : 'Send message'}
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <line x1="22" y1="2" x2="11" y2="13" />
            <polygon points="22 2 15 22 11 13 2 9 22 2" />
          </svg>
        </button>
      </div>
      <p className="composer-disclaimer">
        Week 3 FastAPI Integration — Replies come from the temporary backend mock endpoint (/chat). Real AI is planned for a future milestone.
      </p>
    </form>
  );
}

export default ChatInput;
