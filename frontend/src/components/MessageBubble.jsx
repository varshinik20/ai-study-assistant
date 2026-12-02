function MessageBubble({ message }) {
  const isUser = message.sender === 'user';

  return (
    <article
      className={`message-row ${isUser ? 'is-user' : 'is-assistant'}`}
      aria-label={isUser ? 'Your message' : 'Assistant notice'}
    >
      <div className="message-avatar" aria-hidden="true">
        {isUser ? 'You' : 'AI'}
      </div>

      <div className="message-content-wrap">
        <div className="message-meta">
          <span className="message-sender">
            {isUser ? 'Student' : 'AI Study Material Assistant'}
          </span>
          <time className="message-time">{message.timestamp}</time>
        </div>

        <div className={`message-bubble ${isUser ? 'is-user' : 'is-assistant'}`}>
          <p className="message-text">{message.text}</p>
        </div>
      </div>
    </article>
  );
}

export default MessageBubble;
