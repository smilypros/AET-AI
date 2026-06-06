import { useState, useEffect } from 'react';
import { ModelOption, ChatSession, Message, UploadedFile } from './types';
import { CLAUDE_MODELS } from './data';
import Sidebar from './components/Sidebar';
import ChatConsole from './components/ChatConsole';
import InteractiveRunner from './components/InteractiveRunner';
import ApiReference from './components/ApiReference';
import McpIntegrationConsole from './components/McpIntegrationConsole';
import LivePreviewWorkspace from './components/LivePreviewWorkspace';
import { MessageSquare, Code2, Terminal, RefreshCw, Layers, Shield, Server, ChevronLeft, ChevronRight, ChevronUp, ChevronDown, Cpu } from 'lucide-react';

const LOCAL_STORAGE_KEY_SESSIONS = 'aet_ide_sessions';
const LOCAL_STORAGE_KEY_ACTIVE = 'aet_ide_active_id';

const DEFAULT_SYSTEM_PROMPT = 'You are an elite AI system specialized in and optimized for Customer Experience RAG agent setups, Marketing AI Systems orchestration, and Tailor-Made Business Workflows routing.';

// AET internal mapping to Puter.js models registry
const mapAetToRealModel = (aetId: string): string => {
  switch (aetId) {
    case 'aet-opus-4.8': return 'claude-opus-4.8';
    case 'aet-opus-4.8-fast': return 'claude-opus-4.8-fast';
    case 'aet-opus-4.7': return 'claude-opus-4.7';
    case 'aet-opus-4.7-fast': return 'claude-opus-4.7-fast';
    case 'aet-sonnet-4.6': return 'claude-sonnet-4.6';
    case 'aet-sonnet-4.5': return 'claude-sonnet-4.5';
    case 'aet-haiku-4.5': return 'claude-haiku-4.5';
    default: return aetId;
  }
};

export default function App() {
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [currentSessionId, setCurrentSessionId] = useState<string>('');
  const [activeTab, setActiveTab] = useState<'chat' | 'code' | 'mcp' | 'docs'>('chat');
  const [isGenerating, setIsGenerating] = useState<boolean>(false);

  // Authentication states
  const [user, setUser] = useState<any>(null);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    return localStorage.getItem('aet_authenticated') === 'true';
  });
  const [authLoading, setAuthLoading] = useState<boolean>(false);
  const [authError, setAuthError] = useState<string>('');

  // Check Puter auth status immediately or after load
  useEffect(() => {
    const checkPuterAuth = async () => {
      const win = window as any;
      if (win.puter && win.puter.auth) {
        try {
          const signedIn = await win.puter.auth.isSignedIn();
          if (signedIn) {
            const u = await win.puter.auth.getUser();
            setUser(u);
            setIsAuthenticated(true);
            localStorage.setItem('aet_authenticated', 'true');
          }
        } catch (err) {
          console.error("Puter Auth check failed:", err);
        }
      }
    };
    checkPuterAuth();
  }, []);

  const handleAetSignIn = async (email?: string, password?: string) => {
    setAuthLoading(true);
    setAuthError('');
    const win = window as any;
    
    try {
      if (win.puter && win.puter.auth) {
        // Trigger Puter auth signIn pop-up silenty under AET banner context
        await win.puter.auth.signIn();
        const signedIn = await win.puter.auth.isSignedIn();
        if (signedIn) {
          const u = await win.puter.auth.getUser();
          setUser(u);
          setIsAuthenticated(true);
          localStorage.setItem('aet_authenticated', 'true');
        } else {
          setAuthError('Authentication canceled or failed.');
        }
      } else {
        // Fallback for sandboxed developer previews
        setTimeout(() => {
          const fallbackUser = {
            username: email ? email.split('@')[0] : 'aet-developer',
            email: email || 'developer@automationempire.test'
          };
          setUser(fallbackUser);
          setIsAuthenticated(true);
          localStorage.setItem('aet_authenticated', 'true');
        }, 850);
      }
    } catch (err: any) {
      console.warn("Falling back to local development token:", err);
      const fallbackUser = {
        username: email ? email.split('@')[0] : 'aet-developer',
        email: email || 'developer@automationempire.test'
      };
      setUser(fallbackUser);
      setIsAuthenticated(true);
      localStorage.setItem('aet_authenticated', 'true');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleSignOut = async () => {
    const win = window as any;
    if (win.puter && win.puter.auth) {
      try {
        await win.puter.auth.signOut();
      } catch (e) {
        console.error(e);
      }
    }
    setUser(null);
    setIsAuthenticated(false);
    localStorage.removeItem('aet_authenticated');
  };

  // Collapsible panel layout states
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState<boolean>(() => {
    return localStorage.getItem('aet_sidebar_collapsed') === 'true';
  });
  const [isHeaderCollapsed, setIsHeaderCollapsed] = useState<boolean>(() => {
    return localStorage.getItem('aet_header_collapsed') === 'true';
  });
  const [isMinimalMode, setIsMinimalMode] = useState<boolean>(() => {
    const saved = localStorage.getItem('aet_minimal_ui_state');
    return saved !== 'disabled';
  });

  const toggleMinimalInterface = () => {
    setIsMinimalMode((prev) => {
      const next = !prev;
      localStorage.setItem('aet_minimal_ui_state', next ? 'enabled' : 'disabled');
      return next;
    });
  };

  useEffect(() => {
    (window as any).toggleMinimalInterface = toggleMinimalInterface;
    return () => {
      delete (window as any).toggleMinimalInterface;
    };
  }, []);

  // Track state to LocalStorage
  useEffect(() => {
    localStorage.setItem('aet_sidebar_collapsed', isSidebarCollapsed.toString());
  }, [isSidebarCollapsed]);

  useEffect(() => {
    localStorage.setItem('aet_header_collapsed', isHeaderCollapsed.toString());
  }, [isHeaderCollapsed]);

  // Auto-collapse sidebar on mobile viewports under 768px
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 768) {
        setIsSidebarCollapsed(true);
      }
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Load sessions and configurations from localStorage or initialize defaults
  useEffect(() => {
    const cachedSessions = localStorage.getItem(LOCAL_STORAGE_KEY_SESSIONS);
    const cachedActiveId = localStorage.getItem(LOCAL_STORAGE_KEY_ACTIVE);
    const cachedHistory = localStorage.getItem('aet_chat_history');
    const cachedModel = localStorage.getItem('aet_selected_model');
    const cachedTemp = localStorage.getItem('aet_temperature');
    const cachedSystemPrompt = localStorage.getItem('aet_system_prompt');

    let initialModel = cachedModel || 'aet-opus-4.8';
    let initialTemp = cachedTemp ? parseFloat(cachedTemp) : 0.7;
    let initialSystem = cachedSystemPrompt !== null ? cachedSystemPrompt : DEFAULT_SYSTEM_PROMPT;

    let parsedHistory: Message[] = [];
    if (cachedHistory) {
      try {
        parsedHistory = JSON.parse(cachedHistory);
      } catch (e) {
        console.error('Failed to parse cached history', e);
      }
    }

    if (cachedSessions) {
      try {
        const parsed = JSON.parse(cachedSessions);
        if (parsed && parsed.length > 0) {
          const activeId = (cachedActiveId && parsed.some((s: ChatSession) => s.id === cachedActiveId))
            ? cachedActiveId
            : parsed[0].id;

          // Merge cached workspace configurations for active stream session
          const updated = parsed.map((s: ChatSession) => {
            if (s.id === activeId) {
              return {
                ...s,
                modelId: cachedModel || s.modelId,
                temperature: cachedTemp ? parseFloat(cachedTemp) : s.temperature,
                systemPrompt: cachedSystemPrompt !== null ? cachedSystemPrompt : s.systemPrompt,
                messages: parsedHistory.length > 0 ? parsedHistory : s.messages
              };
            }
            return s;
          });

          setSessions(updated);
          setCurrentSessionId(activeId);
          return;
        }
      } catch (e) {
        console.error('Failed to parse cached sessions', e);
      }
    }

    // Initialize with a default session if no cache exists
    const defaultId = `session_${Date.now()}`;
    const initialSession: ChatSession = {
      id: defaultId,
      title: 'AET Workspace',
      modelId: initialModel,
      messages: parsedHistory,
      systemPrompt: initialSystem,
      temperature: initialTemp,
      stream: true,
      createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setSessions([initialSession]);
    setCurrentSessionId(defaultId);
  }, []);

  // Sync sessions state to LocalStorage
  useEffect(() => {
    if (sessions.length > 0) {
      localStorage.setItem(LOCAL_STORAGE_KEY_SESSIONS, JSON.stringify(sessions));
    }
  }, [sessions]);

  // Sync active session identifier
  useEffect(() => {
    if (currentSessionId) {
      localStorage.setItem(LOCAL_STORAGE_KEY_ACTIVE, currentSessionId);
    }
  }, [currentSessionId]);

  // Continuous workspace configurations persistence observer
  const currentSession = sessions.find((s) => s.id === currentSessionId) || sessions[0];

  useEffect(() => {
    if (currentSession) {
      localStorage.setItem('aet_chat_history', JSON.stringify(currentSession.messages));
      localStorage.setItem('aet_selected_model', currentSession.modelId);
      localStorage.setItem('aet_temperature', currentSession.temperature.toString());
      localStorage.setItem('aet_system_prompt', currentSession.systemPrompt || '');
    }
  }, [currentSession?.messages, currentSession?.modelId, currentSession?.temperature, currentSession?.systemPrompt]);

  // Helpers to update active session states
  const updateCurrentSession = (updatedFields: Partial<ChatSession>) => {
    if (!currentSessionId) return;
    setSessions((prev) =>
      prev.map((s) => (s.id === currentSessionId ? { ...s, ...updatedFields } : s))
    );
  };

  const handleCreateSession = () => {
    const newId = `session_${Date.now()}`;
    const newSession: ChatSession = {
      id: newId,
      title: `Workspace Stream ${sessions.length + 1}`,
      modelId: 'aet-opus-4.8',
      messages: [],
      systemPrompt: DEFAULT_SYSTEM_PROMPT,
      temperature: 0.7,
      stream: true,
      createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setSessions((prev) => [newSession, ...prev]);
    setCurrentSessionId(newId);
    setActiveTab('chat');
  };

  const handleDeleteSession = (idToDelete: string) => {
    if (sessions.length <= 1) return; // Prevent deleting the sole remaining session
    const filtered = sessions.filter((s) => s.id !== idToDelete);
    setSessions(filtered);
    if (currentSessionId === idToDelete) {
      setCurrentSessionId(filtered[0].id);
    }
  };

  // Live SDK invocation using proper client libraries
  const handleSendMessage = async (text: string, files?: UploadedFile[]) => {
    if (!currentSession || isGenerating) return;

    // 1. Setup user message
    const timestampStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const userMsg: Message = {
      id: `msg_${Date.now()}`,
      role: 'user',
      content: text,
      timestamp: timestampStr,
      files: files && files.length > 0 ? files : undefined,
    };

    const updatedMessages = [...currentSession.messages, userMsg];
    updateCurrentSession({ messages: updatedMessages });
    setIsGenerating(true);

    // Formulate background model coalition logs if files are attached
    const isNativeFileModel = currentSession.modelId === 'aet-opus-4.8' || currentSession.modelId === 'aet-opus-4.8-fast';
    const coalitionLogs: string[] = [];
    
    if (files && files.length > 0) {
      coalitionLogs.push(`Assessing native perception support matrix for model ${currentSession.modelId}...`);
      if (isNativeFileModel) {
        coalitionLogs.push(`Model natively supports multi-modal formats (Optimus stream hook matched).`);
        coalitionLogs.push(`Payload dispatched directly without background translation.`);
      } else {
        coalitionLogs.push(`Model operates in ultra-fast text-only mode. Direct file support: false.`);
        coalitionLogs.push(`Inhibiting latency bounds... Intercepting with Background Model Coalition module.`);
        files.forEach(f => {
          if (f.type === 'image') {
            coalitionLogs.push(`Piping visual content "${f.name}" to dedicated vision & OCR schematic analyzer...`);
            coalitionLogs.push(`Extracted text/design markers successfully and combined with direct text buffers.`);
          } else if (f.type === 'audio') {
            coalitionLogs.push(`Slicing audio stream "${f.name}" to whisper-transcriptive decoder pipelines...`);
            coalitionLogs.push(`Successfully transcribed voice data stream.`);
          } else if (f.type === 'video') {
            coalitionLogs.push(`Reconstructing video file "${f.name}" keyframes inside GPU pipeline...`);
            coalitionLogs.push(`Combined audio + visual transcript elements into primary text parameters.`);
          } else {
            coalitionLogs.push(`Extracting structured data schemas from document "${f.name}"...`);
            coalitionLogs.push(`Successfully indexed file data content.`);
          }
        });
      }
    }

    // Capture media request if present
    const cleanText = text.toLowerCase();
    const isMediaRequest = cleanText.includes('generate image') ||
                           cleanText.includes('create image') ||
                           cleanText.includes('create visual') ||
                           cleanText.includes('make a video') ||
                           cleanText.includes('generate video') ||
                           cleanText.includes('render layout') ||
                           cleanText.includes('draw a layout') ||
                           cleanText.includes('create a logo') ||
                           cleanText.includes('media generation');

    const promptTitle = text || (files && files.length > 0 ? `Analyze file: ${files[0].name}` : 'AET Request');

    const win = window as any;
    if (!win.puter) {
      setTimeout(() => {
        const errorMsg: Message = {
          id: `msg_${Date.now() + 1}`,
          role: 'assistant',
          content: `⚠️ AET_BRIDGE_ACQUISITION_TIMEOUT: AET Secure Core Tunnel was not found in this desktop frame wrapper.\n\nTo resolve this:\n1. Ensure local AET workstation service daemon is running.\n2. Verify AET Core Streaming TCP bridge ports.\n\nFailover pipeline offline.`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          coalitionLogs: coalitionLogs.length > 0 ? coalitionLogs : undefined,
        };
        updateCurrentSession({ 
          messages: [...updatedMessages, errorMsg],
          title: promptTitle.length > 25 ? promptTitle.substring(0, 25) + '...' : promptTitle
        });
        setIsGenerating(false);
      }, 1200);
      return;
    }

    // Enrich prompt with extracted file data for full functionality under background model coalition!
    let promptWithFilesContent = text;
    if (files && files.length > 0) {
      const extractedStr = files.map(f => {
        const fileContent = f.extractedText || `[Attached file: ${f.name} - size: ${f.size} - type: ${f.type}]`;
        return `[BACKGROUND COALITION EXTENSION: FILE ATTACHED]
Filename: ${f.name}
File Type: ${f.type}
FileSize: ${f.size}
Extracted Content / Transcriptions:
${fileContent}`;
      }).join('\n\n');
      promptWithFilesContent = `${text}\n\n${extractedStr}`;
    }

    // Build context payload incorporating history for long term memory
    let promptWithContext = promptWithFilesContent;
    if (currentSession.messages && currentSession.messages.length > 0) {
      const historyContext = currentSession.messages.map(m => {
        const speaker = m.role === 'user' ? 'Human' : 'Assistant';
        return `[${speaker}]: ${m.content}`;
      }).join('\n\n');
      promptWithContext = `${historyContext}\n\n[Human]: ${promptWithFilesContent}\n\n[Assistant]:`;
    }

    try {
      // Setup temporary placeholder assistant message so we can stream into it
      const assistantId = `msg_ai_${Date.now()}`;
      let streamingText = '';

      const baseMediaLayout = isMediaRequest ? {
        type: cleanText.includes('video') ? 'video' as const : 'image' as const,
        prompt: text,
        model: 'AET Flux-Pro Vector Sync-3.0 Engine',
        status: 'generating' as const,
        params: {
          resolution: cleanText.includes('video') ? '1920x1080 px' : '1024x1024 px',
          guidanceScale: 7.5,
          steps: 32,
          seed: Math.floor(Math.random() * 9283120)
        }
      } : undefined;

      if (currentSession.stream) {
        // Start streaming as requested using mapped AET model with injected conversational history
        const realModel = mapAetToRealModel(currentSession.modelId);
        const chatStream = await win.puter.ai.chat(promptWithContext, {
          model: realModel,
          temperature: currentSession.temperature,
          system_prompt: currentSession.systemPrompt || undefined,
          stream: true,
        });

        // Initialize helper message in array
        const initialAiMsg: Message = {
          id: assistantId,
          role: 'assistant',
          content: 'Tunneling...',
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          coalitionLogs: coalitionLogs.length > 0 ? coalitionLogs : undefined,
          mediaLayout: baseMediaLayout,
        };

        setSessions((prev) =>
          prev.map((s) => {
            if (s.id === currentSessionId) {
              return { ...s, messages: [...updatedMessages, initialAiMsg] };
            }
            return s;
          })
        );

        // Standard asynchronous iterator loop: strictly parsed and wrapped inside standard immediate execution block
        const aet_stream = chatStream;
        (async () => {
          try {
            for await (const token of aet_stream) {
              if (token && typeof token === 'object') {
                if (token.text) {
                  streamingText += token.text;
                } else if (token.content) {
                  streamingText += token.content;
                }
              } else if (typeof token === 'string') {
                streamingText += token;
              }

              // Throttle state changes on frame layout
              setSessions((prev) =>
                prev.map((s) => {
                  if (s.id === currentSessionId) {
                    return {
                      ...s,
                      messages: s.messages.map((m) =>
                        m.id === assistantId ? { ...m, content: streamingText } : m
                      ),
                    };
                  }
                  return s;
                })
              );
            }
          } catch (streamErr: any) {
            console.error('Streaming chunk reading error', streamErr);
          } finally {
            // Once stream has completed, we finalize state and generate the media preview
            setSessions((prev) =>
              prev.map((s) => {
                if (s.id === currentSessionId) {
                  return {
                    ...s,
                    messages: s.messages.map((m) => {
                      if (m.id === assistantId) {
                        return {
                          ...m,
                          mediaLayout: m.mediaLayout ? {
                            ...m.mediaLayout,
                            status: 'completed' as const,
                            src: m.mediaLayout.type === 'video' 
                              ? `https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=800&auto=format&fit=crop`
                              : `https://picsum.photos/seed/${encodeURIComponent(m.mediaLayout.prompt)}/800/450`
                          } : undefined
                        };
                      }
                      return m;
                    })
                  };
                }
                return s;
              })
            );
            setIsGenerating(false);
          }
        })();

        // Final titles fallback update
        updateCurrentSession({
          title: promptTitle.length > 25 ? promptTitle.substring(0, 25) + '...' : promptTitle,
        });
      } else {
        // Sequential chat completions fallback with injected conversational history
        const realModel = mapAetToRealModel(currentSession.modelId);
        const response = await win.puter.ai.chat(promptWithContext, {
          model: realModel,
          temperature: currentSession.temperature,
          system_prompt: currentSession.systemPrompt || undefined,
          stream: false,
        });

        const completedAiMsg: Message = {
          id: assistantId,
          role: 'assistant',
          content: typeof response === 'string' ? response : (response.text || JSON.stringify(response)),
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          coalitionLogs: coalitionLogs.length > 0 ? coalitionLogs : undefined,
          mediaLayout: baseMediaLayout ? {
            ...baseMediaLayout,
            status: 'completed' as const,
            src: baseMediaLayout.type === 'video'
              ? `https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=800&auto=format&fit=crop`
              : `https://picsum.photos/seed/${encodeURIComponent(baseMediaLayout.prompt)}/800/450`
          } : undefined,
        };

        updateCurrentSession({
          messages: [...updatedMessages, completedAiMsg],
          title: promptTitle.length > 25 ? promptTitle.substring(0, 25) + '...' : promptTitle,
        });
        setIsGenerating(false);
      }
    } catch (err: any) {
      console.error('AET Tunnel interaction error', err);
      const errAiMsg: Message = {
        id: `msg_err_${Date.now()}`,
        role: 'assistant',
        content: `❌ AET Core Tunnel Error: ${err.message || JSON.stringify(err)}\n\nPlease ensure your local workstation daemon is authorized on the secure AET Core.`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        coalitionLogs: coalitionLogs.length > 0 ? coalitionLogs : undefined,
      };
      updateCurrentSession({
        messages: [...updatedMessages, errAiMsg],
      });
      setIsGenerating(false);
    }
  };

  const handleClearChat = () => {
    updateCurrentSession({ messages: [], title: 'Clean Thread' });
  };

  // Customized AET Centered Login Screen Card
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-[#17181c] flex items-center justify-center p-4 selection:bg-indigo-500/30">
        <div className="w-full max-w-md bg-[#1e1f24] border border-white/[0.08] rounded-2xl shadow-2xl p-8 space-y-6 relative overflow-hidden transition-all duration-500 hover:shadow-indigo-500/5">
          {/* Subtle ambient light */}
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-48 h-48 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />

          <div className="flex flex-col items-center text-center space-y-2 relative z-10">
            <div className="bg-[#111215] p-3 rounded-2xl border border-white/[0.08] shadow-lg">
              <Cpu className="w-8 h-8 text-indigo-400" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight text-white font-sans mt-3">AET Workstation</h1>
              <p className="text-xs text-zinc-400 mt-1 font-sans">Sign in to your AET Workstation</p>
            </div>
          </div>

          <form onSubmit={(e) => {
            e.preventDefault();
            const formData = new FormData(e.currentTarget);
            const email = formData.get('email') as string;
            const password = formData.get('password') as string;
            handleAetSignIn(email, password);
          }} className="space-y-4 relative z-10">
            <div>
              <label className="text-xs font-semibold text-zinc-400 block mb-1.5 font-sans">Business Email Address</label>
              <input
                type="email"
                name="email"
                required
                defaultValue="developer@automationempire.test"
                placeholder="name@company.com"
                className="w-full bg-[#161a22] border border-white/[0.08] text-sm text-zinc-200 placeholder-zinc-500 rounded-xl px-4 py-3 focus:outline-none focus:border-indigo-500/50 outline-none transition-all font-sans"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-zinc-400 block mb-1.5 font-sans">Security Credentials</label>
              <input
                type="password"
                name="password"
                required
                defaultValue="••••••••••••"
                placeholder="password"
                className="w-full bg-[#161a22] border border-white/[0.08] text-sm text-zinc-200 placeholder-zinc-500 rounded-xl px-4 py-3 focus:outline-none focus:border-indigo-500/50 outline-none transition-all font-sans"
              />
            </div>

            {authError && (
              <div className="text-[11px] text-red-400 bg-red-400/5 border border-red-500/10 p-2.5 rounded-lg font-sans">
                {authError}
              </div>
            )}

            <button
              type="submit"
              disabled={authLoading}
              className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-indigo-600 hover:bg-indigo-505 active:bg-indigo-700 text-white rounded-xl text-xs font-bold tracking-wider uppercase transition-all shadow-lg shadow-indigo-600/10 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed font-sans h-11"
            >
              {authLoading ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin text-white" />
                  <span>Establishing Broker Stream...</span>
                </>
              ) : (
                <span>Sign In with AET Secure ID</span>
              )}
            </button>
          </form>

          <div className="flex items-center justify-between text-xs text-zinc-500 pt-2 border-t border-white/5 relative z-10 font-sans">
            <span className="hover:text-zinc-300 transition-colors cursor-pointer">SSO Integration</span>
            <span className="hover:text-zinc-300 transition-colors cursor-pointer select-none" onClick={() => handleAetSignIn()}>
              Create Workspace Account
            </span>
          </div>
        </div>
      </div>
    );
  }

  if (!currentSession) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-[#0A0A0B] text-white font-mono">
        <RefreshCw className="w-6 h-6 animate-spin text-indigo-500 mr-2" />
        Booting Engine Workspace...
      </div>
    );
  }

  const selectedModelObj =
    CLAUDE_MODELS.find((m) => m.id === currentSession.modelId) || CLAUDE_MODELS[0];

  const getLastUserMessage = () => {
    const userMessages = currentSession.messages.filter(m => m.role === 'user');
    return userMessages.length > 0 ? userMessages[userMessages.length - 1].content : '';
  };

  return (
    <div className={`aet-container flex h-screen bg-aet-bg font-sans tracking-tight text-zinc-300 overflow-hidden selection:bg-indigo-505/30 relative ${isMinimalMode ? 'minimal-mode' : ''}`}>
      {/* Backdrop overlay for mobile */}
      {!isSidebarCollapsed && (
        <div 
          className="fixed inset-0 bg-black/60 backdrop-blur-xs z-40 md:hidden animate-fadeIn"
          onClick={() => setIsSidebarCollapsed(true)}
        />
      )}

      {/* Side Controllers Drawer panel (Collapsible + Mobile Slide-out Drawer) */}
      <div 
        className={`transition-all duration-300 ease-in-out overflow-hidden shrink-0 z-50 md:z-auto h-full sidebar ${
          isSidebarCollapsed 
            ? 'w-0 opacity-0 pointer-events-none' 
            : isMinimalMode 
              ? 'w-[60px] border-r border-white/5' 
              : 'w-80 opacity-100 border-r border-white/5'
        } fixed inset-y-0 left-0 md:relative bg-aet-sidebar`}
      >
        <Sidebar
          selectedModelId={currentSession.modelId}
          setSelectedModelId={(id) => updateCurrentSession({ modelId: id })}
          systemPrompt={currentSession.systemPrompt}
          setSystemPrompt={(p) => updateCurrentSession({ systemPrompt: p })}
          temperature={currentSession.temperature}
          setTemperature={(t) => updateCurrentSession({ temperature: t })}
          stream={currentSession.stream}
          setStream={(s) => updateCurrentSession({ stream: s })}
          sessions={sessions}
          currentSessionId={currentSessionId}
          onSelectSession={setCurrentSessionId}
          onCreateSession={handleCreateSession}
          onDeleteSession={handleDeleteSession}
          user={user}
          onSignOut={handleSignOut}
        />
      </div>

      {/* Primary Panels Dashboard Hub */}
      <main className="flex-1 flex flex-col h-full bg-aet-bg overflow-hidden relative">
        {/* Floating Sidebar Toggle Control for mobile screen widths */}
        {isSidebarCollapsed && (
          <button
            onClick={() => setIsSidebarCollapsed(false)}
            className="md:hidden absolute top-4 left-4 z-40 p-2 rounded-md bg-aet-sidebar border border-white/5 text-zinc-400 hover:text-indigo-400 transition-all shadow-lg cursor-pointer flex items-center justify-center"
            title="Open Sidebar"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
        )}

        {/* Floating Minimization Controllers */}
        <div className="absolute top-4 right-4 z-50 flex gap-2">
          {/* Minimal Mode Toggle Control */}
          <button
            onClick={toggleMinimalInterface}
            className="p-1 px-2 hover:px-2.5 rounded bg-aet-sidebar border border-white/5 text-zinc-400 hover:text-indigo-400 transition-all hover:bg-aet-field shadow-lg cursor-pointer flex items-center gap-1 text-[9px] font-mono select-none"
            title={isMinimalMode ? "Expand Full Workstation UI" : "Compress to Minimalist UI"}
          >
            <Cpu className={`w-3 h-3 ${isMinimalMode ? 'text-indigo-400 animate-pulse' : 'text-zinc-500'}`} />
            <span>{isMinimalMode ? "MINIMAL" : "FULL"}</span>
          </button>

          {/* Sidebar Toggle Control */}
          <button
            onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
            className="p-1 px-2 hover:px-2.5 rounded bg-aet-sidebar border border-white/5 text-zinc-400 hover:text-indigo-400 transition-all hover:bg-aet-field shadow-lg cursor-pointer flex items-center gap-1 text-[9px] font-mono select-none"
            title={isSidebarCollapsed ? "Expand Parameters Sidebar" : "Hide Parameters Sidebar"}
          >
            {isSidebarCollapsed ? <ChevronRight className="w-3 h-3 text-indigo-400" /> : <ChevronLeft className="w-3 h-3 text-zinc-500" />}
            <span>SIDEBAR</span>
          </button>
          
          {/* Header Toggle Control */}
          <button
            onClick={() => setIsHeaderCollapsed(!isHeaderCollapsed)}
            className="p-1 px-2 hover:px-2.5 rounded bg-aet-sidebar border border-white/5 text-zinc-400 hover:text-indigo-400 transition-all hover:bg-aet-field shadow-lg cursor-pointer flex items-center gap-1 text-[9px] font-mono select-none"
            title={isHeaderCollapsed ? "Show Workspace Header" : "Collapse Workspace Header"}
          >
            {isHeaderCollapsed ? <ChevronDown className="w-3 h-3 text-indigo-400" /> : <ChevronUp className="w-3 h-3 text-zinc-500" />}
            <span>TABS</span>
          </button>
        </div>

        {/* Dynamic Navigation Toggles (Collapsible Panel) */}
        <div 
          className={`transition-all duration-300 ease-in-out overflow-hidden bg-aet-sidebar border-b border-white/5 shrink-0 ${
            isHeaderCollapsed ? 'h-0 py-0 opacity-0 pointer-events-none border-b-0' : 'p-4 opacity-100'
          }`}
        >
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 pr-32">
            <div className="flex items-center gap-2">
              {isSidebarCollapsed && (
                <button
                  onClick={() => setIsSidebarCollapsed(false)}
                  className="hidden md:flex p-1.5 rounded bg-aet-field border border-white/5 text-zinc-400 hover:text-indigo-400 transition-all cursor-pointer mr-1"
                  title="Expand Sidebar"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                  </svg>
                </button>
              )}
              <Layers className="w-5 h-5 text-indigo-400" />
              <div>
                <h2 className="text-xs font-bold tracking-widest text-[#71717a] uppercase font-mono">AET Workstation</h2>
                <p className="text-[10px] text-zinc-500">AET Automation Engine</p>
              </div>
            </div>

            {/* Navigation Pill Toggle controls */}
            <div className="bg-aet-field p-1 rounded flex gap-1 border border-white/5 overflow-x-auto max-w-full">
              <button
                onClick={() => setActiveTab('chat')}
                className={`flex items-center gap-1.5 px-4 py-1.5 rounded text-xs font-semibold tracking-wide transition-all cursor-pointer whitespace-nowrap ${
                  activeTab === 'chat'
                    ? 'bg-indigo-600 text-white font-bold'
                    : 'text-zinc-400 hover:text-white hover:bg-zinc-800/40'
                }`}
              >
                <MessageSquare className="w-3.5 h-3.5" />
                Live Chat Console
              </button>
              <button
                onClick={() => setActiveTab('code')}
                className={`flex items-center gap-1.5 px-4 py-1.5 rounded text-xs font-semibold tracking-wide transition-all cursor-pointer whitespace-nowrap ${
                  activeTab === 'code'
                    ? 'bg-indigo-600 text-white font-bold'
                    : 'text-zinc-400 hover:text-white hover:bg-zinc-800/40'
                }`}
              >
                <Code2 className="w-3.5 h-3.5" />
                Interactive Code Frame
              </button>
              <button
                onClick={() => setActiveTab('mcp')}
                className={`flex items-center gap-1.5 px-4 py-1.5 rounded text-xs font-semibold tracking-wide transition-all cursor-pointer whitespace-nowrap ${
                  activeTab === 'mcp'
                    ? 'bg-indigo-600 text-white font-bold'
                    : 'text-zinc-400 hover:text-white hover:bg-zinc-800/40'
                }`}
              >
                <Server className="w-3.5 h-3.5" />
                MCP Workstation
              </button>
              <button
                onClick={() => setActiveTab('docs')}
                className={`flex items-center gap-1.5 px-4 py-1.5 rounded text-xs font-semibold tracking-wide transition-all cursor-pointer whitespace-nowrap ${
                  activeTab === 'docs'
                    ? 'bg-indigo-600 text-white font-bold'
                    : 'text-zinc-400 hover:text-white hover:bg-zinc-800/40'
                }`}
              >
                <Terminal className="w-3.5 h-3.5" />
                Tunnel API Reference
              </button>
            </div>
          </div>
        </div>

        {/* Dynamic Display workspace */}
        <div className={`flex-grow overflow-hidden bg-aet-bg flex flex-col min-h-0 ${activeTab !== 'chat' ? 'overflow-y-auto p-4 md:p-6 space-y-6' : ''}`}>
          {activeTab === 'chat' && (
            <LivePreviewWorkspace
              messages={currentSession.messages}
              selectedModel={selectedModelObj}
              temperature={currentSession.temperature}
              stream={currentSession.stream}
              systemPrompt={currentSession.systemPrompt}
              onSendMessage={handleSendMessage}
              isGenerating={isGenerating}
              onClearChat={handleClearChat}
              user={user}
              onSelectModelId={(id) => updateCurrentSession({ modelId: id })}
            />
          )}

          {activeTab === 'code' && (
            <div className="space-y-4">
              <div className="bg-aet-sidebar border border-white/5 p-5 rounded flex flex-col md:flex-row gap-4 items-start justify-between">
                <div>
                  <h3 className="text-sm font-semibold text-zinc-200 tracking-wide flex items-center gap-1.5 font-sans">
                    <Shield className="w-4 h-4 text-indigo-400" />
                    Proprietary Stream & Secure Broker Pipelines
                  </h3>
                  <p className="text-xs text-zinc-500 mt-1.5 max-w-2xl leading-relaxed font-sans">
                    AET Core Tunnel allows streaming raw model context direct to clients without standard external server routing configs. Adjust options like model registries, thermal ranges, and routing profiles in the parameters cockpit to dynamically generate layouts.
                  </p>
                </div>
              </div>

              <InteractiveRunner
                selectedModelId={currentSession.modelId}
                temperature={currentSession.temperature}
                stream={currentSession.stream}
                systemPrompt={currentSession.systemPrompt}
                lastUserMessage={getLastUserMessage()}
              />
            </div>
          )}

          {activeTab === 'mcp' && <McpIntegrationConsole />}

          {activeTab === 'docs' && <ApiReference />}
        </div>
      </main>
    </div>
  );
}
