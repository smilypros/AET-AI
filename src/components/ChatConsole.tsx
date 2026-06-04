import React, { useState, useRef, useEffect } from 'react';
import { 
  Send, Sparkles, RefreshCw, Cpu, Bot, Zap, AlertTriangle, PlayCircle, 
  Paperclip, FileText, Music, Film, Image as ImageIcon, Sliders as SlidersHorizontal, Loader2, CheckCircle2, Terminal
} from 'lucide-react';
import { Message, ModelOption, UploadedFile } from '../types';

interface CodeHighlighterProps {
  code: string;
  language: string;
  key?: React.Key;
}

function CodeHighlighter({ code, language }: CodeHighlighterProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy', err);
    }
  };

  const renderHighlighted = () => {
    const keywords = new Set([
      'const', 'let', 'var', 'function', 'return', 'if', 'else', 'for', 'while', 'await', 
      'async', 'try', 'catch', 'import', 'from', 'export', 'default', 'class', 'extends', 
      'interface', 'type', 'public', 'private', 'protected', 'static', 'readonly', 'def', 
      'elif', 'as', 'print', 'in', 'is', 'not', 'and', 'or', 'true', 'false', 'null', 
      'undefined', 'void', 'fn', 'mut', 'pub', 'use', 'impl', 'trait', 'struct', 'enum',
      'package', 'module'
    ]);

    const lines = code.split('\n');
    return lines.map((line, lineIdx) => {
      let trimmed = line.trim();
      if (trimmed.startsWith('//') || trimmed.startsWith('#')) {
        return (
          <div key={lineIdx} className="text-[#52525B] font-normal italic font-mono text-[13px]">
            {line}
          </div>
        );
      }

      const tokens: React.ReactNode[] = [];
      let currentWord = '';
      let i = 0;

      while (i < line.length) {
        const char = line[i];

        if ((char === '/' && line[i + 1] === '/') || char === '#') {
          if (currentWord) {
            tokens.push(checkWord(currentWord));
            currentWord = '';
          }
          tokens.push(
            <span key={`comment-${i}`} className="text-[#52525B] font-normal italic font-mono text-[13px]">
              {line.substring(i)}
            </span>
          );
          break;
        }

        if (char === '"' || char === "'" || char === '`') {
          if (currentWord) {
            tokens.push(checkWord(currentWord));
            currentWord = '';
          }
          let stringVal = char;
          i++;
          while (i < line.length && line[i] !== char) {
            if (line[i] === '\\' && i + 1 < line.length) {
              stringVal += line[i] + line[i + 1];
              i += 2;
            } else {
              stringVal += line[i];
              i++;
            }
          }
          if (i < line.length) {
            stringVal += char;
            i++;
          }
          tokens.push(
            <span key={`string-${i}`} className="text-emerald-400 font-mono text-[13px]">
              {stringVal}
            </span>
          );
          continue;
        }

        if (/[a-zA-Z0-9_$]/.test(char)) {
          currentWord += char;
          i++;
        } else {
          if (currentWord) {
            tokens.push(checkWord(currentWord));
            currentWord = '';
          }
          tokens.push(<span key={`char-${i}`} className="text-zinc-400 font-mono text-[13px]">{char}</span>);
          i++;
        }
      }

      if (currentWord) {
        tokens.push(checkWord(currentWord));
      }

      function checkWord(word: string) {
        const wordKey = `${word}-${lineIdx}-${Math.random()}`;
        if (keywords.has(word)) {
          return (
            <span key={`keyword-${wordKey}`} className="text-indigo-400 font-semibold font-mono text-[13px]">
              {word}
            </span>
          );
        }
        if (/^[A-Z][a-zA-Z0-9_$]*$/.test(word)) {
          return (
            <span key={`type-${wordKey}`} className="text-teal-400 font-mono text-[13px]">
              {word}
            </span>
          );
        }
        if (/^\d+$/.test(word)) {
          return (
            <span key={`num-${wordKey}`} className="text-amber-400 font-mono text-[13px]">
              {word}
            </span>
          );
        }
        return <span key={`word-${wordKey}`} className="font-mono text-zinc-300 text-[13px]">{word}</span>;
      }

      return (
        <div key={lineIdx} className="min-h-[1.25rem] font-mono text-[13px]">
          {tokens}
        </div>
      );
    });
  };

  return (
    <div className="my-4 rounded-xl overflow-hidden border border-white/[0.08] bg-[#161a22] font-mono select-text text-[13px] w-full max-w-full shadow-lg">
      {/* Premium Container Header with large copy buttons */}
      <div className="flex items-center justify-between px-4 py-2 bg-[#101216] border-b border-white/[0.08] select-none h-11">
        <div className="flex items-center gap-2">
          <Terminal className="w-4 h-4 text-indigo-400" />
          <span className="text-[11px] text-zinc-400 font-semibold tracking-wider font-mono uppercase">
            {language || 'code'}
          </span>
        </div>
        
        <button
          onClick={handleCopy}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-sans transition-all cursor-pointer select-none active:scale-95 ${
            copied
              ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400 font-medium animate-fadeIn'
              : 'bg-white/[0.03] border-white/[0.08] text-zinc-300 hover:bg-white/[0.08] hover:text-white'
          }`}
          style={{ minHeight: '34px' }}
        >
          {copied ? (
            <>
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
              <span>Copied!</span>
            </>
          ) : (
            <>
              <svg xmlns="http://www.w3.org/2000/svg" className="w-3.5 h-3.5 opacity-70" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3" />
              </svg>
              <span>Copy Code</span>
            </>
          )}
        </button>
      </div>

      <div className="p-4 overflow-x-auto text-zinc-300 antialiased whitespace-pre font-mono text-[13px] leading-relaxed bg-[#111215]">
        {renderHighlighted()}
      </div>
    </div>
  );
}

function renderInlineFormatting(text: string) {
  const inlineCodeRegex = /(`[^`\n]+`)/g;
  const parts = text.split(inlineCodeRegex);

  return parts.map((part, pIdx) => {
    if (part.startsWith('`') && part.endsWith('`')) {
      return (
        <code key={pIdx} className="px-1.5 py-0.5 rounded bg-aet-field border border-white/5 font-mono text-[11px] text-indigo-400 font-semibold mx-0.5">
          {part.slice(1, -1)}
        </code>
      );
    }

    const boldRegex = /(\*\*[^*]+\*\*)/g;
    const subParts = part.split(boldRegex);

    return subParts.map((subPart, sIdx) => {
      if (subPart.startsWith('**') && subPart.endsWith('**')) {
        return (
          <strong key={sIdx} className="font-bold text-zinc-100">
            {subPart.slice(2, -2)}
          </strong>
        );
      }
      return <React.Fragment key={sIdx}>{subPart}</React.Fragment>;
    });
  });
}

function renderMessagePayload(content: string) {
  if (!content) return null;

  const regex = /(```[\s\S]*?```)/g;
  const blocks = content.split(regex);

  return blocks.map((block, idx) => {
    if (block.startsWith('```')) {
      const match = block.match(/```(\w*)\n?([\s\S]*?)```/);
      if (match) {
        const language = match[1] || 'code';
        const code = match[2];
        return <CodeHighlighter key={idx} code={code} language={language} />;
      }
    }

    return (
      <div key={idx} className="whitespace-pre-wrap leading-relaxed inline-text-container block py-0.5">
        {renderInlineFormatting(block)}
      </div>
    );
  });
}

interface ChatConsoleProps {
  messages: Message[];
  selectedModel: ModelOption;
  temperature: number;
  stream: boolean;
  systemPrompt: string;
  onSendMessage: (txt: string, files?: UploadedFile[]) => Promise<void>;
  isGenerating: boolean;
  onClearChat: () => void;
  user?: any;
}

const CONVERSATION_SUGGESTIONS = [
  "Formulate a Customer Experience RAG Agent workflow",
  "Design a multi-tiered Marketing AI campaign router",
  "Build a Tailor-made Business workflow state chart",
  "State standard streaming async iterator bounds in loop systems"
];

export default function ChatConsole({
  messages,
  selectedModel,
  temperature,
  stream,
  systemPrompt,
  onSendMessage,
  isGenerating,
  onClearChat,
  user,
}: ChatConsoleProps) {
  const [inputVal, setInputVal] = useState('');
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([]);
  const [sdkStatus, setSdkStatus] = useState<'checking' | 'ready' | 'missing'>('checking');
  const scrollRef = useRef<HTMLDivElement>(null);

  // Check if Puter SDK got injected into global window
  useEffect(() => {
    const checkPuter = () => {
      const win = window as any;
      if (win.puter) {
        setSdkStatus('ready');
      } else {
        setSdkStatus('missing');
      }
    };
    
    // Tiny delay to ensure iframe injected scripts load
    const timeout = setTimeout(checkPuter, 800);
    return () => clearTimeout(timeout);
  }, []);

  // Smooth scroll message container
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTo({
        top: scrollRef.current.scrollHeight,
        behavior: 'smooth',
      });
    }
  }, [messages, isGenerating]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files) return;
    const filesArray = Array.from(e.target.files);
    
    filesArray.forEach((file: any) => {
      let type: 'image' | 'video' | 'audio' | 'document' = 'document';
      if (file.type.startsWith('image/')) type = 'image';
      else if (file.type.startsWith('video/')) type = 'video';
      else if (file.type.startsWith('audio/')) type = 'audio';
      
      const newFile: UploadedFile = {
        id: `file_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
        name: file.name,
        type: type,
        size: (file.size / 1024) >= 1024 
          ? `${(file.size / (1024 * 1024)).toFixed(1)} MB`
          : `${(file.size / 1024).toFixed(1)} KB`,
      };

      if (type === 'image') {
        const reader = new FileReader();
        reader.onload = () => {
          newFile.url = reader.result as string;
          setUploadedFiles(prev => [...prev, newFile]);
        };
        reader.readAsDataURL(file);
      } else if (file.name.endsWith('.txt') || file.name.endsWith('.json') || file.name.endsWith('.md')) {
        const reader = new FileReader();
        reader.onload = () => {
          newFile.extractedText = reader.result as string;
          setUploadedFiles(prev => [...prev, newFile]);
        };
        reader.readAsText(file);
      } else {
        newFile.extractedText = `[AET Secure File Extractor Content for ${file.name}]`;
        setUploadedFiles(prev => [...prev, newFile]);
      }
    });

    e.target.value = '';
  };

  const handleRemoveFile = (id: string) => {
    setUploadedFiles(prev => prev.filter(f => f.id !== id));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if ((!inputVal.trim() && uploadedFiles.length === 0) || isGenerating) return;
    const txt = inputVal;
    setInputVal('');
    const filesToSend = [...uploadedFiles];
    setUploadedFiles([]);
    await onSendMessage(txt, filesToSend);
  };

  const handleSuggestionClick = (sug: string) => {
    setInputVal(sug);
  };

  return (
    <div className="flex-1 flex flex-col bg-aet-bg border border-white/5 rounded-md overflow-hidden text-zinc-300 h-full min-h-0 w-full">
      {/* Console Subheader status banner */}
      <div className="bg-aet-sidebar px-4 py-3 border-b border-white/5 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Bot className="w-4 h-4 text-indigo-400" />
          <span className="text-xs font-semibold text-zinc-200">AET Workstation Interaction Broker</span>
          <span className="text-[10px] font-mono bg-aet-field text-indigo-455 px-2 py-0.5 rounded border border-white/5 font-semibold">
            {selectedModel.name}
          </span>
        </div>

        {/* Dynamic SDK Connection badge */}
        <div className="flex items-center gap-2">
          {sdkStatus === 'checking' && (
            <div className="flex items-center gap-1.5 text-[10px] text-zinc-500 font-mono">
              <RefreshCw className="w-3 h-3 animate-spin text-indigo-505" />
              Initializing AET Core Tunnel...
            </div>
          )}
          {sdkStatus === 'ready' && (
            <div className="flex items-center gap-1.5 text-[10px] text-emerald-500 font-mono font-semibold bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-0.5 rounded animate-fadeIn">
              <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-ping"></span>
              AET Tunnel Connected
            </div>
          )}
          {sdkStatus === 'missing' && (
            <div className="flex items-center gap-1.5 text-[10px] text-zinc-400 font-mono bg-zinc-800/10 border border-white/5 px-2.5 py-0.5 rounded">
              <AlertTriangle className="w-3.5 h-3.5 text-zinc-505" />
              AET Standalone Mode
            </div>
          )}

          <button
            onClick={onClearChat}
            className="text-[10px] text-zinc-500 hover:text-red-400 font-semibold px-2 py-0.5 rounded transition-colors"
          >
            Reset Stream Buffer
          </button>
        </div>
      </div>

      {/* Messages Feed panel */}
      <div
        ref={scrollRef}
        className="flex-1 overflow-y-auto p-4 space-y-4 bg-aet-bg"
      >
        {messages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center p-8 text-center max-w-md mx-auto my-auto py-12">
            <div className="bg-indigo-600/10 border border-indigo-500/20 p-4 rounded-2xl mb-4">
              <Cpu className="w-10 h-10 text-indigo-400 animate-pulse" />
            </div>
            <h3 className="text-xl font-bold text-zinc-100 tracking-tight font-sans">
              Welcome back{user?.username ? `, ${user.username}` : ''}!
            </h3>
            <p className="text-sm text-zinc-400 mt-1.5 leading-relaxed font-sans">
              What are you working on today?
            </p>

            {/* Config metadata metrics */}
            <div className="grid grid-cols-3 gap-2 w-full mt-6 text-left">
              <div className="bg-aet-sidebar border border-white/5 p-2.5 rounded">
                <p className="text-[9px] text-[#52525B] font-bold uppercase tracking-wide font-mono">Streaming</p>
                <p className="text-xs text-indigo-400 font-mono mt-0.5">{stream ? 'ON (Iter)' : 'OFF'}</p>
              </div>
              <div className="bg-aet-sidebar border border-white/5 p-2.5 rounded">
                <p className="text-[9px] text-[#52525B] font-bold uppercase tracking-wide font-mono">Temperature</p>
                <p className="text-xs text-indigo-400 font-mono mt-0.5">{temperature}</p>
              </div>
              <div className="bg-aet-sidebar border border-white/5 p-2.5 rounded">
                <p className="text-[9px] text-[#52525B] font-bold uppercase tracking-wide font-mono font-sans">Infrastructure</p>
                <p className="text-xs text-emerald-500 font-mono mt-0.5 font-semibold">Tauri/TCP</p>
              </div>
            </div>

            {/* Static Suggestions */}
            <div className="mt-8 text-left w-full">
              <span className="text-[10px] uppercase tracking-widest text-zinc-500 font-bold block mb-2.5 font-mono">Quick Prompts</span>
              <div className="grid grid-cols-1 gap-1.5">
                {CONVERSATION_SUGGESTIONS.map((sug) => (
                  <button
                    key={sug}
                    onClick={() => handleSuggestionClick(sug)}
                    className="text-left text-[11px] text-zinc-400 hover:text-white px-3 py-1.5 rounded bg-aet-field border border-white/5 hover:bg-zinc-800/30 transition-all cursor-pointer truncate font-sans"
                  >
                    ➜ {sug}
                  </button>
                ))}
              </div>
            </div>
          </div>
        ) : (
          messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex gap-3 max-w-[85%] ${msg.role === 'user' ? 'ml-auto flex-row-reverse' : 'mr-auto'}`}
            >
              <div
                className={`w-6 h-6 rounded text-[10px] flex items-center justify-center font-bold shrink-0 ${
                  msg.role === 'user' ? 'bg-indigo-600 text-white' : 'bg-aet-field border border-white/5'
                }`}
              >
                {msg.role === 'user' ? 'U' : 'AI'}
              </div>

              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-semibold text-zinc-500 uppercase tracking-wide">
                    {msg.role === 'user' ? 'You' : `${selectedModel.name}`}
                  </span>
                  <span className="text-[9px] text-[#52525B] font-mono">
                    {msg.timestamp}
                  </span>
                </div>
                <div
                  className={`p-3 rounded-[8px] text-[14px] leading-relaxed font-sans ${
                    msg.role === 'user'
                      ? 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20'
                      : 'bg-aet-msg text-zinc-300 border border-white/5'
                  }`}
                >
                  {msg.files && msg.files.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mb-2.5">
                      {msg.files.map(file => (
                        <div key={file.id} className="flex items-center gap-2 bg-[#12151a]/80 border border-white/5 rounded px-2 py-1 max-w-[200px] text-zinc-300">
                          {file.type === 'image' ? (
                            <img src={file.url || "https://picsum.photos/seed/img/100/100"} alt={file.name} className="w-6 h-6 object-cover rounded" referrerPolicy="no-referrer" />
                          ) : file.type === 'video' ? (
                            <Film className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                          ) : file.type === 'audio' ? (
                            <Music className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                          ) : (
                            <FileText className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                          )}
                          <div className="overflow-hidden text-[9px] leading-tight">
                            <p className="font-semibold text-zinc-200 truncate w-24 mb-0">{file.name}</p>
                            <p className="text-[#71717a] font-mono mb-0 uppercase">{file.size} - {file.type}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                  {renderMessagePayload(msg.content)}
                  
                  {/* Background Model Coalition Logs */}
                  {msg.coalitionLogs && msg.coalitionLogs.length > 0 && (
                    <div className="mt-2.5 p-2 bg-[#12151a]/60 border border-white/5 rounded font-mono text-[10px] text-zinc-400 space-y-1">
                      <div className="font-semibold text-zinc-300 flex items-center gap-1">
                        <SlidersHorizontal className="w-3.5 h-3.5 text-indigo-400" />
                        COALITION BACKGROUND ORCHESTRATION:
                      </div>
                      {msg.coalitionLogs.map((log, index) => (
                        <div key={index} className="flex items-center gap-1.5 pl-1.5 border-l border-indigo-500/20">
                          <span className="text-emerald-500 font-bold">✓</span>
                          <span>{log}</span>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Media creation visual layout */}
                  {msg.mediaLayout && (
                    <div className="mt-3 p-4 bg-[#161a22] border border-white/5 rounded-lg text-zinc-300">
                      <div className="flex items-center justify-between border-b border-white/5 pb-2 mb-3">
                        <div className="flex items-center gap-1.5">
                          <Sparkles className="w-4 h-4 text-amber-500" />
                          <span className="text-xs font-bold tracking-widest font-mono text-zinc-200">AET MEDIA CREATION PIPELINE</span>
                        </div>
                        <span className="text-[9px] font-mono bg-amber-500/10 border border-amber-500/20 text-amber-400 px-2 py-0.5 rounded uppercase font-bold animate-pulse">
                          {msg.mediaLayout.status}
                        </span>
                      </div>
                      
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-2 mb-3 font-mono text-[9px] text-[#71717a]">
                        <div>
                          <span className="font-bold uppercase block text-[8px]">Model Router</span>
                          <span className="text-zinc-400 truncate block">{msg.mediaLayout.model}</span>
                        </div>
                        <div>
                          <span className="font-bold uppercase block text-[8px]">Resolution</span>
                          <span className="text-zinc-450 block">{msg.mediaLayout.params?.resolution || '1024x1024 px'}</span>
                        </div>
                        <div>
                          <span className="font-bold uppercase block text-[8px]">Guidance Scale</span>
                          <span className="text-zinc-400 block">{msg.mediaLayout.params?.guidanceScale || '7.5'}</span>
                        </div>
                        <div>
                          <span className="font-bold uppercase block text-[8px]">Steps</span>
                          <span className="text-zinc-400 block">{msg.mediaLayout.params?.steps || '30'}</span>
                        </div>
                      </div>
                      
                      <div className="text-[11px] text-zinc-400 italic mb-2.5 font-sans">
                        Prompt: &ldquo;{msg.mediaLayout.prompt}&rdquo;
                      </div>
                      
                      <div className="relative rounded bg-[#12151a] border border-white/5 overflow-hidden group min-h-[140px] flex items-center justify-center">
                        {msg.mediaLayout.status === 'generating' ? (
                          <div className="text-center p-6 space-y-2">
                            <Loader2 className="w-5 h-5 animate-spin text-amber-500 mx-auto" />
                            <p className="text-[10px] text-zinc-500 font-mono">Compiling frame layout variables...</p>
                          </div>
                        ) : (
                          <img
                            src={msg.mediaLayout.src || `https://picsum.photos/seed/${encodeURIComponent(msg.mediaLayout.prompt)}/800/450`}
                            alt={msg.mediaLayout.prompt}
                            className="w-full h-auto max-h-[300px] object-cover rounded-sm my-0 transition-transform duration-500 group-hover:scale-[1.02]"
                            referrerPolicy="no-referrer"
                          />
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))
        )}

        {/* Loading/Generation placeholder */}
        {isGenerating && (
          <div className="flex gap-3 max-w-[85%] mr-auto">
            <div className="w-6 h-6 rounded bg-aet-field border border-white/5 text-[10px] flex items-center justify-center font-bold font-mono text-indigo-400 shrink-0">
              <Zap className="w-3.5 h-3.5 animate-bounce" />
            </div>
            <div className="space-y-1">
              <span className="text-[10px] font-semibold text-zinc-500">
                {selectedModel.name} is streaming...
              </span>
              <div className="p-3 bg-aet-msg border border-white/5 rounded-[8px] max-w-sm flex items-center gap-2">
                <span className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></span>
                <span className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></span>
                <span className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Input container box */}
      <div className="p-3.5 bg-aet-sidebar border-t border-white/5 pb-5">
        <form onSubmit={handleSubmit} className="relative flex flex-col bg-[#161a22] border border-white/[0.08] rounded-[24px] focus-within:border-indigo-500/50 transition-all p-3 pl-4 pr-3 shadow-inner">
          
          {/* File Badges Area inside the single clean box, above typing prompt */}
          {uploadedFiles.length > 0 && (
            <div className="flex flex-wrap gap-1.5 pb-2 mb-2 border-b border-white/5 bg-[#12151a]/30 rounded-t">
              {uploadedFiles.map(file => (
                <div key={file.id} className="flex items-center gap-1.5 bg-indigo-500/10 border border-indigo-500/20 px-2.5 py-1 rounded-[6px] text-[10px] font-mono text-indigo-400 select-none">
                  {file.type === 'image' ? (
                    <span className="w-1.25 h-1.25 bg-indigo-400 rounded-full"></span>
                  ) : (
                    <span className="w-1.25 h-1.25 bg-zinc-400 rounded-full"></span>
                  )}
                  <span className="truncate max-w-[125px] font-semibold">{file.name}</span>
                  <span className="text-[8px] text-zinc-500 uppercase">({file.size})</span>
                  <button
                    type="button"
                    onClick={() => handleRemoveFile(file.id)}
                    className="text-zinc-500 hover:text-red-400 font-bold ml-1 text-xs"
                    title="Remove File"
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* Prompt typing line */}
          <div className="flex items-center w-full gap-2 pl-1">
            {/* Subtle unstyled paperclip icon that triggers file uploads */}
            <label className="p-2 cursor-pointer text-zinc-400 hover:text-indigo-400 hover:bg-white/[0.05] rounded-full transition-all shrink-0 flex items-center justify-center font-sans" title="Attach file or media asset">
              <Paperclip className="w-4 h-4" />
              <input
                type="file"
                className="hidden"
                onChange={handleFileChange}
                multiple
                accept="image/*,audio/*,video/*,.pdf,.doc,.docx,.txt"
              />
            </label>

            <input
              type="text"
              value={inputVal}
              onChange={(e) => setInputVal(e.target.value)}
              placeholder="What do you want to build today?"
              className="flex-1 bg-transparent border-none text-sm text-zinc-150 placeholder-zinc-500 focus:outline-none focus:ring-0 outline-none p-1.5 font-sans"
              id="chat-textarea-input"
            />
            
            <button
              type="submit"
              disabled={(!inputVal.trim() && uploadedFiles.length === 0) || isGenerating}
              className={`p-2.5 rounded-full text-white font-semibold transition-all flex items-center justify-center shrink-0 cursor-pointer active:scale-95 ${
                (!inputVal.trim() && uploadedFiles.length === 0) || isGenerating
                  ? 'bg-[#12151a] text-zinc-650 cursor-not-allowed border border-white/5'
                  : 'bg-indigo-600 hover:bg-indigo-505 active:bg-indigo-700 shadow-lg'
              }`}
              id="btn-chat-send"
              style={{ width: '38px', height: '38px' }}
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </div>
        </form>
        <div className="mt-2 flex justify-between px-2">
          <span className="text-[10px] text-zinc-500">
            Secure stream encrypted over AET Link.
          </span>
          <span className="text-[10px] text-zinc-500 font-mono">
            {stream ? 'Async Tokens Active' : 'Sequential Segment'}
          </span>
        </div>
      </div>
    </div>
  );
}
