function renderInlineFormatting(text, keyPrefix) {
  const tokenRegex = /(\*\*[^*]+\*\*|`[^`]+`|\*[^*]+\*)/g;
  const parts = text.split(tokenRegex);

  return parts.map((part, index) => {
    const key = `${keyPrefix}-${index}`;
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return <strong key={key}>{part.slice(2, -2)}</strong>;
    }
    if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
      return (
        <code key={key} className="message-inline-code">
          {part.slice(1, -1)}
        </code>
      );
    }
    if (part.startsWith('*') && part.endsWith('*') && part.length > 2) {
      return <em key={key}>{part.slice(1, -1)}</em>;
    }
    return part;
  });
}

function isTableSeparator(line) {
  return /^\|?(\s*:?-+:?\s*\|)+\s*:?-+:?\s*\|?$/.test(line.trim());
}

function parseTableRow(line) {
  return line
    .trim()
    .replace(/^\|/, '')
    .replace(/\|$/, '')
    .split('|')
    .map((cell) => cell.trim());
}

function renderFormattedText(text) {
  const lines = text.split('\n');
  const elements = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    if (!trimmed) {
      i += 1;
      continue;
    }

    // Fenced code block
    if (trimmed.startsWith('```')) {
      const codeLines = [];
      i += 1;
      while (i < lines.length && !lines[i].trim().startsWith('```')) {
        codeLines.push(lines[i]);
        i += 1;
      }
      i += 1;
      elements.push(
        <pre key={`code-${i}`} className="message-code-block">
          <code>{codeLines.join('\n')}</code>
        </pre>
      );
      continue;
    }

    // Markdown table
    if (
      trimmed.includes('|') &&
      i + 1 < lines.length &&
      isTableSeparator(lines[i + 1])
    ) {
      const headers = parseTableRow(trimmed);
      i += 2;
      const rows = [];
      while (i < lines.length && lines[i].trim().includes('|')) {
        rows.push(parseTableRow(lines[i]));
        i += 1;
      }
      elements.push(
        <div key={`table-${i}`} className="message-table-wrap">
          <table className="message-table">
            <thead>
              <tr>
                {headers.map((h, idx) => (
                  <th key={`th-${idx}`}>{renderInlineFormatting(h, `th-${i}-${idx}`)}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row, rIdx) => (
                <tr key={`tr-${rIdx}`}>
                  {row.map((cell, cIdx) => (
                    <td key={`td-${cIdx}`}>
                      {renderInlineFormatting(cell, `td-${i}-${rIdx}-${cIdx}`)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
      continue;
    }

    // Headings
    const headingMatch = trimmed.match(/^(#{1,3})\s+(.+)$/);
    if (headingMatch) {
      elements.push(
        <h4 key={`h-${i}`} className="message-heading">
          {renderInlineFormatting(headingMatch[2], `h-${i}`)}
        </h4>
      );
      i += 1;
      continue;
    }

    // Unordered list
    if (/^[-*]\s+/.test(trimmed)) {
      const items = [];
      while (i < lines.length && /^\s*[-*]\s+/.test(lines[i])) {
        items.push(lines[i].trim().replace(/^[-*]\s+/, ''));
        i += 1;
      }
      elements.push(
        <ul key={`ul-${i}`} className="message-list">
          {items.map((item, idx) => (
            <li key={`li-${idx}`}>{renderInlineFormatting(item, `ul-${i}-${idx}`)}</li>
          ))}
        </ul>
      );
      continue;
    }

    // Ordered list
    if (/^\d+\.\s+/.test(trimmed)) {
      const items = [];
      while (i < lines.length && /^\s*\d+\.\s+/.test(lines[i])) {
        items.push(lines[i].trim().replace(/^\d+\.\s+/, ''));
        i += 1;
      }
      elements.push(
        <ol key={`ol-${i}`} className="message-list is-ordered">
          {items.map((item, idx) => (
            <li key={`oli-${idx}`}>{renderInlineFormatting(item, `ol-${i}-${idx}`)}</li>
          ))}
        </ol>
      );
      continue;
    }

    // Regular paragraph
    elements.push(
      <p key={`p-${i}`} className="message-text">
        {renderInlineFormatting(trimmed, `p-${i}`)}
      </p>
    );
    i += 1;
  }

  return elements;
}

function MessageBubble({ message }) {
  const isUser = message.sender === 'user';

  return (
    <article
      className={`message-row ${isUser ? 'is-user' : 'is-assistant'}`}
      aria-label={isUser ? 'Your message' : 'Assistant reply'}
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
          {isUser ? (
            <p className="message-text">{message.text}</p>
          ) : (
            <div className="message-formatted">{renderFormattedText(message.text)}</div>
          )}
        </div>
      </div>
    </article>
  );
}

export default MessageBubble;
