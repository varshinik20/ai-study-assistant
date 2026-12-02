import SuggestionCards from './SuggestionCards';

function WelcomeScreen({
  suggestions,
  onSelectSuggestion,
  selectedDocument,
  selectedFile,
}) {
  return (
    <section className="welcome-screen" aria-label="Welcome">
      <div className="welcome-hero">
        <div className="welcome-badge">Study Workspace</div>
        <h1 className="welcome-heading">What shall we study today?</h1>
        <p className="welcome-description">
          Upload your study materials and start exploring your subjects.
        </p>

        {(selectedDocument || selectedFile) && (
          <div className="welcome-context-pills">
            {selectedDocument && (
              <span className="context-pill">
                <span aria-hidden="true">{selectedDocument.icon}</span>
                <span>Selected material: {selectedDocument.name}</span>
              </span>
            )}
            {selectedFile && (
              <span className="context-pill is-local">
                <span aria-hidden="true">📎</span>
                <span>
                  Local file: {selectedFile.name} ({selectedFile.formattedSize})
                </span>
              </span>
            )}
          </div>
        )}
      </div>

      <SuggestionCards
        suggestions={suggestions}
        onSelectSuggestion={onSelectSuggestion}
      />
    </section>
  );
}

export default WelcomeScreen;
