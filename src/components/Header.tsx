import { useState } from 'react';
import { Settings } from 'lucide-react';
import SettingsDialog from '@/components/SettingsDialog';

export default function Header() {
  const [settingsOpen, setSettingsOpen] = useState(false);

  return (
    <>
      <header
        className="fixed top-0 left-0 right-0 flex items-center justify-between px-5"
        style={{
          height: 48,
          zIndex: 50,
          backgroundColor: 'rgba(255, 255, 255, 0.03)',
          backdropFilter: 'blur(16px)',
          WebkitBackdropFilter: 'blur(16px)',
          borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
        }}
      >
        {/* Left: Brand */}
        <div className="flex items-center gap-2">
          <span
            className="text-sm font-medium tracking-wide"
            style={{ color: '#FFFFFF', fontSize: 14 }}
          >
            Chat
          </span>
          <span
            className="px-2 py-0.5 text-xs font-medium rounded-full"
            style={{
              backgroundColor: 'rgba(255, 255, 255, 0.05)',
              border: '1px solid rgba(255, 255, 255, 0.08)',
              color: 'rgba(255, 255, 255, 0.6)',
              fontSize: 11,
            }}
          >
            Playground
          </span>
        </div>

        {/* Right */}
        <div className="flex items-center gap-2">
          <span
            className="px-2.5 py-1 text-xs rounded-full"
            style={{
              backgroundColor: 'rgba(255, 255, 255, 0.05)',
              border: '1px solid rgba(255, 255, 255, 0.08)',
              color: 'rgba(255, 255, 255, 0.6)',
              fontSize: 12,
            }}
          >
            Personal
          </span>
          <button
            onClick={() => setSettingsOpen(true)}
            className="p-1.5 rounded-md transition-all duration-200"
            style={{ color: 'rgba(255, 255, 255, 0.6)' }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.05)';
              e.currentTarget.style.color = '#FFFFFF';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = 'transparent';
              e.currentTarget.style.color = 'rgba(255, 255, 255, 0.6)';
            }}
          >
            <Settings size={16} />
          </button>
        </div>
      </header>

      <SettingsDialog open={settingsOpen} onOpenChange={setSettingsOpen} />
    </>
  );
}
