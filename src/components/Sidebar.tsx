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
  user?: any;
  onSignOut?: () => void;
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
  user,
  onSignOut,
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
              AET Workspace
            </h1>
            <p className="text-[10px] font-mono text-indigo-400">AET Automation Engine</p>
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

          {/* Temperature dropdown for mobile friendliness */}
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs font-semibold">
              <span className="text-zinc-400">Thermal Variance</span>
              <span className="font-mono text-indigo-400 font-bold">{temperature.toFixed(2)}</span>
            </div>
            <select
              value={temperature}
              onChange={(e) => setTemperature(parseFloat(e.target.value))}
              className="w-full bg-aet-field border border-white/5 text-zinc-300 text-xs rounded-md p-2 focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all cursor-pointer font-sans"
              id="temperature-selector"
            >
              <option value="0.2">Precise & Focused (0.20)</option>
              <option value="0.5">Structured & Balanced (0.50)</option>
              <option value="0.7">Standard Orchestrator (0.70)</option>
              <option value="1.0">Creative & Exploratory (1.00)</option>
            </select>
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

      {/* Profile display footer with log out */}
      <div className="p-4 bg-[#111215] border-t border-white/[0.05] flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 overflow-hidden">
            <div className="w-8 h-8 rounded-lg bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center shrink-0">
              <span className="text-xs font-bold text-indigo-400 font-mono">
                {user?.username ? user.username.substring(0, 2).toUpperCase() : 'AET'}
              </span>
            </div>
            <div className="overflow-hidden">
              <p className="text-[11px] font-bold text-zinc-100 truncate leading-tight font-sans">
                {user?.username || 'AET Developer'}
              </p>
              <p className="text-[9px] text-[#71717A] truncate font-mono">
                {user?.email || 'developer@automationempire.test'}
              </p>
            </div>
          </div>
          {onSignOut && (
            <button
              onClick={onSignOut}
              className="text-[9px] font-mono text-zinc-400 hover:text-red-400 font-bold uppercase tracking-wider bg-white/[0.02] border border-white/5 hover:bg-red-400/5 px-2 py-1 rounded transition-all cursor-pointer shrink-0"
              title="Terminate Stream Active Session"
            >
              Sign Out
            </button>
          )}
        </div>
        <div className="h-[1px] bg-white/[0.05] my-1"></div>
        <div className="text-zinc-500 text-[10px] leading-tight font-sans">
          Connection broker secure over AET Automation Engine.
        </div>
      </div>
    </aside>
  );
}
