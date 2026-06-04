export interface UploadedFile {
  id: string;
  name: string;
  type: 'image' | 'video' | 'audio' | 'document';
  size: string;
  url?: string;
  extractedText?: string;
}

export interface ModelOption {
  id: string;
  name: string;
  description: string;
  tier: 'Flagship' | 'Agentic' | 'Balanced' | 'Everyday' | 'Ultra-Fast';
}

export interface Message {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: string;
  files?: UploadedFile[];
  coalitionLogs?: string[];
  mediaLayout?: {
    type: 'image' | 'video' | 'layout';
    prompt: string;
    model: string;
    status: 'generating' | 'completed';
    src?: string;
    params?: Record<string, string | number>;
  };
}

export interface ChatSession {
  id: string;
  title: string;
  modelId: string;
  messages: Message[];
  systemPrompt: string;
  temperature: number;
  stream: boolean;
  createdAt: string;
}

export interface CodeTemplate {
  name: string;
  description: string;
  icon: string;
  code: (modelId: string, prompt: string, stream: boolean, temperature: number, systemPrompt: string) => string;
}
