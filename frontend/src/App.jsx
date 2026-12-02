import { useState } from 'react';
import ChatWindow from './components/ChatWindow';
import Sidebar from './components/Sidebar';
import {
  recentActivities,
  sampleConversations,
} from './data/sampleConversations';
import { sampleDocuments, suggestionCardsData } from './data/sampleDocuments';

function formatCurrentTime() {
  return new Date().toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  });
}

function App() {
  const [activeSection, setActiveSection] = useState('conversations');
  const [conversations, setConversations] = useState(sampleConversations);
  const [activeConversationId, setActiveConversationId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDocument, setSelectedDocument] = useState(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const activeConversation = conversations.find(
    (conv) => conv.id === activeConversationId
  );

  const handleNewChat = () => {
    setActiveConversationId(null);
    setMessages([]);
    setInputText('');
    setIsSidebarOpen(false);
  };

  const handleSelectConversation = (conversation) => {
    setActiveConversationId(conversation.id);
    setMessages(conversation.messages);
    if (conversation.documentId) {
      const matchingDoc = sampleDocuments.find(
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

  const handleSelectSuggestion = (promptText) => {
    setInputText(promptText);
  };

  const handleSendMessage = () => {
    const trimmed = inputText.trim();
    if (!trimmed) return;

    const timestamp = formatCurrentTime();
    const userMessage = {
      id: `msg-${Date.now()}-user`,
      sender: 'user',
      text: trimmed,
      timestamp,
    };

    const noticeMessage = {
      id: `msg-${Date.now()}-notice`,
      sender: 'assistant',
      text: 'Frontend Prototype Notice: Your message has been added to the conversation. AI model integration and grounded study responses are planned for a future milestone.',
      timestamp,
    };

    const updatedMessages = [...messages, userMessage, noticeMessage];
    setMessages(updatedMessages);
    setInputText('');

    if (activeConversationId) {
      setConversations((prev) =>
        prev.map((conv) =>
          conv.id === activeConversationId
            ? { ...conv, updatedAt: `Today, ${timestamp}`, messages: updatedMessages }
            : conv
        )
      );
    } else {
      const newConvId = `conv-${Date.now()}`;
      const newTitle =
        trimmed.length > 36 ? `${trimmed.slice(0, 36)}...` : trimmed;
      const newConversation = {
        id: newConvId,
        title: newTitle,
        updatedAt: `Today, ${timestamp}`,
        documentId: selectedDocument ? selectedDocument.id : null,
        messages: updatedMessages,
      };
      setConversations((prev) => [newConversation, ...prev]);
      setActiveConversationId(newConvId);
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
        documents={sampleDocuments}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        selectedDocument={selectedDocument}
        onSelectDocument={handleSelectDocument}
        activities={recentActivities}
      />

      <ChatWindow
        onOpenSidebar={() => setIsSidebarOpen(true)}
        conversationTitle={activeConversation ? activeConversation.title : ''}
        messages={messages}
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
