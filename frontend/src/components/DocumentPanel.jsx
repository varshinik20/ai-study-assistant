import { useState } from 'react';

function DocumentPanel({
  documents,
  isLoading,
  error,
  onRetryFetch,
  searchQuery,
  onSearchChange,
  selectedDocument,
  onSelectDocument,
  onAddDocument,
  isAddingDocument,
  addDocumentError,
}) {
  const [newTitle, setNewTitle] = useState('');
  const [newFileType, setNewFileType] = useState('PDF');
  const [formValidationError, setFormValidationError] = useState('');

  const filteredDocuments = documents.filter((doc) => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return true;
    return (
      doc.name.toLowerCase().includes(query) ||
      doc.type.toLowerCase().includes(query)
    );
  });

  const handleAddSubmit = async (event) => {
    event.preventDefault();
    const trimmedTitle = newTitle.trim();
    if (!trimmedTitle) {
      setFormValidationError('Please enter a document title.');
      return;
    }

    setFormValidationError('');
    const success = await onAddDocument(trimmedTitle, newFileType);
    if (success) {
      setNewTitle('');
      setNewFileType('PDF');
    }
  };

  return (
    <section className="document-panel" aria-label="Study Materials">
      <form className="add-document-form" onSubmit={handleAddSubmit}>
        <label htmlFor="new-document-title" className="sr-only">
          New document title
        </label>
        <input
          id="new-document-title"
          type="text"
          className="add-document-input"
          placeholder="New document title..."
          value={newTitle}
          onChange={(event) => {
            setNewTitle(event.target.value);
            if (formValidationError) setFormValidationError('');
          }}
          disabled={isAddingDocument}
        />
        <div className="add-document-row">
          <label htmlFor="new-document-type" className="sr-only">
            File type
          </label>
          <select
            id="new-document-type"
            className="add-document-select"
            value={newFileType}
            onChange={(event) => setNewFileType(event.target.value)}
            disabled={isAddingDocument}
          >
            <option value="PDF">PDF</option>
            <option value="TXT">TXT</option>
          </select>
          <button
            type="submit"
            className="add-document-btn"
            disabled={isAddingDocument}
          >
            {isAddingDocument ? 'Adding...' : 'Add Document'}
          </button>
        </div>
        {(formValidationError || addDocumentError) && (
          <p className="sidebar-error-text" role="alert">
            {formValidationError || addDocumentError}
          </p>
        )}
      </form>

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

      {isLoading ? (
        <p className="sidebar-empty-state">Loading documents from FastAPI...</p>
      ) : error ? (
        <div className="sidebar-error-box" role="alert">
          <p className="sidebar-error-text">{error}</p>
          <button
            type="button"
            className="sidebar-retry-btn"
            onClick={onRetryFetch}
          >
            Retry
          </button>
        </div>
      ) : documents.length === 0 ? (
        <p className="sidebar-empty-state">No study materials found.</p>
      ) : filteredDocuments.length === 0 ? (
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
