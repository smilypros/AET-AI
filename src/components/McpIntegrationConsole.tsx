import { useState, useEffect } from 'react';
import { 
  Terminal, 
  Cpu, 
  Server, 
  ShieldCheck, 
  Play, 
  Settings, 
  ArrowRight, 
  Check, 
  Copy, 
  FileCode, 
  RefreshCw, 
  FileText, 
  Database, 
  Globe, 
  FileUp, 
  CheckCircle2, 
  HelpCircle 
} from 'lucide-react';

interface McpServer {
  id: string;
  name: string;
  description: string;
  icon: any;
  status: 'active' | 'inactive';
  tools: { name: string; description: string; schema: string }[];
}

interface RpcLog {
  timestamp: string;
  direction: 'incoming' | 'outgoing' | 'system' | 'stdout';
  content: string;
}

export default function McpIntegrationConsole() {
  const [activeTab, setActiveTab] = useState<'simulation' | 'tauri' | 'electron' | 'config'>('simulation');
  const [isClientConnected, setIsClientConnected] = useState<boolean>(true);
  const [selectedServerId, setSelectedServerId] = useState<string>('filesystem');
  const [selectedToolName, setSelectedToolName] = useState<string>('write_file');
  const [simulatedParams, setSimulatedParams] = useState<string>('{\n  "path": "./src/App.tsx",\n  "content": "// Updated via local filesystem tool"\n}');
  const [logs, setLogs] = useState<RpcLog[]>([
    { timestamp: '09:53:01', direction: 'system', content: 'Injected local system hooks inside desktop frame.' },
    { timestamp: '09:53:02', direction: 'system', content: 'Looking for local Model Context Protocol adapters...' },
    { timestamp: '09:53:02', direction: 'incoming', content: 'Connection requested by client main thread...' },
    { timestamp: '09:53:03', direction: 'system', content: 'SUCCESS: Bridge mapped securely using Tauri IPCSecurePort: 4891.' },
  ]);
  const [isCopied, setIsCopied] = useState<string | null>(null);

  // Suggested configs
  const [mcpConfigValues, setMcpConfigValues] = useState({
    filesystem_path: '/usr/local/bin/mcp-filesystem',
    git_repo: '~/projects/my-desktop-app',
    brave_api_key: 'bs_xyz9812739u1as092',
    postgres_uri: 'postgresql://localhost:5432/dev_db'
  });

  const [mcpServers, setMcpServers] = useState<McpServer[]>([
    {
      id: 'filesystem',
      name: 'filesystem-server',
      description: 'Interact with local documents, configurations, and source codes securely.',
      icon: FileText,
      status: 'active',
      tools: [
        { name: 'read_file', description: 'Read a file representation from absolute workspace path.', schema: '{"path": "string"}' },
        { name: 'write_file', description: 'Write or override workspace file contents.', schema: '{"path": "string", "content": "string"}' },
        { name: 'list_directory', description: 'Fetch all documents and child files recursively.', schema: '{"path": "string"}' }
      ]
    },
    {
      id: 'git',
      name: 'git-manager-server',
      description: 'Manipulate repositories, perform commits, branches, and diff checks.',
      icon: FileUp,
      status: 'active',
      tools: [
        { name: 'git_status', description: 'Show the working tree status.', schema: '{}' },
        { name: 'git_commit', description: 'Record changes securely to the index.', schema: '{"message": "string"}' },
        { name: 'git_diff', description: 'Show workspace local unstaged modifications.', schema: '{}' }
      ]
    },
    {
      id: 'database',
      name: 'postgres-server',
      description: 'Run SQL statements, create test tables, and audit mock datasets locally.',
      icon: Database,
      status: 'inactive',
      tools: [
        { name: 'query_db', description: 'Execute a read/write SQL query against standard database tables.', schema: '{"sql": "string"}' },
        { name: 'list_tables', description: 'Retrieve database schemas and keys.', schema: '{}' }
      ]
    },
    {
      id: 'search',
      name: 'brave-search-server',
      description: 'Allows AET models to ground queries using Live Web Search API index.',
      icon: Globe,
      status: 'inactive',
      tools: [
        { name: 'web_search', description: 'Performs web searches for global, absolute up-to-date documentation.', schema: '{"query": "string"}' }
      ]
    }
  ]);

  const toggleServerStatus = (id: string) => {
    setMcpServers(prev => prev.map(s => {
      if (s.id === id) {
        return { ...s, status: s.status === 'active' ? 'inactive' : 'active' };
      }
      return s;
    }));
    addLog('system', `MCP Server [${id}] toggled: ${mcpServers.find(s=>s.id === id)?.status === 'active' ? 'INACTIVE' : 'ACTIVE'}`);
  };

  const addLog = (direction: RpcLog['direction'], content: string) => {
    const timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    setLogs(prev => [...prev.slice(-30), { timestamp, direction, content }]);
  };

  const handleCopy = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setIsCopied(label);
    setTimeout(() => setIsCopied(null), 1500);
  };

  const currentServerObj = mcpServers.find(s => s.id === selectedServerId) || mcpServers[0];

  useEffect(() => {
    if (currentServerObj.tools.length > 0) {
      const activeTool = currentServerObj.tools[0];
      setSelectedToolName(activeTool.name);
      setSimulatedParams(JSON.stringify(JSON.parse(activeTool.schema ? activeTool.schema : '{}'), null, 2));
    }
  }, [selectedServerId]);

  const triggerMockRpcCall = () => {
    if (!isClientConnected) {
      addLog('stdout', '🔴 ERROR: Could not dispatch RPC call. Secure desktop daemon is offline.');
      return;
    }

    let parsedArgs = {};
    try {
      parsedArgs = JSON.parse(simulatedParams);
    } catch (e) {
      addLog('stdout', '⚠️ Warning: Could not parse input parameters. Forwarding raw string.');
    }

    const rpcId = Math.floor(Math.random() * 1000) + 1;
    const requestJson = {
      jsonrpc: '2.0',
      method: `tools/call`,
      params: {
        name: selectedToolName,
        arguments: parsedArgs
      },
      id: rpcId
    };

    addLog('outgoing', JSON.stringify(requestJson, null, 2));

    // Simulate response delay
    setTimeout(() => {
      let mockReply = {};
      if (selectedToolName === 'write_file') {
        mockReply = {
          content: [
            {
              type: 'text',
              text: `Successfully modified raw stream configuration at ${(parsedArgs as any).path || './file.txt'}. 18 lines written safely.`
            }
          ]
        };
      } else if (selectedToolName === 'read_file') {
        mockReply = {
          content: [
            {
              type: 'text',
              text: `// Contents of ${(parsedArgs as any).path || './config.json'}\n{\n  "mcpVersion": "1.0.0",\n  "status": "authorized"\n}`
            }
          ]
        };
      } else if (selectedToolName === 'list_directory') {
        mockReply = {
          content: [
            {
              type: 'text',
              text: `Found files in ${(parsedArgs as any).path || './'}:\n- src/App.tsx (12.4kb)\n- package.json (845b)\n- tauri.conf.json (1.2kb)`
            }
          ]
        };
      } else if (selectedToolName === 'git_status') {
        mockReply = {
          content: [
            {
              type: 'text',
              text: `On branch main\nYour branch is up to date with 'origin/main'.\n\nChanges not staged for commit:\n  modified:   src/components/Sidebar.tsx\n\nno changes added to commit`
            }
          ]
        };
      } else if (selectedToolName === 'web_search') {
        mockReply = {
          content: [
            {
              type: 'text',
              text: `Top search groundings for query:\n1. Claude SDK V2 documentation releases (June 2026)\n2. Serverless puter.ai client connection specs.`
            }
          ]
        };
      } else {
        mockReply = {
          content: [
            {
              type: 'text',
              text: `Execute tool [${selectedToolName}] with args: ${JSON.stringify(parsedArgs)}`
            }
          ]
        };
      }

      const responseJson = {
        jsonrpc: '2.0',
        result: mockReply,
        id: rpcId
      };

      addLog('incoming', JSON.stringify(responseJson, null, 2));
      addLog('system', `Bridge: Executed [${selectedToolName}] tool via the desktop native binary process.`);
    }, 400);
  };

  // Safe configuration visual output
  const generatedMcpConfig = `{
  "mcpServers": {
    "filesystem-server": {
      "command": "node",
      "args": [
        "${mcpConfigValues.filesystem_path}"
      ],
      "env": {
        "WORKSPACE_LIMIT_DIR": "${mcpConfigValues.git_repo}"
      }
    }${mcpServers.find(s=>s.id === 'git')?.status === 'active' ? `,
    "git-manager-server": {
      "command": "npx",
      "args": [
        "-y",
        "@modelcontextprotocol/server-git"
      ],
      "env": {
        "GIT_ROOT": "${mcpConfigValues.git_repo}"
      }
    }` : ''}${mcpServers.find(s=>s.id === 'database')?.status === 'active' ? `,
    "postgres-server": {
      "command": "npx",
      "args": [
        "-y",
        "@modelcontextprotocol/server-postgres"
      ],
      "env": {
        "POSTGRES_CONNECTION_STRING": "${mcpConfigValues.postgres_uri}"
      }
    }` : ''}${mcpServers.find(s=>s.id === 'search')?.status === 'active' ? `,
    "brave-search-server": {
      "command": "npx",
      "args": [
        "-y",
        "@modelcontextprotocol/server-brave-search"
      ],
      "env": {
        "BRAVE_API_KEY": "${mcpConfigValues.brave_api_key}"
      }
    }` : ''}
  }
}`;

  return (
    <div className="bg-[#0A0A0B] border border-[#27272A] rounded-md p-6 text-zinc-300 space-y-6">
      
      {/* Workstation Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#27272A] pb-5">
        <div className="flex items-center gap-3">
          <div className="bg-indigo-600/15 p-2 rounded text-indigo-400">
            <Server className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <h2 className="text-sm font-semibold tracking-wide text-zinc-100 flex items-center gap-2">
              Desktop-Native MCP System Bridge
              <span className="text-[10px] font-mono bg-indigo-505/10 text-indigo-400 px-2 py-0.5 rounded border border-indigo-505/20 font-medium">Standard V2.4</span>
            </h2>
            <p className="text-[11px] text-zinc-500 font-sans">
              Connect serverless Puter.js Anthropic SDK queries directly with local desktop developer tools using JSON-RPC.
            </p>
          </div>
        </div>

        {/* Status adapter toggle */}
        <div className="flex items-center gap-2 self-start md:self-auto bg-[#121214] border border-[#27272A] px-3 py-1.5 rounded text-xs select-none">
          <span className={`w-2 h-2 rounded-full ${isClientConnected ? 'bg-emerald-500 animate-ping' : 'bg-zinc-650'}`}></span>
          <span className="text-[10px] font-mono text-zinc-400">
            {isClientConnected ? 'IPC Local Broker: ONLINE' : 'IPC Local Broker: OFFLINE'}
          </span>
          <button 
            type="button"
            onClick={() => {
              setIsClientConnected(!isClientConnected);
              addLog('system', `Desktop Agent IPC signal flipped: ${!isClientConnected ? 'READY' : 'TERMINATED'}`);
            }}
            className="ml-2 text-[10px] bg-[#1C1C1F] hover:bg-zinc-800 border border-[#27272A] text-zinc-300 px-2 py-0.5 rounded font-mono transition-all cursor-pointer"
          >
            {isClientConnected ? 'Disconnect' : 'Connect'}
          </button>
        </div>
      </div>

      {/* Tabs list selectors */}
      <div className="flex border-b border-[#27272A]/70 gap-1.5 overflow-x-auto pb-1.5">
        <button
          onClick={() => setActiveTab('simulation')}
          className={`flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-t transition-all cursor-pointer ${
            activeTab === 'simulation'
              ? 'bg-[#121214] text-white border border-[#27272A] border-b-transparent relative top-[1px]'
              : 'text-zinc-500 hover:text-zinc-250 hover:bg-[#121214]/50'
          }`}
        >
          <Play className="w-3.5 h-3.5" />
          Live RPC Simulator
        </button>
        <button
          onClick={() => setActiveTab('config')}
          className={`flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-t transition-all cursor-pointer ${
            activeTab === 'config'
              ? 'bg-[#121214] text-white border border-[#27272A] border-b-transparent relative top-[1px]'
              : 'text-zinc-500 hover:text-zinc-250 hover:bg-[#121214]/50'
          }`}
        >
          <Settings className="w-3.5 h-3.5" />
          .mcp_config.json Generator
        </button>
        <button
          onClick={() => setActiveTab('tauri')}
          className={`flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-t transition-all cursor-pointer ${
            activeTab === 'tauri'
              ? 'bg-[#121214] text-white border border-[#27272A] border-b-transparent relative top-[1px]'
              : 'text-zinc-500 hover:text-zinc-250 hover:bg-[#121214]/50'
          }`}
        >
          <FileCode className="w-3.5 h-3.5" />
          Tauri Integration (Rust)
        </button>
        <button
          onClick={() => setActiveTab('electron')}
          className={`flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-t transition-all cursor-pointer ${
            activeTab === 'electron'
              ? 'bg-[#121214] text-white border border-[#27272A] border-b-transparent relative top-[1px]'
              : 'text-zinc-500 hover:text-zinc-250 hover:bg-[#121214]/50'
          }`}
        >
          <Terminal className="w-3.5 h-3.5" />
          Electron Setup (Node.js)
        </button>
      </div>

      {activeTab === 'simulation' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            
            {/* Left Col: Server Tool selectors & Params configure */}
            <div className="lg:col-span-5 space-y-4">
              <div className="bg-[#121214] p-4 border border-[#27272A] rounded">
                <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-400 mb-3 flex items-center justify-between">
                  <span>Registered MCP Servers</span>
                  <span className="text-[9px] font-mono text-indigo-400 lowercase">{mcpServers.filter(s=>s.status==='active').length} active</span>
                </h3>

                <div className="space-y-2">
                  {mcpServers.map((server) => {
                    const IconComp = server.icon;
                    return (
                      <div 
                        key={server.id}
                        onClick={() => setSelectedServerId(server.id)}
                        className={`group p-3 rounded border text-left transition-all cursor-pointer flex items-center justify-between ${
                          selectedServerId === server.id
                            ? 'bg-[#1C1C1F]/90 border-indigo-500/35 text-zinc-200'
                            : 'bg-[#1C1C1F]/30 border-transparent hover:bg-[#1C1C1F]/60 text-zinc-400 hover:text-zinc-200'
                        }`}
                      >
                        <div className="flex gap-2.5 items-center">
                          <div className={`p-1.5 rounded ${selectedServerId === server.id ? 'bg-indigo-600/10 text-indigo-400' : 'bg-[#121214]'}`}>
                            <IconComp className="w-3.5 h-3.5" />
                          </div>
                          <div>
                            <div className="text-xs font-semibold font-mono">{server.name}</div>
                            <div className="text-[10px] text-zinc-500 scale-95 origin-left truncate max-w-[190px] mt-0.5">{server.description}</div>
                          </div>
                        </div>
                        
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              toggleServerStatus(server.id);
                            }}
                            className={`text-[9px] px-1.5 py-0.5 rounded-sm border cursor-pointer font-sans transition-all ${
                              server.status === 'active'
                                ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400 hover:bg-emerald-500/20'
                                : 'bg-zinc-800 border-zinc-700 text-zinc-500 hover:text-zinc-350'
                            }`}
                          >
                            {server.status === 'active' ? 'Active' : 'Unused'}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Tool selector list */}
              <div className="bg-[#121214] p-4 border border-[#27272A] rounded space-y-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-400 flex items-center gap-1.5">
                  <Cpu className="w-3.5 h-3.5 text-indigo-400" />
                  Requestable Tools
                </h3>
                
                <div className="space-y-1.5">
                  <label className="text-[10px] text-zinc-450 block font-medium">Select Local Method</label>
                  <select
                    value={selectedToolName}
                    onChange={(e) => {
                      setSelectedToolName(e.target.value);
                      const schemaRef = currentServerObj.tools.find(t=>t.name === e.target.value)?.schema || '{}';
                      setSimulatedParams(JSON.stringify(JSON.parse(schemaRef), null, 2));
                    }}
                    className="w-full bg-[#1C1C1F] border border-[#27272A] text-zinc-300 text-xs rounded p-2 focus:ring-1 focus:ring-indigo-505 focus:border-indigo-505 outline-none font-mono"
                  >
                    {currentServerObj.tools.map((t) => (
                      <option key={t.name} value={t.name}>{t.name} (args: {Object.keys(JSON.parse(t.schema)).length})</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] text-zinc-450 block font-medium">Arguments Object (JSON)</label>
                  <textarea
                    value={simulatedParams}
                    onChange={(e) => setSimulatedParams(e.target.value)}
                    className="w-full h-24 bg-[#1F1F23]/80 border border-[#27272A] text-indigo-300 text-xs font-mono rounded p-2 focus:outline-none focus:border-indigo-500 resize-none leading-relaxed"
                  />
                </div>

                <button
                  type="button"
                  onClick={triggerMockRpcCall}
                  className="w-full flex items-center justify-center gap-1.5 py-2 px-3 bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 text-white font-semibold text-xs rounded transition-all cursor-pointer shadow-sm"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  Emit JSON-RPC 2.0 Call
                </button>
              </div>
            </div>

            {/* Right Col: Retro JSON-RPC Console output / Terminal logs */}
            <div className="lg:col-span-7 flex flex-col bg-[#121214] border border-[#27272A] rounded overflow-hidden min-h-[420px]">
              
              {/* Terminal Frame header */}
              <div className="bg-[#1C1C1F] px-4 py-2 border-b border-[#27272A] flex items-center justify-between select-none">
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-red-500/70"></span>
                  <span className="w-2.5 h-2.5 rounded-full bg-yellow-500/70"></span>
                  <span className="w-2.5 h-2.5 rounded-full bg-green-500/70"></span>
                  <span className="text-[10px] font-mono text-zinc-500 uppercase ml-2 select-none tracking-widest font-semibold">stdio / IPC Logs Monitor</span>
                </div>
                
                <button 
                  onClick={() => setLogs([])}
                  className="text-[10px] text-zinc-500 hover:text-indigo-400 font-mono transition-colors cursor-pointer"
                >
                  Clear Feed
                </button>
              </div>

              {/* Logger feed contents */}
              <div className="flex-1 p-4 bg-[#050505] font-mono text-[11px] overflow-y-auto space-y-2.5 max-h-[460px]">
                {logs.length === 0 ? (
                  <div className="text-zinc-600 flex flex-col items-center justify-center h-full py-16 text-center select-none bg-[#050505]">
                    <Terminal className="w-8 h-8 text-zinc-700 mb-2 animate-pulse" />
                    <p>Terminal empty.</p>
                    <p className="text-[10px] text-zinc-500 mt-1">Select an MCP tool on the left and dispatch requests to watch JSON-RPC payloads in real-time.</p>
                  </div>
                ) : (
                  logs.map((log, index) => {
                    let textClass = 'text-zinc-400';
                    let label = 'BRIDGE';
                    
                    if (log.direction === 'incoming') {
                      textClass = 'text-emerald-400 bg-emerald-950/10 border-emerald-900/10';
                      label = '🖥️ IN_RES';
                    } else if (log.direction === 'outgoing') {
                      textClass = 'text-indigo-450 bg-indigo-950/10 border-[#27272A]';
                      label = '📤 OUT_REQ';
                    } else if (log.direction === 'system') {
                      textClass = 'text-amber-500/90 bg-[#121214] border-zinc-800/30';
                      label = '⚙️ SYS';
                    } else if (log.direction === 'stdout') {
                      textClass = 'text-red-400 bg-red-950/15 border-red-900/20';
                      label = '❌ STDERR';
                    }

                    return (
                      <div 
                        key={index} 
                        className={`p-2.5 rounded border text-[10px] md:text-[11px] font-mono leading-relaxed whitespace-pre-wrap ${textClass} animate-slideDown`}
                      >
                        <div className="flex items-center justify-between border-b border-zinc-850/40 pb-1 mb-1.5 opacity-60">
                          <span className="font-sans font-bold text-[9px] tracking-wide uppercase">{label}</span>
                          <span className="text-[9px] text-zinc-500">{log.timestamp}</span>
                        </div>
                        <div>{log.content}</div>
                      </div>
                    );
                  })
                )}
              </div>

              {/* Informative notice block */}
              <div className="p-3 bg-[#121214] border-t border-[#27272A] text-[10px] text-zinc-500 leading-normal font-sans">
                💡 <span className="text-zinc-400 font-semibold">How it works:</span> Local Tauri shell proxies the requests of Claude streaming text, mapping the <code className="font-mono bg-[#1C1C1F] px-1 text-indigo-400 border border-[#27272A] rounded">tool_use</code> schemas using secure JSON-RPC packages, checking user permission before writing blocks locally.
              </div>

            </div>

          </div>

          {/* Diagram paradigm segment */}
          <div className="bg-[#121214] p-4 border border-[#27272A] rounded">
            <h3 className="text-xs font-semibold text-zinc-200 uppercase tracking-wider mb-3 flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-500" />
              Secure Tool Broker Architecture
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-5 gap-3 text-center my-4 font-mono text-[11px]">
              <div className="bg-[#1C1C1F] p-3 rounded border border-[#27272A]">
                <div className="font-bold text-indigo-400 mb-0.5">Puter Cloud LLM</div>
                <div className="text-[10px] text-zinc-500">Claude Registry</div>
              </div>
              <div className="flex items-center justify-center p-1 text-zinc-500">
                <ArrowRight className="w-4 h-4" />
              </div>
              <div className="bg-[#1A1A1E] p-3 rounded border border-indigo-500/25 relative animate-pulse">
                <div className="font-bold text-zinc-100 flex items-center justify-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                  Local Desktop App
                </div>
                <div className="text-[10px] text-zinc-500">Tauri IPC / JS Bridge</div>
              </div>
              <div className="flex items-center justify-center p-1 text-zinc-500">
                <ArrowRight className="w-4 h-4" />
              </div>
              <div className="bg-[#1C1C1F] p-3 rounded border border-[#27272A]">
                <div className="font-bold text-emerald-400 mb-0.5">MCP Protocol Servers</div>
                <div className="text-[10px] text-zinc-500">Secure Node.js / Rust shell</div>
              </div>
            </div>

            <p className="text-[11px] text-zinc-500 leading-relaxed mt-1 font-sans">
              Unlike legacy architectures that query databases directly via remote insecure credentials, the **Model Context Protocol (MCP)** ensures server-side Claude models only emit structural intent actions. The local desktop client acts as a zero-trust supervisor that reviews the request, verifies safety criteria, and reads or writes locally.
            </p>
          </div>
        </div>
      )}

      {activeTab === 'config' && (
        <div className="space-y-4">
          <div className="bg-[#121214] border border-[#27272A] p-4 rounded text-xs space-y-3">
            <h3 className="text-sm font-semibold text-zinc-200">Generate Home Configuration (`.mcp_config.json`)</h3>
            <p className="text-zinc-500 text-[11px] leading-relaxed">
              Define settings for your active server list. Claude reads this config at boot stage to map stdio paths instantly.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
              <div className="space-y-1.5">
                <label className="text-[10px] text-zinc-400 font-mono block">Filesystem Directory Path Adapter</label>
                <input
                  type="text"
                  value={mcpConfigValues.filesystem_path}
                  onChange={(e) => setMcpConfigValues({...mcpConfigValues, filesystem_path: e.target.value})}
                  className="w-full bg-[#1C1C1F] border border-[#27272A] text-zinc-200 text-xs rounded p-2 focus:ring-1 focus:ring-indigo-500 outline-none font-mono"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] text-zinc-400 font-mono block">Authorized Project Git Directory</label>
                <input
                  type="text"
                  value={mcpConfigValues.git_repo}
                  onChange={(e) => setMcpConfigValues({...mcpConfigValues, git_repo: e.target.value})}
                  className="w-full bg-[#1C1C1F] border border-[#27272A] text-zinc-200 text-xs rounded p-2 focus:ring-1 focus:ring-indigo-500 outline-none font-mono"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] text-zinc-400 font-mono block">Brave Search API Token Key</label>
                <input
                  type="password"
                  value={mcpConfigValues.brave_api_key}
                  onChange={(e) => setMcpConfigValues({...mcpConfigValues, brave_api_key: e.target.value})}
                  className="w-full bg-[#1C1C1F] border border-[#27272A] text-zinc-200 text-xs rounded p-2 focus:ring-1 focus:ring-indigo-500 outline-none font-mono"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] text-zinc-400 font-mono block">Local PostgreSql Address Link</label>
                <input
                  type="text"
                  value={mcpConfigValues.postgres_uri}
                  onChange={(e) => setMcpConfigValues({...mcpConfigValues, postgres_uri: e.target.value})}
                  className="w-full bg-[#1C1C1F] border border-[#27272A] text-zinc-200 text-xs rounded p-2 focus:ring-1 focus:ring-indigo-500 outline-none font-mono"
                />
              </div>
            </div>
          </div>

          <div className="bg-[#050505] border border-[#27272A] p-4 rounded relative">
            <div className="absolute right-4 top-4 flex gap-1.5">
              <button
                onClick={() => handleCopy(generatedMcpConfig, 'mcp_json')}
                className="p-1.5 bg-[#1C1C1F] hover:bg-zinc-800 border border-[#27272A] text-zinc-300 rounded text-xs flex items-center gap-1 transition-all cursor-pointer font-sans"
              >
                {isCopied === 'mcp_json' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 text-indigo-400" />}
                {isCopied === 'mcp_json' ? 'Copied' : 'Copy Configuration'}
              </button>
            </div>

            <h4 className="text-[11px] font-mono text-zinc-500 uppercase tracking-wider mb-2 select-none">Config Output: ~/.mcp_config.json</h4>
            <pre className="font-mono text-xs text-indigo-300 overflow-x-auto select-all leading-relaxed whitespace-pre p-2 border border-zinc-900 bg-[#050505] rounded">
              {generatedMcpConfig}
            </pre>
          </div>
        </div>
      )}

      {activeTab === 'tauri' && (
        <div className="space-y-4 font-sans text-xs">
          <div className="bg-[#121214] p-4 border border-[#27272A] rounded space-y-3.5">
            <h3 className="text-sm font-semibold text-zinc-200">Multi-Step Tauri Integration (Rust-Based Client Core)</h3>
            <p className="text-zinc-500 text-[11px] leading-relaxed">
              Tauri uses high-performant Rust processes to manage low-level IPC sandboxing and spin up standard input/output streams with the local terminal tools safely.
            </p>

            <div className="space-y-3 pt-1">
              <div className="flex gap-2.5 items-start">
                <span className="bg-indigo-600/10 text-indigo-400 font-mono text-[10px] w-5 h-5 rounded-full flex items-center justify-center shrink-0">1</span>
                <div>
                  <h4 className="font-semibold text-zinc-300">Create the IPC Shell Channels</h4>
                  <p className="text-[11px] text-zinc-500 mt-0.5">Define Tauri commands in <code className="font-mono bg-[#1C1C1F] px-1 text-slate-300 border border-zinc-800 rounded">src-tauri/src/main.rs</code> to launch executable binaries recursively on the machine.</p>
                </div>
              </div>

              <div className="flex gap-2.5 items-start">
                <span className="bg-indigo-600/10 text-indigo-400 font-mono text-[10px] w-5 h-5 rounded-full flex items-center justify-center shrink-0">2</span>
                <div>
                  <h4 className="font-semibold text-zinc-300">Establish JSON-RPC Serializer</h4>
                  <p className="text-[11px] text-zinc-500 mt-0.5">Tauri handles asynchronous threading seamlessly. Ensure you write to stdio using carriage returns <code className="font-mono bg-[#1C1C1F] px-1 text-indigo-400 rounded">"\n"</code> to terminate messages clearly.</p>
                </div>
              </div>

              <div className="flex gap-2.5 items-start">
                <span className="bg-indigo-600/10 text-indigo-400 font-mono text-[10px] w-5 h-5 rounded-full flex items-center justify-center shrink-0">3</span>
                <div>
                  <h4 className="font-semibold text-zinc-300">Initialize Puter client loop</h4>
                  <p className="text-[11px] text-zinc-500 mt-0.5">Let your Tauri UI load the serverless window frame. When a response is read, route standard JSON objects using Tauri&apos;s <code className="font-mono bg-[#1C1C1F] text-indigo-400 px-1 rounded border border-[#27272A]">invoke("dispatch_mcp")</code> method.</p>
                </div>
              </div>
            </div>
          </div>

          {/* Rust Code snippet layout */}
          <div className="bg-[#050505] border border-[#27272A] p-4 rounded relative">
            <button
              onClick={() => handleCopy(tauriCodeSnippet, 'tauri_code')}
              className="absolute right-4 top-4 p-1.5 bg-[#1C1C1F] hover:bg-zinc-800 border border-[#27272A] text-zinc-300 rounded text-xs flex items-center gap-1 transition-all cursor-pointer font-sans"
            >
              {isCopied === 'tauri_code' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 text-indigo-400" />}
              {isCopied === 'tauri_code' ? 'Copied' : 'Copy System Code'}
            </button>
            <h4 className="text-[11px] font-mono text-zinc-500 uppercase tracking-widest mb-2 select-none">Tauri Code Template (src-tauri/src/main.rs)</h4>
            <pre className="font-mono text-xs text-indigo-300 overflow-x-auto leading-relaxed select-all max-h-[280px]">
              {tauriCodeSnippet}
            </pre>
          </div>
        </div>
      )}

      {activeTab === 'electron' && (
        <div className="space-y-4 font-sans text-xs">
          <div className="bg-[#121214] p-4 border border-[#27272A] rounded space-y-3.5">
            <h3 className="text-sm font-semibold text-zinc-200">Secure Node.js Electron Integration Protocols</h3>
            <p className="text-zinc-500 text-[11px] leading-relaxed">
              Electron runs full-fledged Node.js API loops, allowing standard child processes setups without writing C-native wrappers.
            </p>

            <div className="space-y-3 pt-1">
              <div className="flex gap-2.5 items-start">
                <span className="bg-indigo-600/10 text-indigo-400 font-mono text-[10px] w-5 h-5 rounded-full flex items-center justify-center shrink-0">1</span>
                <div>
                  <h4 className="font-semibold text-zinc-300">Configure absolute preload settings</h4>
                  <p className="text-[11px] text-zinc-500 mt-0.5">Secure your desktop container. Never run the frontend inside window elements with <code className="font-mono bg-[#1C1C1F] text-red-400 px-1 rounded">nodeIntegration: true</code>. Leverage contextIsolation instead.</p>
                </div>
              </div>

              <div className="flex gap-2.5 items-start">
                <span className="bg-indigo-600/10 text-indigo-400 font-mono text-[10px] w-5 h-5 rounded-full flex items-center justify-center shrink-0">2</span>
                <div>
                  <h4 className="font-semibold text-zinc-300">Spawn background subprocess</h4>
                  <p className="text-[11px] text-zinc-500 mt-0.5">Spawns MCP packages as subprocess nodes, writing and reading asynchronously back and forth over channels.</p>
                </div>
              </div>
            </div>
          </div>

          {/* JS Code snippet layout */}
          <div className="bg-[#050505] border border-[#27272A] p-4 rounded relative">
            <button
              onClick={() => handleCopy(electronCodeSnippet, 'electron_code')}
              className="absolute right-4 top-4 p-1.5 bg-[#1C1C1F] hover:bg-zinc-800 border border-[#27272A] text-zinc-300 rounded text-xs flex items-center gap-1 transition-all cursor-pointer font-sans"
            >
              {isCopied === 'electron_code' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 text-indigo-400" />}
              {isCopied === 'electron_code' ? 'Copied' : 'Copy System Code'}
            </button>
            <h4 className="text-[11px] font-mono text-zinc-500 uppercase tracking-widest mb-2 select-none">Electron Boilerplate File (preload.js + main.js)</h4>
            <pre className="font-mono text-xs text-indigo-300 overflow-x-auto leading-relaxed select-all max-h-[280px]">
              {electronCodeSnippet}
            </pre>
          </div>
        </div>
      )}

    </div>
  );
}

const tauriCodeSnippet = `// Rust Main System Process - tauri.conf.json & main.rs
use tauri::{command, State, Window};
use std::process::{Command, Stdio};
use std::io::{Write, BufReader, BufRead};
use serde::{Serialize, Deserialize};

#[derive(Serialize, Deserialize, Debug)]
struct RpcMessage {
    jsonrpc: String,
    method: String,
    params: serde_json::Value,
    id: u64,
}

#[command]
async fn dispatch_mcp(
    server_cmd: String, 
    server_args: Vec<String>, 
    payload: String
) -> Result<String, String> {
    // 1. Secure Sandboxed execution constraints
    if !server_cmd.starts_with("node") && !server_cmd.starts_with("npx") {
        return Err("Blocked: Binary commands restricted to verified JS nodes.".to_string());
    }

    // 2. Spawn local MCP Server with stdio capabilities
    let mut child = Command::new(server_cmd)
        .args(server_args)
        .stdin(Stdio::piped())
        .stdout(Stdio::piped())
        .spawn()
        .map_err(|e| e.to_string())?;

    // 3. Write RPC object secure string
    {
        let stdin = child.stdin.as_mut().ok_or("Could not bind main stdin")?;
        stdin.write_all(format!("{}\\n", payload).as_bytes())
            .map_err(|e| e.to_string())?;
        stdin.flush().map_err(|e| e.to_string())?;
    }

    // 4. Retrieve JSON-RPC Response asynchronously
    let stdout = child.stdout.ok_or("Could not bind stdout stream")?;
    let mut reader = BufReader::new(stdout);
    let mut response = String::new();
    
    reader.read_line(&mut response).map_err(|e| e.to_string())?;
    Ok(response)
}

fn main() {
    tauri::Builder::default()
        .invoke_handler(tauri::generate_handler![dispatch_mcp])
        .run(tauri::generate_context!())
        .expect("error while running tauri app");
}
`;

const electronCodeSnippet = `// Preload IPC Configuration: preload.js
const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('mcpBridge', {
  sendRpcCall: (serverName, method, params) => {
    return ipcRenderer.invoke('mcp-rpc-request', { serverName, method, params });
  }
});

// Electron Desktop Main Core Processor: main.js
const { app, BrowserWindow, ipcMain } = require('electron');
const { spawn } = require('child_process');
const path = require('path');

let mcpProcesses = {};

ipcMain.handle('mcp-rpc-request', async (event, { serverName, method, params }) => {
  return new Promise((resolve, reject) => {
    // Safe fallback child mapping
    const serverConfig = {
      'filesystem-server': { cmd: 'node', args: ['./mcp-filesystem/index.js'] },
      'git-server': { cmd: 'npx', args: ['-y', '@modelcontextprotocol/server-git'] }
    };

    const cfg = serverConfig[serverName];
    if (!cfg) return reject(new Error('Specified server is missing configuration.'));

    // Check if process already initialized
    let proc = mcpProcesses[serverName];
    if (!proc) {
      proc = spawn(cfg.cmd, cfg.args);
      mcpProcesses[serverName] = proc;
    }

    // Format single line standard RPC message
    const payload = JSON.stringify({
      jsonrpc: '2.0',
      method,
      params,
      id: Date.now()
    });

    proc.stdout.once('data', (data) => {
      try {
        const responseString = data.toString().trim();
        resolve(JSON.parse(responseString));
      } catch (e) {
        resolve({ error: { message: data.toString() } });
      }
    });

    proc.stdin.write(payload + '\\n');
  });
});
`;
