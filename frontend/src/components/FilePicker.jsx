import { useState } from 'react';
import { API_BASE_URL } from '../config/api';

function formatFileSize(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function isSupportedFile(file) {
  const fileName = file.name.toLowerCase();
  const hasValidExtension = fileName.endsWith('.pdf') || fileName.endsWith('.txt');
  const validMimeTypes = ['application/pdf', 'text/plain'];
  const hasValidMime = !file.type || validMimeTypes.includes(file.type);
  return hasValidExtension && hasValidMime;
}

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

function FilePicker({ selectedFile, onSelectFile, onClearFile }) {
  const [errorMessage, setErrorMessage] = useState('');
  const [isExtracting, setIsExtracting] = useState(false);
  const [inputKey, setInputKey] = useState(0);

  const handleFileChange = async (event) => {
    const files = event.target.files;

    if (!files || files.length === 0) {
      setErrorMessage('');
      onClearFile();
      return;
    }

    const file = files[0];

    if (!isSupportedFile(file)) {
      setErrorMessage(
        `Unsupported file type ("${file.name}"). Please select a PDF or TXT file.`
      );
      onClearFile();
      setInputKey((prev) => prev + 1);
      return;
    }

    setErrorMessage('');
    const isPdf = file.name.toLowerCase().endsWith('.pdf');
    let extractedContent = '';

    if (isPdf) {
      setIsExtracting(true);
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
        if (response.ok) {
          const data = await response.json();
          extractedContent = data.text || '';
        }
      } catch {
        // Keep file selected even if text extraction fails
      } finally {
        setIsExtracting(false);
      }
    } else {
      extractedContent = (await file.text()).slice(0, 20000);
    }

    onSelectFile({
      name: file.name,
      size: file.size,
      formattedSize: formatFileSize(file.size),
      type: isPdf ? 'PDF' : 'TXT',
      content: extractedContent,
    });
  };

  const handleClear = () => {
    setErrorMessage('');
    onClearFile();
    setInputKey((prev) => prev + 1);
  };

  return (
    <div className="file-picker-box">
      <div className="file-picker-header">
        <label htmlFor="local-file-input" className="file-picker-label">
          Select a local study file (PDF or TXT)
        </label>
        <span className="file-picker-note">
          {isExtracting ? 'Reading file...' : 'Used as chat context'}
        </span>
      </div>

      <div className="file-picker-controls">
        <input
          key={inputKey}
          id="local-file-input"
          type="file"
          accept=".pdf,.txt,application/pdf,text/plain"
          className="file-picker-input"
          onChange={handleFileChange}
          disabled={isExtracting}
        />

        {selectedFile ? (
          <div className="file-selected-card" role="status">
            <div className="file-selected-info">
              <span className="file-selected-badge">{selectedFile.type}</span>
              <span className="file-selected-name">{selectedFile.name}</span>
              <span className="file-selected-size">
                ({selectedFile.formattedSize})
              </span>
            </div>
            <button
              type="button"
              className="file-clear-button"
              onClick={handleClear}
              aria-label={`Clear selected file ${selectedFile.name}`}
            >
              Clear
            </button>
          </div>
        ) : (
          <p className="file-empty-hint">No local file selected.</p>
        )}
      </div>

      {errorMessage && (
        <p className="file-error-message" role="alert">
          {errorMessage}
        </p>
      )}
    </div>
  );
}

export default FilePicker;
