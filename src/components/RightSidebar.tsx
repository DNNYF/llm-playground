import { useStore } from '@/store';
import {
  Coins,
  MessageSquare,
  Wrench,
  Flame,
  Terminal,
  Code,
} from 'lucide-react';
import { useState } from 'react';

export default function RightSidebar() {
  const {
    sessions,
    currentSessionId,
    maxTokens,
    compactSession,
  } = useStore();

  const [functionsEnabled, setFunctionsEnabled] = useState(false);
  const [codeInterpreterEnabled, setCodeInterpreterEnabled] = useState(false);

  const currentSession = sessions.find((s) => s.id === currentSessionId);
  const messages = currentSession?.messages || [];
  const userMessages = messages.filter((m) => m.role === 'user');
  const assistantMessages = messages.filter((m) => m.role === 'assistant');
  const compactedMessages = messages.filter((m) => m.isCompacted);

  // Rough token estimation (1 token ~ 4 chars)
  const totalChars = messages.reduce((acc, m) => acc + m.content.length, 0);
  const estimatedTokens = Math.ceil(totalChars / 4);
  const tokenPercentage = Math.min((estimatedTokens / maxTokens) * 100, 100);

  const getTokenColor = () => {
    if (tokenPercentage > 80) return '#EF4444';
    if (tokenPercentage > 50) return '#F59E0B';
    return '#22C55E';
  };

  return (
    <div
      className="flex flex-col h-full overflow-hidden"
      style={{
        backgroundColor: 'rgba(255, 255, 255, 0.03)',
        backdropFilter: 'blur(16px)',
        WebkitBackdropFilter: 'blur(16px)',
        borderLeft: '1px solid rgba(255, 255, 255, 0.08)',
      }}
    >
      <div className="flex-1 overflow-y-auto custom-scrollbar p-4 space-y-6">
        {/* Tokens Section */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <label
              className="flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider"
              style={{ color: 'rgba(255, 255, 255, 0.35)', fontSize: 11 }}
            >
              <Coins size={12} />
              Tokens
            </label>
            {compactedMessages.length > 0 && (
              <span
                className="flex items-center gap-1 px-1.5 py-0.5 rounded text-xs"
                style={{
                  color: '#F59E0B',
                  backgroundColor: 'rgba(245, 158, 11, 0.1)',
                  fontSize: 10,
                }}
              >
                <Flame size={10} />
                Compacted
              </span>
            )}
          </div>

          {/* Token Progress Bar */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span
                className="text-sm font-medium"
                style={{
                  color: '#FFFFFF',
                  fontFamily: "'JetBrains Mono', monospace",
                  fontSize: 13,
                }}
              >
                {estimatedTokens.toLocaleString()}
              </span>
              <span
                className="text-xs"
                style={{
                  color: 'rgba(255, 255, 255, 0.35)',
                  fontFamily: "'JetBrains Mono', monospace",
                  fontSize: 11,
                }}
              >
                / {maxTokens.toLocaleString()}
              </span>
            </div>
            <div
              className="w-full rounded-full overflow-hidden"
              style={{
                height: 4,
                backgroundColor: 'rgba(255, 255, 255, 0.05)',
              }}
            >
              <div
                className="h-full rounded-full transition-all duration-500"
                style={{
                  width: `${tokenPercentage}%`,
                  backgroundColor: getTokenColor(),
                }}
              />
            </div>
            <p
              className="text-xs"
              style={{ color: 'rgba(255, 255, 255, 0.25)', fontSize: 10 }}
            >
              Estimated tokens (Caveman mode)
            </p>
          </div>
        </div>

        {/* Messages Section */}
        <div className="space-y-3">
          <label
            className="flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider"
            style={{ color: 'rgba(255, 255, 255, 0.35)', fontSize: 11 }}
          >
            <MessageSquare size={12} />
            Messages
          </label>
          <div className="space-y-2">
            <div
              className="flex items-center justify-between px-3 py-2 rounded-lg"
              style={{ backgroundColor: 'rgba(255, 255, 255, 0.03)' }}
            >
              <span className="text-xs" style={{ color: 'rgba(255, 255, 255, 0.5)' }}>
                User
              </span>
              <span
                className="text-xs font-medium"
                style={{
                  color: '#FFFFFF',
                  fontFamily: "'JetBrains Mono', monospace",
                  fontSize: 12,
                }}
              >
                {userMessages.length}
              </span>
            </div>
            <div
              className="flex items-center justify-between px-3 py-2 rounded-lg"
              style={{ backgroundColor: 'rgba(255, 255, 255, 0.03)' }}
            >
              <span className="text-xs" style={{ color: 'rgba(255, 255, 255, 0.5)' }}>
                Assistant
              </span>
              <span
                className="text-xs font-medium"
                style={{
                  color: '#FFFFFF',
                  fontFamily: "'JetBrains Mono', monospace",
                  fontSize: 12,
                }}
              >
                {assistantMessages.length}
              </span>
            </div>
            <div
              className="flex items-center justify-between px-3 py-2 rounded-lg"
              style={{ backgroundColor: 'rgba(255, 255, 255, 0.03)' }}
            >
              <span className="text-xs" style={{ color: 'rgba(255, 255, 255, 0.5)' }}>
                Total
              </span>
              <span
                className="text-xs font-medium"
                style={{
                  color: '#FFFFFF',
                  fontFamily: "'JetBrains Mono', monospace",
                  fontSize: 12,
                }}
              >
                {messages.length}
              </span>
            </div>
          </div>
        </div>

        {/* Compact Button */}
        {messages.length > 4 && (
          <button
            onClick={compactSession}
            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-xs font-medium transition-all duration-200"
            style={{
              backgroundColor: 'rgba(255, 255, 255, 0.05)',
              border: '1px solid rgba(255, 255, 255, 0.08)',
              color: 'rgba(255, 255, 255, 0.7)',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.1)';
              e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.15)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.05)';
              e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.08)';
            }}
          >
            <Flame size={14} />
            Compact Session
          </button>
        )}

        {/* Tools Section */}
        <div className="space-y-3">
          <label
            className="flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider"
            style={{ color: 'rgba(255, 255, 255, 0.35)', fontSize: 11 }}
          >
            <Wrench size={12} />
            Tools
          </label>
          <div className="space-y-2">
            {/* Functions Toggle */}
            <div
              className="flex items-center justify-between px-3 py-2.5 rounded-lg"
              style={{ backgroundColor: 'rgba(255, 255, 255, 0.03)' }}
            >
              <div className="flex items-center gap-2">
                <Terminal size={13} style={{ color: 'rgba(255, 255, 255, 0.5)' }} />
                <span className="text-xs" style={{ color: 'rgba(255, 255, 255, 0.7)' }}>
                  Functions
                </span>
              </div>
              <button
                onClick={() => setFunctionsEnabled(!functionsEnabled)}
                className="relative w-8 h-4.5 rounded-full transition-all duration-200"
                style={{
                  height: 18,
                  backgroundColor: functionsEnabled
                    ? 'rgba(34, 197, 94, 0.3)'
                    : 'rgba(255, 255, 255, 0.1)',
                }}
              >
                <div
                  className="absolute top-0.5 rounded-full transition-all duration-200"
                  style={{
                    width: 14,
                    height: 14,
                    left: functionsEnabled ? 16 : 2,
                    backgroundColor: functionsEnabled ? '#22C55E' : 'rgba(255, 255, 255, 0.4)',
                  }}
                />
              </button>
            </div>

            {/* Code Interpreter Toggle */}
            <div
              className="flex items-center justify-between px-3 py-2.5 rounded-lg"
              style={{ backgroundColor: 'rgba(255, 255, 255, 0.03)' }}
            >
              <div className="flex items-center gap-2">
                <Code size={13} style={{ color: 'rgba(255, 255, 255, 0.5)' }} />
                <span className="text-xs" style={{ color: 'rgba(255, 255, 255, 0.7)' }}>
                  Code Interpreter
                </span>
              </div>
              <button
                onClick={() => setCodeInterpreterEnabled(!codeInterpreterEnabled)}
                className="relative rounded-full transition-all duration-200"
                style={{
                  width: 32,
                  height: 18,
                  backgroundColor: codeInterpreterEnabled
                    ? 'rgba(34, 197, 94, 0.3)'
                    : 'rgba(255, 255, 255, 0.1)',
                }}
              >
                <div
                  className="absolute top-0.5 rounded-full transition-all duration-200"
                  style={{
                    width: 14,
                    height: 14,
                    left: codeInterpreterEnabled ? 16 : 2,
                    backgroundColor: codeInterpreterEnabled ? '#22C55E' : 'rgba(255, 255, 255, 0.4)',
                  }}
                />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
