export const sampleConversations = [
  {
    id: 'conv-1',
    title: 'Supervised vs. Unsupervised Learning',
    updatedAt: 'Today, 10:15 AM',
    documentId: 'doc-ml',
    messages: [
      {
        id: 'm-1',
        sender: 'user',
        text: 'What is the main difference between supervised and unsupervised learning in Machine Learning.pdf?',
        timestamp: '10:15 AM',
      },
      {
        id: 'm-2',
        sender: 'assistant',
        text: 'Frontend Prototype Notice: Your question has been added to the conversation history. AI-powered answers grounded in your study materials are planned for a future milestone.',
        timestamp: '10:15 AM',
      },
    ],
  },
  {
    id: 'conv-2',
    title: 'Python Data Structures Review',
    updatedAt: 'Yesterday',
    documentId: 'doc-py',
    messages: [
      {
        id: 'm-3',
        sender: 'user',
        text: 'Summarize the list and dictionary sections from Python Notes.txt.',
        timestamp: '4:30 PM',
      },
      {
        id: 'm-4',
        sender: 'assistant',
        text: 'Frontend Prototype Notice: Your message is saved locally in this session. AI summarization and document retrieval will be connected in upcoming weeks.',
        timestamp: '4:30 PM',
      },
    ],
  },
];

export const recentActivities = [
  {
    id: 'act-1',
    action: 'Selected study material',
    target: 'Machine Learning.pdf',
    time: 'Today, 10:14 AM',
  },
  {
    id: 'act-2',
    action: 'Reviewed notes',
    target: 'Python Notes.txt',
    time: 'Yesterday, 4:28 PM',
  },
  {
    id: 'act-3',
    action: 'Added to library',
    target: 'Deep Learning.pdf',
    time: '5 days ago',
  },
];
