import { useState } from 'react';
import { API_BASE_URL } from '../config/api';

function readFileAsBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result || '');
      const base64 = result.includes(',') ? result.split(',')[1] : result;
      resolve(base64);
    };
    reader.onerror = () => reject(new Error('Failed to read file.'));
    reader.readAsDataURL(file);
  });
}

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
  onDeleteDocument,
  deletingDocumentId,
  deleteDocumentError,
}) {
  const [newTitle, setNewTitle] = useState('');
  const [newFileType, setNewFileType] = useState('PDF');
  const [newContent, setNewContent] = useState('');
  const [isExtractingFile, setIsExtractingFile] = useState(false);
  const [fileInputKey, setFileInputKey] = useState(0);
  const [formValidationError, setFormValidationError] = useState('');

  const filteredDocuments = documents.filter((doc) => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return true;
    return (
      doc.name.toLowerCase().includes(query) ||
      doc.type.toLowerCase().includes(query)
    );
  });

  const handleFileUploadForDoc = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const lower = file.name.toLowerCase();
    if (!lower.endsWith('.pdf') && !lower.endsWith('.txt')) {
      setFormValidationError('Only .pdf and .txt files are supported.');
      setFileInputKey((prev) => prev + 1);
      return;
    }

    setFormValidationError('');
    if (!newTitle.trim()) {
      setNewTitle(file.name);
    }
    setNewFileType(lower.endsWith('.pdf') ? 'PDF' : 'TXT');

    if (lower.endsWith('.txt')) {
      const text = await file.text();
      setNewContent(text.slice(0, 20000));
    } else {
      setIsExtractingFile(true);
      try {
        const contentBase64 = await readFileAsBase64(file);
        const response = await fetch(`${API_BASE_URL}/extract-text`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            filename: file.name,
            content_base64: contentBase64,
          }),
        });
        if (!response.ok) {
          throw new Error('Could not extract text from this PDF.');
        }
        const data = await response.json();
        setNewContent(data.text || '');
      } catch (err) {
        setFormValidationError(err.message || 'Failed to read PDF content.');
      } finally {
        setIsExtractingFile(false);
      }
    }
  };

  const handleAddSubmit = async (event) => {
    event.preventDefault();
    const trimmedTitle = newTitle.trim();
    if (!trimmedTitle) {
      setFormValidationError('Please enter a document title.');
      return;
    }

    setFormValidationError('');
    const success = await onAddDocument(
      trimmedTitle,
      newFileType,
      newContent.trim()
    );
    if (success) {
      setNewTitle('');
      setNewFileType('PDF');
      setNewContent('');
      setFileInputKey((prev) => prev + 1);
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
          disabled={isAddingDocument || isExtractingFile}
        />

        <label htmlFor="new-document-file" className="add-document-file-label">
          <span>{isExtractingFile ? 'Extracting file text...' : 'Upload PDF/TXT (optional):'}</span>
          <input
            key={fileInputKey}
            id="new-document-file"
            type="file"
            accept=".pdf,.txt,application/pdf,text/plain"
            className="add-document-file-input"
            onChange={handleFileUploadForDoc}
            disabled={isAddingDocument || isExtractingFile}
          />
        </label>

        <label htmlFor="new-document-content" className="sr-only">
          Study material content
        </label>
        <textarea
          id="new-document-content"
          rows={2}
          className="add-document-textarea"
          placeholder="Paste study notes content (or upload file above)..."
          value={newContent}
          onChange={(event) => setNewContent(event.target.value)}
          disabled={isAddingDocument || isExtractingFile}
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
            disabled={isAddingDocument || isExtractingFile}
          >
            <option value="PDF">PDF</option>
            <option value="TXT">TXT</option>
          </select>
          <button
            type="submit"
            className="add-document-btn"
            disabled={isAddingDocument || isExtractingFile}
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

      {deleteDocumentError && (
        <p className="sidebar-error-text document-delete-error" role="alert">
          {deleteDocumentError}
        </p>
      )}

      {isLoading ? (
        <p className="sidebar-empty-state">Loading documents from PostgreSQL...</p>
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
            const isDeleting = deletingDocumentId === doc.id;
            return (
              <li key={doc.id} className="document-list-row">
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
                <button
                  type="button"
                  className="document-delete-btn"
                  onClick={() => onDeleteDocument(doc)}
                  disabled={deletingDocumentId !== null}
                  aria-label={`Delete ${doc.name}`}
                  title={`Delete ${doc.name}`}
                >
                  {isDeleting ? '...' : '✕'}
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
