import { useStore } from '@/store';
import { Plus, Trash2 } from 'lucide-react';

export default function LeftSidebar() {
  const {
    sessions,
    currentSessionId,
    switchSession,
    createNewSession,
    deleteSession,
  } = useStore();

  return (
    <div
      className="flex flex-col h-full overflow-hidden"
      style={{
        backgroundColor: 'rgba(255, 255, 255, 0.03)',
        backdropFilter: 'blur(16px)',
        WebkitBackdropFilter: 'blur(16px)',
        borderRight: '1px solid rgba(255, 255, 255, 0.08)',
      }}
    >
      {/* New Chat Button */}
      <div className="p-4 pb-2">
        <button
          onClick={createNewSession}
          className="flex items-center gap-2 w-full px-3 py-2.5 text-xs font-medium rounded-lg transition-all duration-200"
          style={{
            backgroundColor: 'rgba(255, 255, 255, 0.08)',
            border: '1px solid rgba(255, 255, 255, 0.1)',
            color: '#FFFFFF',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.12)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.08)';
          }}
        >
          <Plus size={14} />
          New Chat
        </button>
      </div>

      {/* Sessions List */}
      <div className="flex-1 overflow-y-auto custom-scrollbar px-4 pb-4 space-y-1">
        <label
          className="text-xs font-medium uppercase tracking-wider block mb-2"
          style={{ color: 'rgba(255, 255, 255, 0.35)', fontSize: 11 }}
        >
          Sessions
        </label>
        {sessions.map((session) => (
          <div
            key={session.id}
            onClick={() => switchSession(session.id)}
            className="group flex items-center justify-between px-2.5 py-2 rounded-lg cursor-pointer transition-all duration-200"
            style={{
              backgroundColor:
                session.id === currentSessionId
                  ? 'rgba(255, 255, 255, 0.08)'
                  : 'transparent',
            }}
            onMouseEnter={(e) => {
              if (session.id !== currentSessionId) {
                e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.04)';
              }
            }}
            onMouseLeave={(e) => {
              if (session.id !== currentSessionId) {
                e.currentTarget.style.backgroundColor = 'transparent';
              }
            }}
          >
            <span
              className="text-xs truncate flex-1"
              style={{
                color:
                  session.id === currentSessionId
                    ? '#FFFFFF'
                    : 'rgba(255, 255, 255, 0.5)',
                fontSize: 12,
              }}
            >
              {session.title}
            </span>
            <button
              onClick={(e) => {
                e.stopPropagation();
                deleteSession(session.id);
              }}
              className="opacity-0 group-hover:opacity-100 p-1 rounded transition-all duration-200"
              style={{ color: 'rgba(255, 255, 255, 0.35)' }}
              onMouseEnter={(e) => {
                e.currentTarget.style.color = '#EF4444';
              }}
            >
              <Trash2 size={12} />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
