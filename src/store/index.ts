import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { AppState, ChatSession, Message, Model } from '@/types';

const generateId = () => Math.random().toString(36).substring(2, 15);

// Build proxied URL: /api/proxy/{path}?target={baseUrl}
const proxyUrl = (baseUrl: string, path: string) => {
  const base = baseUrl.replace(/\/+$/, '');
  return `/api/proxy/${path}?target=${encodeURIComponent(base)}`;
};

const createNewSession = (): ChatSession => ({
  id: generateId(),
  title: 'New Chat',
  messages: [],
  model: '',
  createdAt: Date.now(),
  updatedAt: Date.now(),
});

const DEFAULT_MODELS: Model[] = [];

let abortController: AbortController | null = null;

export const useStore = create<AppState>()(persist((set, get) => ({
  // API Config
  apiConfig: {
    baseUrl: 'https://api.openai.com/v1',
    apiKey: '',
    isValid: null,
  },
  setApiConfig: (config) =>
    set((state) => ({
      apiConfig: { ...state.apiConfig, ...config },
    })),

  testApiKey: async () => {
    const { apiConfig } = get();
    try {
      const response = await fetch(proxyUrl(apiConfig.baseUrl, 'models'), {
        headers: {
          'Authorization': `Bearer ${apiConfig.apiKey}`,
          'Content-Type': 'application/json',
        },
      });
      const isValid = response.ok;
      set((state) => ({
        apiConfig: { ...state.apiConfig, isValid },
      }));
      if (isValid) {
        await get().fetchModels();
      }
      return isValid;
    } catch {
      set((state) => ({
        apiConfig: { ...state.apiConfig, isValid: false },
      }));
      return false;
    }
  },

  // Models
  availableModels: [...DEFAULT_MODELS],
  selectedModel: '',
  addCustomModel: (modelId) => {
    const { availableModels } = get();
    if (!availableModels.find((m) => m.id === modelId)) {
      set({
        availableModels: [
          ...availableModels,
          { id: modelId, name: modelId, isCustom: true },
        ],
      });
    }
  },
  removeCustomModel: (modelId) => {
    set((state) => ({
      availableModels: state.availableModels.filter((m) => m.id !== modelId),
    }));
  },
  setSelectedModel: (modelId) => {
    set({ selectedModel: modelId });
    // Also update current session model
    const { currentSessionId, sessions } = get();
    set({
      sessions: sessions.map((s) =>
        s.id === currentSessionId ? { ...s, model: modelId } : s
      ),
    });
  },
  fetchModels: async () => {
    const { apiConfig } = get();
    try {
      const response = await fetch(proxyUrl(apiConfig.baseUrl, 'models'), {
        headers: {
          'Authorization': `Bearer ${apiConfig.apiKey}`,
          'Content-Type': 'application/json',
        },
      });
      if (response.ok) {
        const data = await response.json();
        // Handle various API response formats
        const rawModels: { id?: string; name?: string; model?: string }[] =
          Array.isArray(data) ? data :
          Array.isArray(data.data) ? data.data :
          Array.isArray(data.models) ? data.models : [];

        const fetchedModels: Model[] = rawModels
          .map((m) => {
            const raw = m.id || m.model || m.name || '';
            const id = raw.replace(/^models\//, '');
            return id ? { id, name: id } : null;
          })
          .filter((m): m is Model => m !== null);

        const { availableModels } = get();
        const customModels = availableModels.filter((m) => m.isCustom);
        const existingIds = new Set(fetchedModels.map((m) => m.id));
        const merged = [
          ...fetchedModels,
          ...customModels.filter((m) => !existingIds.has(m.id)),
        ];
        set({ availableModels: merged.length > 0 ? merged : availableModels });
        if (merged.length > 0 && !get().selectedModel) {
          set({ selectedModel: merged[0].id });
        }
      }
    } catch (error) {
      console.error('Failed to fetch models:', error);
    }
  },

  // Chat
  sessions: [createNewSession()],
  currentSessionId: '',
  isStreaming: false,

  sendMessage: async (content) => {
    const { apiConfig, selectedModel, sessions, currentSessionId } = get();
    if (!apiConfig.apiKey || !content.trim()) return;

    // Ensure we have a current session
    let session = sessions.find((s) => s.id === currentSessionId);
    if (!session) {
      session = createNewSession();
      set({
        sessions: [session, ...sessions],
        currentSessionId: session.id,
      });
    }

    const userMessage: Message = {
      id: generateId(),
      role: 'user',
      content: content.trim(),
      timestamp: Date.now(),
    };

    const assistantMessage: Message = {
      id: generateId(),
      role: 'assistant',
      content: '',
      timestamp: Date.now(),
      model: selectedModel,
    };

    // Update session with user message
    const updatedMessages = [...session.messages, userMessage];
    const updatedSession = {
      ...session,
      messages: [...updatedMessages, assistantMessage],
      title:
        session.messages.length === 0
          ? content.trim().slice(0, 50) + (content.length > 50 ? '...' : '')
          : session.title,
      updatedAt: Date.now(),
    };

    set({
      sessions: get().sessions.map((s) =>
        s.id === session!.id ? updatedSession : s
      ),
      isStreaming: true,
    });

    abortController = new AbortController();

    try {
      const response = await fetch(proxyUrl(apiConfig.baseUrl, 'chat/completions'), {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${apiConfig.apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: selectedModel,
          messages: (() => {
            // Separate compacted and active messages
            const compacted = updatedMessages.filter((m) => m.isCompacted);
            const active = updatedMessages.filter((m) => !m.isCompacted);
            const apiMessages = [];
            if (compacted.length > 0) {
              apiMessages.push({
                role: 'system',
                content: `Previous conversation context: ${compacted.map((m) => `${m.role}: ${m.content.slice(0, 150)}`).join(' | ')}`,
              });
            }
            for (const m of active) {
              const base64Match = m.content.match(/data:([^;]+);base64,([^\s\]]+)/);
              if (base64Match && m.role === 'user') {
                const textContent = m.content.replace(/\[File:[^\]]*\]\n?data:[^;]+;base64,[^\s\]]+/g, '').trim();
                apiMessages.push({
                  role: m.role,
                  content: [
                    ...(textContent ? [{ type: 'text' as const, text: textContent }] : []),
                    { type: 'image_url' as const, image_url: { url: base64Match[0] } },
                  ],
                });
              } else {
                apiMessages.push({ role: m.role, content: m.content });
              }
            }
            return apiMessages;
          })(),
          stream: true,
          temperature: get().temperature,
          max_tokens: get().maxTokens || undefined,
        }),
        signal: abortController.signal,
      });

      if (!response.ok) {
        throw new Error(`API Error: ${response.status}`);
      }

      const reader = response.body?.getReader();
      const decoder = new TextDecoder();
      let fullContent = '';

      if (reader) {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          const chunk = decoder.decode(value);
          const lines = chunk.split('\n');

          for (const line of lines) {
            if (line.startsWith('data: ')) {
              const data = line.slice(6);
              if (data === '[DONE]') continue;
              try {
                const parsed = JSON.parse(data);
                const delta = parsed.choices?.[0]?.delta?.content;
                if (delta) {
                  fullContent += delta;
                  // Update assistant message content
                  set((state) => {
                    const targetSession = state.sessions.find(
                      (s) => s.id === session!.id
                    );
                    if (!targetSession) return state;
                    const updatedMsgs = targetSession.messages.map((m) =>
                      m.id === assistantMessage.id
                        ? { ...m, content: fullContent }
                        : m
                    );
                    return {
                      sessions: state.sessions.map((s) =>
                        s.id === session!.id
                          ? { ...s, messages: updatedMsgs }
                          : s
                      ),
                    };
                  });
                }
              } catch {
                // Ignore parse errors
              }
            }
          }
        }
      }

      // Finalize
      set((state) => {
        const targetSession = state.sessions.find(
          (s) => s.id === session!.id
        );
        if (!targetSession) return state;
        const finalMsgs = targetSession.messages.map((m) =>
          m.id === assistantMessage.id
            ? { ...m, content: fullContent, tokens: { prompt: 0, completion: 0, total: 0 } }
            : m
        );
        return {
          sessions: state.sessions.map((s) =>
            s.id === session!.id ? { ...s, messages: finalMsgs } : s
          ),
          isStreaming: false,
        };
      });
    } catch (error) {
      if ((error as Error).name !== 'AbortError') {
        // Update with error
        set((state) => {
          const targetSession = state.sessions.find(
            (s) => s.id === session!.id
          );
          if (!targetSession) return state;
          const errorMsgs = targetSession.messages.map((m) =>
            m.id === assistantMessage.id
              ? {
                  ...m,
                  content: `Error: ${(error as Error).message}`,
                  role: 'assistant' as const,
                }
              : m
          );
          return {
            sessions: state.sessions.map((s) =>
              s.id === session!.id ? { ...s, messages: errorMsgs } : s
            ),
            isStreaming: false,
          };
        });
      }
    }
  },

  stopStreaming: () => {
    if (abortController) {
      abortController.abort();
      abortController = null;
    }
    set({ isStreaming: false });
  },

  createNewSession: () => {
    const newSession = createNewSession();
    set((state) => ({
      sessions: [newSession, ...state.sessions],
      currentSessionId: newSession.id,
    }));
  },

  switchSession: (sessionId) => {
    const session = get().sessions.find((s) => s.id === sessionId);
    if (session) {
      set({
        currentSessionId: sessionId,
        selectedModel: session.model,
      });
    }
  },

  deleteSession: (sessionId) => {
    const { sessions, currentSessionId } = get();
    const filtered = sessions.filter((s) => s.id !== sessionId);
    if (filtered.length === 0) {
      const newSession = createNewSession();
      set({
        sessions: [newSession],
        currentSessionId: newSession.id,
      });
    } else {
      set({
        sessions: filtered,
        currentSessionId:
          currentSessionId === sessionId ? filtered[0].id : currentSessionId,
      });
    }
  },

  // Parameters
  temperature: 1,
  maxTokens: 128000,
  setTemperature: (value) => set({ temperature: value }),
  setMaxTokens: (value) => set({ maxTokens: value }),

  // Compaction - keep all messages visible, but mark old ones so API only gets summary + recent
  compactSession: () => {
    const { sessions, currentSessionId } = get();
    const session = sessions.find((s) => s.id === currentSessionId);
    if (!session || session.messages.length < 4) return;

    // Mark older messages as compacted (keep last 2 uncompacted)
    const messages = session.messages.map((m, i) =>
      i < session.messages.length - 2 ? { ...m, isCompacted: true } : m
    );

    set({
      sessions: sessions.map((s) =>
        s.id === currentSessionId ? { ...s, messages } : s
      ),
    });
  },

  // UI
  activeTab: 'playground',
  setActiveTab: (tab) => set({ activeTab: tab }),
}), {
  name: 'llm-playground',
  partialize: (state) => ({
    apiConfig: state.apiConfig,
    sessions: state.sessions,
    currentSessionId: state.currentSessionId,
    selectedModel: state.selectedModel,
    availableModels: state.availableModels,
    temperature: state.temperature,
    maxTokens: state.maxTokens,
  }),
}));

// Initialize with a session if empty
const state = useStore.getState();
if (!state.sessions.length || !state.currentSessionId) {
  const s = { id: generateId(), title: 'New Chat', messages: [] as Message[], model: '', createdAt: Date.now(), updatedAt: Date.now() };
  useStore.setState({ sessions: [s], currentSessionId: s.id });
}
