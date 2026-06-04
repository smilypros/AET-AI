import { ModelOption, ChatSession } from '../types';
import { CLAUDE_MODELS } from '../data';
import { Settings, Cpu, ToggleLeft, ToggleRight, Sparkles, Plus, MessageSquare, Trash2, Sliders } from 'lucide-react';

interface SidebarProps {
  selectedModelId: string;
  setSelectedModelId: (id: string) => void;
  systemPrompt: string;
  setSystemPrompt: (prompt: string) => void;
  temperature: number;
  setTemperature: (temp: number) => void;
  stream: boolean;
  setStream: (stream: boolean) => void;
  sessions: ChatSession[];
  currentSessionId: string;
  onSelectSession: (id: string) => void;
  onCreateSession: () => void;
  onDeleteSession: (id: string) => void;
}

export default function Sidebar({
  selectedModelId,
  setSelectedModelId,
  systemPrompt,
  setSystemPrompt,
  temperature,
  setTemperature,
  stream,
  setStream,
  sessions,
  currentSessionId,
  onSelectSession,
  onCreateSession,
  onDeleteSession,
}: SidebarProps) {
  return (
    <aside className="w-80 border-r border-white/5 bg-aet-sidebar flex flex-col h-full text-zinc-400 shrink-0">
      {/* App Header */}
      <div className="p-4 border-b border-white/5 bg-aet-sidebar flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="bg-indigo-600 text-white p-2 rounded-md">
            <Cpu className="w-5 h-5" id="puter-logo-icon" />
          </div>
          <div>
            <h1 className="text-sm font-semibold text-[#E4E4E7] tracking-tight flex items-center gap-1">
              aet ide
            </h1>
            <p className="text-[10px] font-mono text-indigo-400">Core Stream + MCP Link</p>
          </div>
        </div>
      </div>

      {/* New Chat Button */}
      <div className="p-3">
        <button
          onClick={onCreateSession}
          className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-505 active:bg-indigo-700 text-white rounded text-xs font-semibold tracking-wide transition-all shadow-sm cursor-pointer"
          id="btn-new-chat"
        >
          <Plus className="w-4 h-4" />
          New Stream Segment
        </button>
      </div>

      {/* Sessions list */}
      <div className="flex-1 overflow-y-auto px-2 space-y-1">
        <div className="px-2 text-[10px] uppercase tracking-widest text-zinc-500 font-bold mb-2 font-mono">
          WORKFLOW SEGMENTS
        </div>
        {sessions.map((session) => (
          <div
            key={session.id}
            onClick={() => onSelectSession(session.id)}
            className={`group flex items-center justify-between p-2 rounded text-xs transition-colors cursor-pointer ${
              session.id === currentSessionId
                ? 'bg-indigo-500/10 text-indigo-400 font-medium border border-indigo-500/20'
                : 'hover:bg-zinc-800/20 text-zinc-400 hover:text-zinc-200 border border-transparent'
            }`}
          >
            <div className="flex items-center gap-2 overflow-hidden mr-2">
              <MessageSquare className={`w-3.5 h-3.5 ${session.id === currentSessionId ? 'text-indigo-400' : 'text-zinc-500'}`} />
              <span className="truncate">{session.title}</span>
            </div>
            {sessions.length > 1 && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onDeleteSession(session.id);
                }}
                className="opacity-0 group-hover:opacity-100 p-1 rounded hover:bg-zinc-850 hover:text-red-400 transition-opacity"
                title="Delete Session"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        ))}

        <div className="h-[1px] bg-white/5 my-4 mx-2"></div>

        {/* Model Configurations */}
        <div className="px-2 space-y-4">
          <div className="text-[10px] uppercase tracking-widest text-zinc-500 font-bold flex items-center gap-1.5 mb-2 font-mono">
            <Sliders className="w-3 h-3" />
            TUNNEL CONTROL
          </div>

          {/* Selector */}
          <div className="space-y-1.5">
            <label className="text-xs text-zinc-400 block font-medium">Registry Endpoint</label>
            <select
              value={selectedModelId}
              onChange={(e) => setSelectedModelId(e.target.value)}
              className="w-full bg-aet-field border border-white/5 text-zinc-300 text-xs rounded-md p-2 focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
              id="model-selector"
            >
              {CLAUDE_MODELS.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name}
                </option>
              ))}
            </select>
          </div>

          {/* Temperature slider */}
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs font-medium">
              <span className="text-zinc-400 font-mono">Thermal Variance</span>
              <span className="font-mono text-indigo-400 font-bold">{temperature.toFixed(2)}</span>
            </div>
            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={temperature}
              onChange={(e) => setTemperature(parseFloat(e.target.value))}
              className="w-full accent-indigo-505 cursor-pointer"
            />
          </div>

          {/* Steam toggle */}
          <div className="flex items-center justify-between text-xs font-medium py-1">
            <span className="text-zinc-400">Enable Token Stream</span>
            <button
              onClick={() => setStream(!stream)}
              className="text-zinc-400 hover:text-white transition-colors cursor-pointer"
              id="btn-toggle-stream"
            >
              {stream ? (
                <ToggleRight className="w-8 h-8 text-indigo-500" />
              ) : (
                <ToggleLeft className="w-8 h-8 text-zinc-650" />
              )}
            </button>
          </div>

          {/* System prompt box */}
          <div className="space-y-1.5">
            <label className="text-xs text-zinc-400 block font-medium">Core Directives / System Rules</label>
            <textarea
              value={systemPrompt}
              onChange={(e) => setSystemPrompt(e.target.value)}
              placeholder="Inject custom orchestration rules..."
              className="w-full h-24 bg-aet-field border border-white/5 text-zinc-350 text-xs rounded-md p-2 focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all resize-none font-sans"
            />
          </div>
        </div>
      </div>

      {/* Puter Info Footer */}
      <div className="p-4 bg-aet-bg border-t border-white/5 text-zinc-500 text-[10px] space-y-1 font-mono">
        <div className="flex items-center gap-1.5 text-emerald-500 font-semibold mb-1">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
          AET Tunnel Bridge: SECURE
        </div>
        <div className="text-zinc-500 text-[10px] leading-tight font-sans">No third-party key variables. Streaming sessions are piped natively over AET secure broker local loopback.</div>
      </div>
    </aside>
  );
}
