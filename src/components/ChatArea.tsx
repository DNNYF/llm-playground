import { useState, useRef, useEffect } from 'react';
import { useStore } from '@/store';
import MessageBubble from './MessageBubble';
import OrbPulse from './OrbPulse';
import {
  Send,
  Square,
  Image,
  ChevronUp,
  X,
  ArrowDown,
} from 'lucide-react';

export default function ChatArea() {
  const {
    sessions,
    currentSessionId,
    isStreaming,
    sendMessage,
    stopStreaming,
    selectedModel,
    availableModels,
    setSelectedModel,
  } = useStore();

  const [input, setInput] = useState('');
  const [showModelDropdown, setShowModelDropdown] = useState(false);
  const [modelSearch, setModelSearch] = useState('');
  const [attachedFile, setAttachedFile] = useState<{ name: string; content: string } | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [showScrollBtn, setShowScrollBtn] = useState(false);
  const isAtBottom = useRef(true);

  const currentSession = sessions.find((s) => s.id === currentSessionId);
  const messages = currentSession?.messages || [];
  const hasMessages = messages.length > 0;

  const filteredModels = availableModels.filter((m) =>
    m.id.toLowerCase().includes(modelSearch.toLowerCase())
  );

  useEffect(() => {
    const textarea = textareaRef.current;
    if (textarea) {
      textarea.style.height = 'auto';
      textarea.style.height = `${Math.min(textarea.scrollHeight, 200)}px`;
    }
  }, [input]);

  useEffect(() => {
    if (isAtBottom.current) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages]);

  const handleScroll = () => {
    const el = scrollContainerRef.current;
    if (!el) return;
    const atBottom = el.scrollHeight - el.scrollTop - el.clientHeight < 80;
    isAtBottom.current = atBottom;
    setShowScrollBtn(!atBottom);
  };

  useEffect(() => {
    if (showModelDropdown && searchInputRef.current) searchInputRef.current.focus();
  }, [showModelDropdown]);

  const handleSend = async () => {
    const text = input.trim();
    if ((!text && !attachedFile) || isStreaming) return;
    let content = text;
    if (attachedFile) {
      content = `${text ? text + '\n\n' : ''}[File: ${attachedFile.name}]\n${attachedFile.content}`;
    }
    setInput('');
    setAttachedFile(null);
    if (textareaRef.current) textareaRef.current.style.height = 'auto';
    isAtBottom.current = true;
    setShowScrollBtn(false);
    await sendMessage(content);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setAttachedFile({ name: file.name, content: reader.result as string });
    };
    // Read as text for text files, base64 for images
    if (file.type.startsWith('image/')) {
      reader.readAsDataURL(file);
    } else {
      reader.readAsText(file);
    }
    e.target.value = '';
  };

  return (
    <div className="flex flex-col h-full">
      {/* Messages Area - scrollable */}
      <div ref={scrollContainerRef} onScroll={handleScroll} className="flex-1 min-h-0 overflow-y-auto custom-scrollbar px-6 pb-4">
        {!hasMessages ? (
          <div className="flex flex-col items-center justify-center h-full gap-6">
            <OrbPulse />
            <p style={{ color: 'rgba(255, 255, 255, 0.35)', fontSize: 14 }}>Ask anything</p>
          </div>
        ) : (
          <div className="max-w-3xl mx-auto pt-6 pb-4">
            {messages.map((message) => (
              <MessageBubble
                key={message.id}
                message={message}
                isStreaming={
                  isStreaming &&
                  message.role === 'assistant' &&
                  message.id === messages[messages.length - 1]?.id &&
                  message.content.length > 0
                }
              />
            ))}
            {isStreaming &&
              messages[messages.length - 1]?.role === 'assistant' &&
              messages[messages.length - 1]?.content.length === 0 && (
                <div className="flex gap-3 py-3">
                  <div className="flex-shrink-0 flex items-center justify-center rounded-full animate-pulse" style={{ width: 28, height: 28, backgroundColor: 'rgba(255, 255, 255, 0.06)', border: '1px solid rgba(255, 255, 255, 0.08)' }} />
                  <div className="flex items-center gap-1">
                    {[0, 150, 300].map((delay) => (
                      <span key={delay} className="animate-pulse" style={{ width: 6, height: 6, borderRadius: '50%', backgroundColor: 'rgba(255, 255, 255, 0.3)', animationDelay: `${delay}ms` }} />
                    ))}
                  </div>
                </div>
              )}
            <div ref={messagesEndRef} />
          </div>
        )}
      </div>

      {/* Scroll to bottom button */}
      {showScrollBtn && hasMessages && (
        <div className="flex justify-center -mt-12 mb-2 relative" style={{ zIndex: 15 }}>
          <button
            onClick={() => { isAtBottom.current = true; setShowScrollBtn(false); messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' }); }}
            className="p-2 rounded-full transition-all duration-200"
            style={{ backgroundColor: 'rgba(255, 255, 255, 0.1)', border: '1px solid rgba(255, 255, 255, 0.15)', color: '#FFFFFF' }}
          >
            <ArrowDown size={16} />
          </button>
        </div>
      )}

      {/* Input Area - not absolute, just at bottom */}
      <div className="flex-shrink-0 px-4 pb-4">
        <div className="max-w-3xl mx-auto">
          <div
            className="rounded-2xl p-3"
            style={{
              backgroundColor: 'rgba(255, 255, 255, 0.04)',
              backdropFilter: 'blur(16px)',
              WebkitBackdropFilter: 'blur(16px)',
              border: '1px solid rgba(255, 255, 255, 0.08)',
              boxShadow: '0px 4px 24px rgba(0, 0, 0, 0.4)',
            }}
          >
            {/* Attached file preview */}
            {attachedFile && (
              <div className="flex items-center gap-2 mb-2 px-2 py-1.5 rounded-lg" style={{ backgroundColor: 'rgba(255, 255, 255, 0.05)' }}>
                <Image size={12} style={{ color: 'rgba(255, 255, 255, 0.5)' }} />
                <span className="text-xs flex-1 truncate" style={{ color: 'rgba(255, 255, 255, 0.6)' }}>{attachedFile.name}</span>
                <button onClick={() => setAttachedFile(null)} style={{ color: 'rgba(255, 255, 255, 0.4)' }}><X size={12} /></button>
              </div>
            )}

            <textarea
              ref={textareaRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Type your message..."
              rows={1}
              className="w-full bg-transparent outline-none resize-none text-sm mb-2"
              style={{ color: '#FFFFFF', fontSize: 14, lineHeight: 1.5, maxHeight: 200 }}
            />

            {/* Bottom toolbar */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                {/* Model Dropdown */}
                <div className="relative">
                  <button
                    onClick={() => { setShowModelDropdown(!showModelDropdown); setModelSearch(''); }}
                    className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs transition-all duration-200"
                    style={{ backgroundColor: 'rgba(255, 255, 255, 0.06)', border: '1px solid rgba(255, 255, 255, 0.1)', color: 'rgba(255, 255, 255, 0.7)', fontSize: 12 }}
                  >
                    {selectedModel || 'Select model'}
                    <ChevronUp size={12} />
                  </button>

                  {showModelDropdown && (
                    <>
                      <div className="fixed inset-0" style={{ zIndex: 30 }} onClick={() => setShowModelDropdown(false)} />
                      <div
                        className="absolute bottom-full left-0 mb-2 rounded-xl overflow-hidden"
                        style={{ backgroundColor: 'rgba(20, 20, 20, 0.98)', backdropFilter: 'blur(16px)', border: '1px solid rgba(255, 255, 255, 0.1)', boxShadow: '0px 8px 32px rgba(0, 0, 0, 0.6)', zIndex: 40, minWidth: 240, maxHeight: 320 }}
                      >
                        <div className="p-2" style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.06)' }}>
                          <input
                            ref={searchInputRef}
                            type="text"
                            value={modelSearch}
                            onChange={(e) => setModelSearch(e.target.value)}
                            placeholder="Search models..."
                            className="w-full px-3 py-2 rounded-lg outline-none text-xs"
                            style={{ backgroundColor: 'rgba(255, 255, 255, 0.05)', border: '1px solid rgba(255, 255, 255, 0.08)', color: '#FFFFFF', fontSize: 12 }}
                          />
                        </div>
                        <div className="overflow-y-auto custom-scrollbar" style={{ maxHeight: 250 }}>
                          {filteredModels.length === 0 ? (
                            <div className="px-3 py-4 text-center text-xs" style={{ color: 'rgba(255, 255, 255, 0.35)' }}>No models found</div>
                          ) : (
                            filteredModels.map((model) => (
                              <button
                                key={model.id}
                                onClick={() => { setSelectedModel(model.id); setShowModelDropdown(false); }}
                                className="w-full text-left px-3 py-2 text-xs transition-all duration-150"
                                style={{ color: model.id === selectedModel ? '#FFFFFF' : 'rgba(255, 255, 255, 0.6)', backgroundColor: model.id === selectedModel ? 'rgba(255, 255, 255, 0.08)' : 'transparent' }}
                                onMouseEnter={(e) => { if (model.id !== selectedModel) e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.04)'; }}
                                onMouseLeave={(e) => { if (model.id !== selectedModel) e.currentTarget.style.backgroundColor = 'transparent'; }}
                              >
                                {model.id}
                              </button>
                            ))
                          )}
                        </div>
                      </div>
                    </>
                  )}
                </div>

                {/* File button */}
                <input ref={fileInputRef} type="file" className="hidden" onChange={handleFileSelect} />
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs transition-all duration-200"
                  style={{ color: 'rgba(255, 255, 255, 0.4)' }}
                  onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.06)'; e.currentTarget.style.color = 'rgba(255, 255, 255, 0.7)'; }}
                  onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = 'transparent'; e.currentTarget.style.color = 'rgba(255, 255, 255, 0.4)'; }}
                >
                  <Image size={14} />
                  File
                </button>
              </div>

              {/* Send/Stop */}
              <button
                onClick={isStreaming ? stopStreaming : handleSend}
                disabled={!isStreaming && !input.trim() && !attachedFile}
                className="p-2 rounded-lg transition-all duration-200 disabled:opacity-30"
                style={{ backgroundColor: isStreaming ? 'rgba(239, 68, 68, 0.15)' : 'rgba(255, 255, 255, 0.1)', color: isStreaming ? '#EF4444' : '#FFFFFF' }}
              >
                {isStreaming ? <Square size={16} /> : <Send size={16} />}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
