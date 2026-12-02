export const sampleDocuments = [
  {
    id: 'doc-ml',
    name: 'Machine Learning.pdf',
    type: 'PDF',
    date: 'Updated 2 days ago',
    status: 'Ready',
    size: '2.4 MB',
    icon: '📄',
  },
  {
    id: 'doc-dl',
    name: 'Deep Learning.pdf',
    type: 'PDF',
    date: 'Updated 5 days ago',
    status: 'Ready',
    size: '3.1 MB',
    icon: '📘',
  },
  {
    id: 'doc-py',
    name: 'Python Notes.txt',
    type: 'TXT',
    date: 'Updated 1 week ago',
    status: 'Ready',
    size: '48 KB',
    icon: '📝',
  },
];

export const suggestionCardsData = [
  {
    id: 'summarize',
    icon: '✨',
    title: 'Summarize Notes',
    description: 'Distill lengthy chapters into concise bullet-point takeaways.',
    prompt: 'Summarize the key concepts and main takeaways from my selected study notes.',
  },
  {
    id: 'explain',
    icon: '💡',
    title: 'Explain Concepts',
    description: 'Break down complex topics with clear, step-by-step examples.',
    prompt: 'Explain the core concepts in simple terms with a practical example.',
  },
  {
    id: 'practice',
    icon: '🎯',
    title: 'Practice Questions',
    description: 'Test your understanding with targeted review questions.',
    prompt: 'Create 5 practice questions based on my study material to test my knowledge.',
  },
  {
    id: 'find',
    icon: '🔍',
    title: 'Find Information',
    description: 'Locate definitions, formulas, and specific details quickly.',
    prompt: 'Find and list the key definitions and formulas mentioned in my notes.',
  },
];
