function SuggestionCards({ suggestions, onSelectSuggestion }) {
  return (
    <div className="suggestion-grid" role="list" aria-label="Study prompt suggestions">
      {suggestions.map((item) => (
        <button
          key={item.id}
          type="button"
          className="suggestion-card"
          onClick={() => onSelectSuggestion(item.prompt)}
        >
          <span className="suggestion-icon" aria-hidden="true">
            {item.icon}
          </span>
          <span className="suggestion-title">{item.title}</span>
          <span className="suggestion-description">{item.description}</span>
        </button>
      ))}
    </div>
  );
}

export default SuggestionCards;
