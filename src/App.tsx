import GridBackground from '@/components/GridBackground';
import Header from '@/components/Header';
import LeftSidebar from '@/components/LeftSidebar';
import ChatArea from '@/components/ChatArea';
import { useStore } from '@/store';
import { Circle } from 'lucide-react';
import './App.css';

export default function App() {
  const { apiConfig } = useStore();
  const isConnected = apiConfig.isValid === true;

  return (
    <div className="relative w-screen h-screen overflow-hidden" style={{ backgroundColor: '#050505' }}>
      {/* Background Shader */}
      <GridBackground />

      {/* UI Layer */}
      <div className="relative flex flex-col h-full" style={{ zIndex: 10 }}>
        {/* Header */}
        <Header />

        {/* Main Content */}
        <div className="flex flex-1 min-h-0 pt-[48px]">
          {/* Left Sidebar - Sessions */}
          <div className="flex-shrink-0 overflow-hidden" style={{ width: 240 }}>
            <LeftSidebar />
          </div>

          {/* Center - Chat Area */}
          <div className="flex-1 min-w-0 min-h-0 overflow-hidden">
            <ChatArea />
          </div>
        </div>

        {/* Footer Status Bar */}
        <div
          className="flex items-center justify-end px-4 py-1.5"
          style={{
            backgroundColor: 'rgba(255, 255, 255, 0.02)',
            borderTop: '1px solid rgba(255, 255, 255, 0.05)',
          }}
        >
          <div className="flex items-center gap-1.5">
            <Circle size={6} fill={isConnected ? '#22C55E' : '#EF4444'} stroke="none" />
            <span
              className="text-xs"
              style={{ color: 'rgba(255, 255, 255, 0.35)', fontSize: 11 }}
            >
              {isConnected ? 'Connected' : 'Disconnected'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
