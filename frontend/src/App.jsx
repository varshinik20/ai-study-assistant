import { useEffect, useState } from 'react';
import ChatWindow from './components/ChatWindow';
import Sidebar from './components/Sidebar';
import { API_BASE_URL } from './config/api';
import {
  recentActivities,
  sampleConversations,
} from './data/sampleConversations';
import { suggestionCardsData } from './data/sampleDocuments';

function formatCurrentTime() {
  return new Date().toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  });
}

function mapApiDocument(doc) {
  const createdLabel = doc.created_at
    ? new Date(doc.created_at).toLocaleDateString()
    : 'Saved';
  return {
    id: doc.id,
    name: doc.title,
    type: doc.file_type,
    createdAt: doc.created_at,
    hasContent: Boolean(doc.has_content),
    date: `#${doc.id} • ${createdLabel}`,
    icon: doc.file_type === 'PDF' ? '📄' : '📝',
  };
}

function App() {
  const [activeSection, setActiveSection] = useState('conversations');
  const [conversations, setConversations] = useState(sampleConversations);
  const [activeConversationId, setActiveConversationId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState('');

  // Backend-connected documents state
  const [documents, setDocuments] = useState([]);
  const [isDocumentsLoading, setIsDocumentsLoading] = useState(true);
  const [documentsError, setDocumentsError] = useState('');
  const [isAddingDocument, setIsAddingDocument] = useState(false);
  const [addDocumentError, setAddDocumentError] = useState('');
  const [deletingDocumentId, setDeletingDocumentId] = useState(null);
  const [deleteDocumentError, setDeleteDocumentError] = useState('');

  // Backend-connected chat state
  const [isChatLoading, setIsChatLoading] = useState(false);
  const [chatError, setChatError] = useState('');

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDocument, setSelectedDocument] = useState(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const fetchDocuments = async () => {
    setIsDocumentsLoading(true);
    setDocumentsError('');
    try {
      const response = await fetch(`${API_BASE_URL}/documents`);
      if (!response.ok) {
        throw new Error(`Failed to fetch documents (HTTP ${response.status}).`);
      }
      const data = await response.json();
      setDocuments(data.map(mapApiDocument));
    } catch (error) {
      setDocumentsError(
        error.message || 'Unable to connect to FastAPI backend.'
      );
    } finally {
      setIsDocumentsLoading(false);
    }
  };

  useEffect(() => {
    fetchDocuments();
  }, []);

  const activeConversation = conversations.find(
    (conv) => conv.id === activeConversationId
  );

  const handleNewChat = () => {
    setActiveConversationId(null);
    setMessages([]);
    setInputText('');
    setChatError('');
    setIsSidebarOpen(false);
  };

  const handleSelectConversation = (conversation) => {
    setActiveConversationId(conversation.id);
    setMessages(conversation.messages);
    setChatError('');
    if (conversation.documentId) {
      const matchingDoc = documents.find(
        (doc) => doc.id === conversation.documentId
      );
      if (matchingDoc) {
        setSelectedDocument(matchingDoc);
      }
    }
    setIsSidebarOpen(false);
  };

  const handleSelectDocument = (doc) => {
    setSelectedDocument((prev) => (prev && prev.id === doc.id ? null : doc));
  };

  const handleAddDocument = async (title, fileType, content = '') => {
    setIsAddingDocument(true);
    setAddDocumentError('');
    try {
      const response = await fetch(`${API_BASE_URL}/documents`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title,
          file_type: fileType,
          content: content || null,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        const detail =
          typeof data.detail === 'string'
            ? data.detail
            : Array.isArray(data.detail) && data.detail[0]?.msg
              ? data.detail[0].msg
              : 'Unable to add document.';
        throw new Error(detail);
      }

      await fetchDocuments();
      return true;
    } catch (error) {
      setAddDocumentError(
        error.message || 'Failed to add document to FastAPI backend.'
      );
      return false;
    } finally {
      setIsAddingDocument(false);
    }
  };

  const handleDeleteDocument = async (doc) => {
    if (!doc || deletingDocumentId !== null) return;

    const confirmed = window.confirm(
      `Delete "${doc.name}" (ID #${doc.id}) from PostgreSQL?`
    );
    if (!confirmed) return;

    setDeletingDocumentId(doc.id);
    setDeleteDocumentError('');
    try {
      const response = await fetch(`${API_BASE_URL}/documents/${doc.id}`, {
        method: 'DELETE',
      });
      const data = await response.json();

      if (!response.ok) {
        const detail =
          typeof data.detail === 'string'
            ? data.detail
            : `Failed to delete document (HTTP ${response.status}).`;
        throw new Error(detail);
      }

      if (selectedDocument && selectedDocument.id === doc.id) {
        setSelectedDocument(null);
      }

      await fetchDocuments();
    } catch (error) {
      setDeleteDocumentError(
        error.message || 'Failed to delete document from FastAPI backend.'
      );
    } finally {
      setDeletingDocumentId(null);
    }
  };

  const handleSelectSuggestion = (promptText) => {
    setInputText(promptText);
  };

  const handleSendMessage = async () => {
    const trimmed = inputText.trim();
    if (!trimmed || isChatLoading) return;

    const timestamp = formatCurrentTime();
    const userMessage = {
      id: `msg-${Date.now()}-user`,
      sender: 'user',
      text: trimmed,
      timestamp,
    };

    const messagesWithUser = [...messages, userMessage];
    setMessages(messagesWithUser);
    setInputText('');
    setChatError('');
    setIsChatLoading(true);

    let convId = activeConversationId;
    if (!convId) {
      convId = `conv-${Date.now()}`;
      const newTitle =
        trimmed.length > 36 ? `${trimmed.slice(0, 36)}...` : trimmed;
      const newConversation = {
        id: convId,
        title: newTitle,
        updatedAt: `Today, ${timestamp}`,
        documentId: selectedDocument ? selectedDocument.id : null,
        messages: messagesWithUser,
      };
      setConversations((prev) => [newConversation, ...prev]);
      setActiveConversationId(convId);
    } else {
      setConversations((prev) =>
        prev.map((conv) =>
          conv.id === convId
            ? { ...conv, updatedAt: `Today, ${timestamp}`, messages: messagesWithUser }
            : conv
        )
      );
    }

    try {
      const activeDocId = !selectedFile && selectedDocument ? selectedDocument.id : null;
      const activeDocTitle = selectedFile
        ? selectedFile.name
        : selectedDocument
          ? selectedDocument.name
          : null;
      const activeDocContent = selectedFile ? selectedFile.content || null : null;

      const conversationHistory = messages.slice(-10).map((msg) => ({
        role: msg.sender === 'user' ? 'user' : 'assistant',
        content: msg.text,
      }));

      const response = await fetch(`${API_BASE_URL}/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: trimmed,
          history: conversationHistory,
          document_id: activeDocId,
          document_title: activeDocTitle,
          document_content: activeDocContent,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        const detail =
          typeof data.detail === 'string'
            ? data.detail
            : Array.isArray(data.detail) && data.detail[0]?.msg
              ? data.detail[0].msg
              : `Backend error (HTTP ${response.status}).`;
        throw new Error(detail);
      }

      const replyTimestamp = formatCurrentTime();
      const assistantMessage = {
        id: `msg-${Date.now()}-assistant`,
        sender: 'assistant',
        text: data.reply,
        timestamp: replyTimestamp,
      };

      const updatedMessages = [...messagesWithUser, assistantMessage];
      setMessages(updatedMessages);
      setConversations((prev) =>
        prev.map((conv) =>
          conv.id === convId
            ? { ...conv, updatedAt: `Today, ${replyTimestamp}`, messages: updatedMessages }
            : conv
        )
      );
    } catch (error) {
      setChatError(
        error.message || 'Unable to reach the FastAPI /chat endpoint.'
      );
    } finally {
      setIsChatLoading(false);
    }
  };

  return (
    <div className="app-shell">
      <Sidebar
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
        activeSection={activeSection}
        onSelectSection={setActiveSection}
        onNewChat={handleNewChat}
        conversations={conversations}
        activeConversationId={activeConversationId}
        onSelectConversation={handleSelectConversation}
        documents={documents}
        isDocumentsLoading={isDocumentsLoading}
        documentsError={documentsError}
        onRetryFetchDocuments={fetchDocuments}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        selectedDocument={selectedDocument}
        onSelectDocument={handleSelectDocument}
        onAddDocument={handleAddDocument}
        isAddingDocument={isAddingDocument}
        addDocumentError={addDocumentError}
        onDeleteDocument={handleDeleteDocument}
        deletingDocumentId={deletingDocumentId}
        deleteDocumentError={deleteDocumentError}
        activities={recentActivities}
      />

      <ChatWindow
        onOpenSidebar={() => setIsSidebarOpen(true)}
        conversationTitle={activeConversation ? activeConversation.title : ''}
        messages={messages}
        isChatLoading={isChatLoading}
        chatError={chatError}
        suggestions={suggestionCardsData}
        inputText={inputText}
        onInputChange={setInputText}
        onSendMessage={handleSendMessage}
        onSelectSuggestion={handleSelectSuggestion}
        selectedDocument={selectedDocument}
        onClearDocument={() => setSelectedDocument(null)}
        selectedFile={selectedFile}
        onSelectFile={setSelectedFile}
        onClearFile={() => setSelectedFile(null)}
      />
    </div>
  );
}

export default App;
