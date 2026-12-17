import DocumentPanel from './DocumentPanel';

const NAV_ITEMS = [
  { id: 'conversations', label: 'My Conversations', icon: '💬' },
  { id: 'materials', label: 'My Study Materials', icon: '📚' },
  { id: 'activity', label: 'Recent Activity', icon: '🕒' },
];

function Sidebar({
  isOpen,
  onClose,
  activeSection,
  onSelectSection,
  onNewChat,
  conversations,
  activeConversationId,
  onSelectConversation,
  documents,
  isDocumentsLoading,
  documentsError,
  onRetryFetchDocuments,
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
  activities,
}) {
  return (
    <>
      {isOpen && (
        <div
          className="sidebar-backdrop"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        className={`sidebar ${isOpen ? 'is-open' : ''}`}
        aria-label="Study Assistant Navigation"
      >
        <div className="sidebar-header">
          <div className="brand">
            <span className="brand-logo" aria-hidden="true">
              <svg
                width="22"
                height="22"
                viewBox="0 0 24 24"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <rect
                  x="3"
                  y="3"
                  width="18"
                  height="18"
                  rx="5"
                  fill="#10b981"
                />
                <path
                  d="M8 9.5H16M8 13H13.5M8 16.5H11.5"
                  stroke="#ffffff"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                />
              </svg>
            </span>
            <div className="brand-text">
              <span className="brand-name">AI Study Material</span>
              <span className="brand-subtitle">Assistant</span>
            </div>
          </div>

          <button
            type="button"
            className="sidebar-close-btn"
            onClick={onClose}
            aria-label="Close navigation sidebar"
          >
            ✕
          </button>
        </div>

        <div className="sidebar-actions">
          <button
            type="button"
            className="new-chat-btn"
            onClick={onNewChat}
          >
            <span aria-hidden="true">+</span>
            <span>New Chat</span>
          </button>
        </div>

        <nav className="sidebar-nav" aria-label="Workspace sections">
          {NAV_ITEMS.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                className={`sidebar-nav-btn ${isActive ? 'is-active' : ''}`}
                onClick={() => onSelectSection(item.id)}
                aria-current={isActive ? 'page' : undefined}
              >
                <span className="nav-icon" aria-hidden="true">
                  {item.icon}
                </span>
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="sidebar-scroll-area">
          {activeSection === 'conversations' && (
            <div className="sidebar-section">
              <h2 className="sidebar-section-title">My Conversations</h2>
              {conversations.length === 0 ? (
                <p className="sidebar-empty-state">No saved conversations yet.</p>
              ) : (
                <ul className="conversation-list">
                  {conversations.map((conv) => {
                    const isSelected = conv.id === activeConversationId;
                    return (
                      <li key={conv.id}>
                        <button
                          type="button"
                          className={`conversation-item ${isSelected ? 'is-selected' : ''}`}
                          onClick={() => onSelectConversation(conv)}
                          aria-current={isSelected ? 'true' : undefined}
                        >
                          <span className="conversation-title">{conv.title}</span>
                          <span className="conversation-time">{conv.updatedAt}</span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          )}

          {activeSection === 'activity' && (
            <div className="sidebar-section">
              <h2 className="sidebar-section-title">Recent Activity</h2>
              <ul className="activity-list">
                {activities.map((item) => (
                  <li key={item.id} className="activity-item">
                    <span className="activity-action">{item.action}</span>
                    <span className="activity-target">{item.target}</span>
                    <span className="activity-time">{item.time}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="sidebar-section">
            <h2 className="sidebar-section-title">Uploaded Study Materials</h2>
            <DocumentPanel
              documents={documents}
              isLoading={isDocumentsLoading}
              error={documentsError}
              onRetryFetch={onRetryFetchDocuments}
              searchQuery={searchQuery}
              onSearchChange={onSearchChange}
              selectedDocument={selectedDocument}
              onSelectDocument={onSelectDocument}
              onAddDocument={onAddDocument}
              isAddingDocument={isAddingDocument}
              addDocumentError={addDocumentError}
              onDeleteDocument={onDeleteDocument}
              deletingDocumentId={deletingDocumentId}
              deleteDocumentError={deleteDocumentError}
            />
          </div>
        </div>

        <footer className="sidebar-footer">
          <div className="student-profile">
            <div className="profile-avatar" aria-hidden="true">
              VK
            </div>
            <div className="profile-info">
              <span className="profile-name">Varshini K</span>
              <span className="profile-role">Student • Week 4 PostgreSQL</span>
            </div>
          </div>
        </footer>
      </aside>
    </>
  );
}

export default Sidebar;
