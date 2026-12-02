function DocumentPanel({
  documents,
  searchQuery,
  onSearchChange,
  selectedDocument,
  onSelectDocument,
}) {
  const filteredDocuments = documents.filter((doc) => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return true;
    return (
      doc.name.toLowerCase().includes(query) ||
      doc.type.toLowerCase().includes(query)
    );
  });

  return (
    <section className="document-panel" aria-label="Study Materials">
      <div className="document-search-wrapper">
        <label htmlFor="document-search-input" className="sr-only">
          Search study materials
        </label>
        <input
          id="document-search-input"
          type="search"
          className="document-search-input"
          placeholder="Search study materials..."
          value={searchQuery}
          onChange={(event) => onSearchChange(event.target.value)}
        />
      </div>

      {filteredDocuments.length === 0 ? (
        <p className="sidebar-empty-state">
          No documents match &ldquo;{searchQuery}&rdquo;.
        </p>
      ) : (
        <ul className="document-list">
          {filteredDocuments.map((doc) => {
            const isSelected = selectedDocument && selectedDocument.id === doc.id;
            return (
              <li key={doc.id}>
                <button
                  type="button"
                  className={`document-item ${isSelected ? 'is-selected' : ''}`}
                  onClick={() => onSelectDocument(doc)}
                  aria-pressed={isSelected}
                >
                  <span className="document-icon" aria-hidden="true">
                    {doc.icon}
                  </span>
                  <span className="document-meta">
                    <span className="document-name">{doc.name}</span>
                    <span className="document-details">
                      <span className="document-badge">{doc.type}</span>
                      <span>{doc.date}</span>
                    </span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

export default DocumentPanel;
