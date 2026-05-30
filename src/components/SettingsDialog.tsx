import { useState } from 'react';
import { useStore } from '@/store';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Key,
  Check,
  X,
  Plus,
  Zap,
  RefreshCw,
  Globe,
  Thermometer,
  Hash,
  Coins,
  Flame,
  MessageSquare,
  Wrench,
  Terminal,
  Code,
} from 'lucide-react';

interface SettingsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export default function SettingsDialog({ open, onOpenChange }: SettingsDialogProps) {
  const {
    apiConfig,
    setApiConfig,
    testApiKey,
    availableModels,
    selectedModel,
    setSelectedModel,
    addCustomModel,
    fetchModels,
    temperature,
    maxTokens,
    setTemperature,
    setMaxTokens,
    sessions,
    currentSessionId,
    compactSession,
  } = useStore();

  const [customModelId, setCustomModelId] = useState('');
  const [showAddModel, setShowAddModel] = useState(false);
  const [isTesting, setIsTesting] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [functionsEnabled, setFunctionsEnabled] = useState(false);
  const [codeInterpreterEnabled, setCodeInterpreterEnabled] = useState(false);

  const currentSession = sessions.find((s) => s.id === currentSessionId);
  const messages = currentSession?.messages || [];
  const userMessages = messages.filter((m) => m.role === 'user');
  const assistantMessages = messages.filter((m) => m.role === 'assistant');
  const compactedMessages = messages.filter((m) => m.isCompacted);
  const totalChars = messages.reduce((acc, m) => acc + m.content.length, 0);
  const estimatedTokens = Math.ceil(totalChars / 4);
  const tokenPercentage = Math.min((estimatedTokens / maxTokens) * 100, 100);

  const getTokenColor = () => {
    if (tokenPercentage > 80) return '#EF4444';
    if (tokenPercentage > 50) return '#F59E0B';
    return '#22C55E';
  };

  const handleTest = async () => {
    if (!apiConfig.apiKey) return;
    setIsTesting(true);
    await testApiKey();
    setIsTesting(false);
  };

  const handleRefreshModels = async () => {
    if (!apiConfig.apiKey) return;
    setIsRefreshing(true);
    await fetchModels();
    setIsRefreshing(false);
  };

  const handleAddModel = () => {
    if (customModelId.trim()) {
      addCustomModel(customModelId.trim());
      setCustomModelId('');
      setShowAddModel(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="sm:max-w-lg max-h-[85vh] overflow-y-auto custom-scrollbar"
        style={{
          backgroundColor: '#0a0a0a',
          border: '1px solid rgba(255, 255, 255, 0.08)',
        }}
      >
        <DialogHeader>
          <DialogTitle style={{ color: '#FFFFFF', fontSize: 15 }}>Settings</DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* API Key */}
          <div className="space-y-2">
            <label
              className="flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider"
              style={{ color: 'rgba(255, 255, 255, 0.35)', fontSize: 11 }}
            >
              <Key size={12} />
              API Key
            </label>
            <div className="flex gap-2">
              <div className="relative flex-1">
                <input
                  type="password"
                  value={apiConfig.apiKey}
                  onChange={(e) => setApiConfig({ apiKey: e.target.value, isValid: null })}
                  placeholder="sk-..."
                  className="w-full px-3 py-2 text-sm rounded-lg outline-none transition-all duration-200"
                  style={{
                    backgroundColor: 'rgba(255, 255, 255, 0.05)',
                    border: '1px solid rgba(255, 255, 255, 0.08)',
                    color: '#FFFFFF',
                    fontSize: 12,
                    fontFamily: "'JetBrains Mono', monospace",
                  }}
                />
                {apiConfig.isValid !== null && (
                  <span className="absolute right-2.5 top-1/2 -translate-y-1/2">
                    {apiConfig.isValid ? <Check size={14} style={{ color: '#22C55E' }} /> : <X size={14} style={{ color: '#EF4444' }} />}
                  </span>
                )}
              </div>
              <button
                onClick={handleTest}
                disabled={!apiConfig.apiKey || isTesting}
                className="px-3 py-2 text-xs font-medium rounded-lg transition-all duration-200 disabled:opacity-30"
                style={{
                  backgroundColor: 'rgba(255, 255, 255, 0.08)',
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                  color: '#FFFFFF',
                }}
              >
                {isTesting ? '...' : 'Test'}
              </button>
            </div>
          </div>

          {/* Base URL */}
          <div className="space-y-2">
            <label
              className="flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider"
              style={{ color: 'rgba(255, 255, 255, 0.35)', fontSize: 11 }}
            >
              <Globe size={12} />
              Base URL
            </label>
            <input
              type="text"
              value={apiConfig.baseUrl}
              onChange={(e) => setApiConfig({ baseUrl: e.target.value })}
              className="w-full px-3 py-2 text-sm rounded-lg outline-none transition-all duration-200"
              style={{
                backgroundColor: 'rgba(255, 255, 255, 0.05)',
                border: '1px solid rgba(255, 255, 255, 0.08)',
                color: '#FFFFFF',
                fontSize: 12,
                fontFamily: "'JetBrains Mono', monospace",
              }}
            />
          </div>

          {/* Model Selector */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label
                className="flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider"
                style={{ color: 'rgba(255, 255, 255, 0.35)', fontSize: 11 }}
              >
                <Zap size={12} />
                Model
              </label>
              <button
                onClick={handleRefreshModels}
                disabled={isRefreshing || !apiConfig.apiKey}
                className="p-1 rounded transition-all duration-200 disabled:opacity-30"
                style={{ color: 'rgba(255, 255, 255, 0.35)' }}
              >
                <RefreshCw size={12} style={{ animation: isRefreshing ? 'spin 1s linear infinite' : 'none' }} />
              </button>
            </div>
            <select
              value={selectedModel}
              onChange={(e) => setSelectedModel(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-lg outline-none transition-all duration-200 cursor-pointer appearance-none"
              style={{
                backgroundColor: 'rgba(255, 255, 255, 0.05)',
                border: '1px solid rgba(255, 255, 255, 0.08)',
                color: '#FFFFFF',
                fontSize: 13,
                backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='rgba(255,255,255,0.35)' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpolyline points='6 9 12 15 18 9'%3E%3C/polyline%3E%3C/svg%3E")`,
                backgroundRepeat: 'no-repeat',
                backgroundPosition: 'right 10px center',
                paddingRight: 30,
              }}
            >
              {availableModels.map((model) => (
                <option key={model.id} value={model.id} style={{ backgroundColor: '#1a1a1a' }}>
                  {model.name}
                </option>
              ))}
            </select>
            {/* Add Custom Model */}
            {!showAddModel ? (
              <button
                onClick={() => setShowAddModel(true)}
                className="flex items-center gap-1.5 px-3 py-2 text-xs rounded-lg transition-all duration-200 w-full"
                style={{ color: 'rgba(255, 255, 255, 0.6)', border: '1px dashed rgba(255, 255, 255, 0.12)' }}
              >
                <Plus size={14} />
                Add new model
              </button>
            ) : (
              <div className="flex gap-2">
                <input
                  type="text"
                  value={customModelId}
                  onChange={(e) => setCustomModelId(e.target.value)}
                  placeholder="model-id"
                  className="flex-1 px-3 py-2 text-sm rounded-lg outline-none"
                  style={{
                    backgroundColor: 'rgba(255, 255, 255, 0.05)',
                    border: '1px solid rgba(255, 255, 255, 0.15)',
                    color: '#FFFFFF',
                    fontSize: 12,
                    fontFamily: "'JetBrains Mono', monospace",
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleAddModel();
                    if (e.key === 'Escape') setShowAddModel(false);
                  }}
                  autoFocus
                />
                <button onClick={handleAddModel} className="px-3 py-2 text-xs rounded-lg" style={{ backgroundColor: 'rgba(255, 255, 255, 0.1)', color: '#FFFFFF' }}>
                  Add
                </button>
              </div>
            )}
          </div>

          {/* Parameters */}
          <div className="space-y-4">
            <label
              className="text-xs font-medium uppercase tracking-wider"
              style={{ color: 'rgba(255, 255, 255, 0.35)', fontSize: 11 }}
            >
              Parameters
            </label>
            {/* Temperature */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="flex items-center gap-1 text-xs" style={{ color: 'rgba(255, 255, 255, 0.5)' }}>
                  <Thermometer size={11} />
                  Temperature
                </label>
                <span className="text-xs font-medium px-1.5 py-0.5 rounded" style={{ color: '#FFFFFF', fontFamily: "'JetBrains Mono', monospace", fontSize: 11, backgroundColor: 'rgba(255, 255, 255, 0.05)' }}>
                  {temperature.toFixed(1)}
                </span>
              </div>
              <input type="range" min={0} max={2} step={0.1} value={temperature} onChange={(e) => setTemperature(parseFloat(e.target.value))} className="w-full accent-white" style={{ height: 3 }} />
            </div>
            {/* Max Tokens */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="flex items-center gap-1 text-xs" style={{ color: 'rgba(255, 255, 255, 0.5)' }}>
                  <Hash size={11} />
                  Max Tokens
                </label>
                <span className="text-xs font-medium px-1.5 py-0.5 rounded" style={{ color: '#FFFFFF', fontFamily: "'JetBrains Mono', monospace", fontSize: 11, backgroundColor: 'rgba(255, 255, 255, 0.05)' }}>
                  {maxTokens.toLocaleString()}
                </span>
              </div>
              <input type="range" min={256} max={128000} step={256} value={maxTokens} onChange={(e) => setMaxTokens(parseInt(e.target.value))} className="w-full accent-white" style={{ height: 3 }} />
            </div>
          </div>

          {/* Tools */}
          <div className="space-y-3">
            <label className="flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider" style={{ color: 'rgba(255, 255, 255, 0.35)', fontSize: 11 }}>
              <Wrench size={12} />
              Tools
            </label>
            <div className="space-y-2">
              <div className="flex items-center justify-between px-3 py-2.5 rounded-lg" style={{ backgroundColor: 'rgba(255, 255, 255, 0.03)' }}>
                <div className="flex items-center gap-2">
                  <Terminal size={13} style={{ color: 'rgba(255, 255, 255, 0.5)' }} />
                  <span className="text-xs" style={{ color: 'rgba(255, 255, 255, 0.7)' }}>Functions</span>
                </div>
                <button
                  onClick={() => setFunctionsEnabled(!functionsEnabled)}
                  className="relative rounded-full transition-all duration-200"
                  style={{ width: 32, height: 18, backgroundColor: functionsEnabled ? 'rgba(34, 197, 94, 0.3)' : 'rgba(255, 255, 255, 0.1)' }}
                >
                  <div className="absolute top-0.5 rounded-full transition-all duration-200" style={{ width: 14, height: 14, left: functionsEnabled ? 16 : 2, backgroundColor: functionsEnabled ? '#22C55E' : 'rgba(255, 255, 255, 0.4)' }} />
                </button>
              </div>
              <div className="flex items-center justify-between px-3 py-2.5 rounded-lg" style={{ backgroundColor: 'rgba(255, 255, 255, 0.03)' }}>
                <div className="flex items-center gap-2">
                  <Code size={13} style={{ color: 'rgba(255, 255, 255, 0.5)' }} />
                  <span className="text-xs" style={{ color: 'rgba(255, 255, 255, 0.7)' }}>Code Interpreter</span>
                </div>
                <button
                  onClick={() => setCodeInterpreterEnabled(!codeInterpreterEnabled)}
                  className="relative rounded-full transition-all duration-200"
                  style={{ width: 32, height: 18, backgroundColor: codeInterpreterEnabled ? 'rgba(34, 197, 94, 0.3)' : 'rgba(255, 255, 255, 0.1)' }}
                >
                  <div className="absolute top-0.5 rounded-full transition-all duration-200" style={{ width: 14, height: 14, left: codeInterpreterEnabled ? 16 : 2, backgroundColor: codeInterpreterEnabled ? '#22C55E' : 'rgba(255, 255, 255, 0.4)' }} />
                </button>
              </div>
            </div>
          </div>

          {/* Token Info */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider" style={{ color: 'rgba(255, 255, 255, 0.35)', fontSize: 11 }}>
                <Coins size={12} />
                Tokens
              </label>
              {compactedMessages.length > 0 && (
                <span className="flex items-center gap-1 px-1.5 py-0.5 rounded text-xs" style={{ color: '#F59E0B', backgroundColor: 'rgba(245, 158, 11, 0.1)', fontSize: 10 }}>
                  <Flame size={10} />
                  Compacted
                </span>
              )}
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium" style={{ color: '#FFFFFF', fontFamily: "'JetBrains Mono', monospace", fontSize: 13 }}>
                  {estimatedTokens.toLocaleString()}
                </span>
                <span className="text-xs" style={{ color: 'rgba(255, 255, 255, 0.35)', fontFamily: "'JetBrains Mono', monospace", fontSize: 11 }}>
                  / {maxTokens.toLocaleString()}
                </span>
              </div>
              <div className="w-full rounded-full overflow-hidden" style={{ height: 4, backgroundColor: 'rgba(255, 255, 255, 0.05)' }}>
                <div className="h-full rounded-full transition-all duration-500" style={{ width: `${tokenPercentage}%`, backgroundColor: getTokenColor() }} />
              </div>
            </div>

            {/* Messages count */}
            <div className="flex items-center gap-1.5 mb-2">
              <MessageSquare size={12} style={{ color: 'rgba(255, 255, 255, 0.35)' }} />
              <span className="text-xs" style={{ color: 'rgba(255, 255, 255, 0.35)' }}>
                {messages.length} messages ({userMessages.length} user, {assistantMessages.length} assistant)
              </span>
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
              >
                <Flame size={14} />
                Compact Session
              </button>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
