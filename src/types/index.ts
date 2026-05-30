export interface Message {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: number;
  model?: string;
  tokens?: {
    prompt: number;
    completion: number;
    total: number;
  };
  isCompacted?: boolean;
}

export interface Model {
  id: string;
  name: string;
  provider?: string;
  isCustom?: boolean;
}

export interface ApiConfig {
  baseUrl: string;
  apiKey: string;
  isValid: boolean | null;
}

export interface ChatSession {
  id: string;
  title: string;
  messages: Message[];
  model: string;
  createdAt: number;
  updatedAt: number;
}

export interface AppState {
  // API Config
  apiConfig: ApiConfig;
  setApiConfig: (config: Partial<ApiConfig>) => void;
  testApiKey: () => Promise<boolean>;

  // Models
  availableModels: Model[];
  selectedModel: string;
  addCustomModel: (modelId: string) => void;
  removeCustomModel: (modelId: string) => void;
  setSelectedModel: (modelId: string) => void;
  fetchModels: () => Promise<void>;

  // Chat
  sessions: ChatSession[];
  currentSessionId: string;
  isStreaming: boolean;
  sendMessage: (content: string) => Promise<void>;
  stopStreaming: () => void;
  createNewSession: () => void;
  switchSession: (sessionId: string) => void;
  deleteSession: (sessionId: string) => void;

  // Parameters
  temperature: number;
  maxTokens: number;
  setTemperature: (value: number) => void;
  setMaxTokens: (value: number) => void;

  // Compaction
  compactSession: () => void;

  // UI
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export interface OpenAIModel {
  id: string;
  object: string;
  created: number;
  owned_by: string;
}

export interface OpenAIChoice {
  index: number;
  delta: {
    role?: string;
    content?: string;
  };
  finish_reason: string | null;
}

export interface OpenAIStreamResponse {
  id: string;
  object: string;
  created: number;
  model: string;
  choices: OpenAIChoice[];
}
