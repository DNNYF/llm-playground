import type { Message } from '@/types';
import { User, Bot, Sparkles, Copy, Check } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { useState } from 'react';

interface MessageBubbleProps {
  message: Message;
  isStreaming?: boolean;
}

function CodeBlock({ className, children }: { className?: string; children?: React.ReactNode }) {
  const [copied, setCopied] = useState(false);
  const lang = className?.replace('language-', '') || '';
  const code = String(children).replace(/\n$/, '');

  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="my-3 rounded-lg overflow-hidden" style={{ backgroundColor: 'rgba(0, 0, 0, 0.4)', border: '1px solid rgba(255, 255, 255, 0.08)' }}>
      <div className="flex items-center justify-between px-3 py-1.5" style={{ backgroundColor: 'rgba(255, 255, 255, 0.04)', borderBottom: '1px solid rgba(255, 255, 255, 0.06)' }}>
        <span className="text-xs" style={{ color: 'rgba(255, 255, 255, 0.4)', fontSize: 11 }}>{lang}</span>
        <button onClick={handleCopy} className="flex items-center gap-1 text-xs transition-all" style={{ color: 'rgba(255, 255, 255, 0.4)' }}>
          {copied ? <Check size={12} /> : <Copy size={12} />}
          {copied ? 'Copied' : 'Copy'}
        </button>
      </div>
      <pre className="p-3 overflow-x-auto custom-scrollbar" style={{ margin: 0 }}>
        <code style={{ color: 'rgba(255, 255, 255, 0.85)', fontSize: 13, fontFamily: "'JetBrains Mono', monospace", lineHeight: 1.6 }}>
          {code}
        </code>
      </pre>
    </div>
  );
}

export default function MessageBubble({ message, isStreaming }: MessageBubbleProps) {
  const isUser = message.role === 'user';
  const isSystem = message.role === 'system';

  if (isSystem) {
    return (
      <div className="flex items-center justify-center py-3">
        <div className="flex items-center gap-2 px-4 py-2 rounded-full" style={{ backgroundColor: 'rgba(255, 255, 255, 0.03)', border: '1px solid rgba(255, 255, 255, 0.06)' }}>
          <Sparkles size={12} style={{ color: 'rgba(255, 255, 255, 0.35)' }} />
          <span className="text-xs italic" style={{ color: 'rgba(255, 255, 255, 0.35)', fontSize: 11 }}>Compacted conversation</span>
        </div>
      </div>
    );
  }

  return (
    <div className={`flex gap-3 ${isUser ? 'flex-row-reverse' : 'flex-row'}`} style={{ padding: '12px 0' }}>
      {/* Avatar */}
      <div
        className="flex-shrink-0 flex items-center justify-center rounded-full"
        style={{ width: 28, height: 28, backgroundColor: isUser ? 'rgba(255, 255, 255, 0.1)' : 'rgba(255, 255, 255, 0.06)', border: '1px solid rgba(255, 255, 255, 0.08)' }}
      >
        {isUser ? <User size={14} style={{ color: '#FFFFFF' }} /> : <Bot size={14} style={{ color: 'rgba(255, 255, 255, 0.7)' }} />}
      </div>

      {/* Content */}
      <div className={`flex-1 max-w-[85%] ${isUser ? 'text-right' : 'text-left'}`}>
        {isUser ? (
          <div
            className="inline-block px-4 py-2.5 rounded-2xl text-left"
            style={{ backgroundColor: 'rgba(255, 255, 255, 0.08)', border: '1px solid rgba(255, 255, 255, 0.1)', maxWidth: '100%', wordBreak: 'break-word' }}
          >
            <p className="whitespace-pre-wrap leading-relaxed" style={{ color: '#FFFFFF', fontSize: 14, lineHeight: 1.6 }}>
              {message.content.replace(/data:[^;]+;base64,[^\s\]]+/g, '[image data]')}
            </p>
          </div>
        ) : (
          <div className="text-left prose-dark">
            {message.model && (
              <span className="mb-1 inline-block text-xs" style={{ color: 'rgba(255, 255, 255, 0.25)', fontSize: 10 }}>{message.model}</span>
            )}
            <ReactMarkdown
              components={{
                code({ className, children, ...props }) {
                  const isBlock = className || String(children).includes('\n');
                  if (isBlock) {
                    return <CodeBlock className={className}>{children}</CodeBlock>;
                  }
                  return (
                    <code
                      {...props}
                      style={{ backgroundColor: 'rgba(255, 255, 255, 0.08)', padding: '2px 6px', borderRadius: 4, fontSize: 13, fontFamily: "'JetBrains Mono', monospace", color: '#e2e8f0' }}
                    >
                      {children}
                    </code>
                  );
                },
                p({ children }) {
                  return <p style={{ color: 'rgba(255, 255, 255, 0.85)', fontSize: 14, lineHeight: 1.7, margin: '8px 0' }}>{children}</p>;
                },
                ul({ children }) {
                  return <ul style={{ color: 'rgba(255, 255, 255, 0.85)', fontSize: 14, paddingLeft: 20, margin: '8px 0' }}>{children}</ul>;
                },
                ol({ children }) {
                  return <ol style={{ color: 'rgba(255, 255, 255, 0.85)', fontSize: 14, paddingLeft: 20, margin: '8px 0' }}>{children}</ol>;
                },
                li({ children }) {
                  return <li style={{ marginBottom: 4 }}>{children}</li>;
                },
                h1({ children }) {
                  return <h1 style={{ color: '#FFFFFF', fontSize: 20, fontWeight: 600, margin: '16px 0 8px' }}>{children}</h1>;
                },
                h2({ children }) {
                  return <h2 style={{ color: '#FFFFFF', fontSize: 18, fontWeight: 600, margin: '14px 0 6px' }}>{children}</h2>;
                },
                h3({ children }) {
                  return <h3 style={{ color: '#FFFFFF', fontSize: 16, fontWeight: 600, margin: '12px 0 4px' }}>{children}</h3>;
                },
                blockquote({ children }) {
                  return <blockquote style={{ borderLeft: '3px solid rgba(255,255,255,0.2)', paddingLeft: 12, margin: '8px 0', color: 'rgba(255,255,255,0.6)' }}>{children}</blockquote>;
                },
                a({ children, href }) {
                  return <a href={href} target="_blank" rel="noreferrer" style={{ color: '#60a5fa', textDecoration: 'underline' }}>{children}</a>;
                },
              }}
            >
              {message.content}
            </ReactMarkdown>
            {isStreaming && message.content.length > 0 && (
              <span className="inline-block ml-0.5 animate-pulse" style={{ width: 6, height: 14, backgroundColor: 'rgba(255, 255, 255, 0.6)', borderRadius: 1, verticalAlign: 'middle' }} />
            )}
          </div>
        )}
      </div>
    </div>
  );
}
