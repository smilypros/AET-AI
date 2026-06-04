import { useState, useEffect } from 'react';
import { Play, RotateCcw, Copy, Check, Terminal, FileCode, MonitorPlay, Sparkles } from 'lucide-react';
import { CodeTemplate } from '../types';
import { CLAUDE_TEMPLATES } from '../data';

interface InteractiveRunnerProps {
  selectedModelId: string;
  temperature: number;
  stream: boolean;
  systemPrompt: string;
  lastUserMessage: string;
}

export default function InteractiveRunner({
  selectedModelId,
  temperature,
  stream,
  systemPrompt,
  lastUserMessage,
}: InteractiveRunnerProps) {
  const [selectedTemplateIndex, setSelectedTemplateIndex] = useState(0);
  const [code, setCode] = useState('');
  const [consoleLogs, setConsoleLogs] = useState<{ type: 'log' | 'info' | 'error' | 'print'; text: string }[]>([]);
  const [isCopied, setIsCopied] = useState(false);
  const [isRunning, setIsRunning] = useState(false);
  const [renderedUI, setRenderedUI] = useState<string | null>(null);

  const currentTemplate = CLAUDE_TEMPLATES[selectedTemplateIndex];

  // Regnerate code whenever selections change
  useEffect(() => {
    const promptValue = lastUserMessage || "Write an elegant riddle about serverless computing, followed by its response.";
    setCode(currentTemplate.code(selectedModelId, promptValue, stream, temperature, systemPrompt));
  }, [selectedTemplateIndex, selectedModelId, temperature, stream, systemPrompt, lastUserMessage]);

  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  const addLog = (type: 'log' | 'info' | 'error' | 'print', text: string) => {
    setConsoleLogs((prev) => [...prev, { type, text }]);
  };

  const handleRunCode = async () => {
    if (isRunning) return;
    setIsRunning(true);
    setConsoleLogs([]);
    setRenderedUI(null);
    addLog('info', 'Initializing AET Client Streaming Tunnel Wrapper...');

    // Check if Puter SDK is loaded in the global window
    const win = window as any;
    if (!win.puter) {
      addLog('error', 'Error: AET Secure Core Link (window.puter) was not found in the global workstation frame wrapper.');
      setIsRunning(false);
      return;
    }

    addLog('info', `Targeting model engine registry: ${selectedModelId}`);

    // Create a local console and puter override for the executed sandbox
    const localLogs: string[] = [];
    const localConsole = {
      log: (...args: any[]) => {
        const text = args.map(a => typeof a === 'object' ? JSON.stringify(a) : String(a)).join(' ');
        localLogs.push(text);
        addLog('log', text);
      },
      error: (...args: any[]) => {
        const text = args.map(a => typeof a === 'object' ? JSON.stringify(a) : String(a)).join(' ');
        addLog('error', text);
      },
      info: (...args: any[]) => {
        const text = args.map(a => typeof a === 'object' ? JSON.stringify(a) : String(a)).join(' ');
        addLog('info', text);
      }
    };

    // Override or mock puter.print for output simulation
    const originalPrint = win.puter.print;
    const originalPuter = win.puter;

    // Create a simulated puter proxy to track print output.
    const customPuter = {
      ...originalPuter,
      print: (htmlText: string) => {
        addLog('print', 'AET Visualizer print block triggered with generated content!');
        setRenderedUI(htmlText);
        if (originalPrint) {
          try {
            originalPrint(htmlText);
          } catch(e) {}
        }
      },
      ai: {
        ...originalPuter.ai,
        chat: async (promptText: string, options: any) => {
          addLog('info', `Instantiating AET endpoint tunnel stream with parameters...`);
          try {
            const resp = await originalPuter.ai.chat(promptText, options);
            return resp;
          } catch (err: any) {
            addLog('error', `AET Tunnel Link Error: ${err.message || err}`);
            throw err;
          }
        }
      }
    };

    try {
      // Extract JS code inside the <script> tags for dynamic execution.
      // We look for everything below the </style> or inside the script block
      const scriptRegex = /<script>([\s\S]*?)<\/script>/i;
      const match = code.match(scriptRegex);
      
      let executableJs = '';
      if (match && match[1]) {
        executableJs = match[1];
      } else {
        executableJs = code; // execute verbatim if no tag match
      }

      // We wrap the script logic in an async environment and expose local handles
      // Make button event handlers find local elements by mocking document.getElementById
      const mockDocument = {
        getElementById: (id: string) => {
          return {
            addEventListener: (event: string, callback: () => void) => {
              addLog('info', `Attached '${event}' listener to element with ID: '${id}'`);
              // Auto-trigger immediately for demonstration purposes!
              if (event === 'click') {
                setTimeout(() => {
                  addLog('info', `Automated Click Triggered on ID: '${id}'`);
                  // Call the callback safely
                  try {
                    callback();
                  } catch (e: any) {
                    addLog('error', `Execution Error in listener: ${e.message}`);
                  }
                }, 100);
              }
            },
            set innerText(text: string) {
              addLog('log', `[${id}]: ${text}`);
            },
            get innerText() {
              return '';
            },
            style: {
              set display(val: string) {
                addLog('info', `[${id}] style.display set to: '${val}'`);
              }
            }
          };
        }
      };

      // Create function runner
      const runSandbox = new Function(
        'console', 
        'puter', 
        'document', 
        `return (async () => {
          try {
            ${executableJs}
          } catch (err) {
            console.error(err);
          }
        })();`
      );

      await runSandbox(localConsole, customPuter, mockDocument);

    } catch (err: any) {
      addLog('error', `Compilation Error: ${err.message || err}`);
    } finally {
      setIsRunning(false);
    }
  };

  const resetTemplate = () => {
    const promptValue = lastUserMessage || "Formulate a Customer Experience RAG Agent workflow";
    setCode(currentTemplate.code(selectedModelId, promptValue, stream, temperature, systemPrompt));
    setConsoleLogs([]);
    setRenderedUI(null);
    addLog('info', 'AET code boilerplate restored to default parameters.');
  };

  return (
    <div className="flex flex-col lg:flex-row gap-6 h-[calc(105vh-350px)] min-h-[500px] text-zinc-100 p-1">
      {/* Code Editor and Template Switcher */}
      <div className="flex-1 flex flex-col bg-aet-bg border border-white/5 rounded-md overflow-hidden min-h-[380px]">
        {/* Panel Header */}
        <div className="bg-aet-sidebar px-4 py-3 border-b border-white/5 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <FileCode className="w-4 h-4 text-indigo-400" />
            <span className="text-xs font-semibold tracking-wide text-zinc-200">AET Production Code Boilerplate</span>
          </div>
          <div className="flex gap-2">
            <button
              onClick={resetTemplate}
              className="p-1 px-2 hover:bg-zinc-805 text-zinc-400 hover:text-white rounded text-[10px] font-mono flex items-center gap-1 transition-all cursor-pointer"
              title="Reset Boilerplate"
            >
              <RotateCcw className="w-3 h-3" />
              Reset
            </button>
            <button
              onClick={handleCopy}
              className="p-1 px-2 bg-aet-field hover:bg-zinc-800 text-zinc-200 rounded text-[10px] font-mono flex items-center gap-1 transition-all cursor-pointer border border-white/5"
            >
              {isCopied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3 text-indigo-400" />}
              {isCopied ? 'Copied!' : 'Copy'}
            </button>
          </div>
        </div>

        {/* Templates selector pills */}
        <div className="bg-aet-sidebar p-2 border-b border-white/5 flex flex-wrap gap-1.5">
          {CLAUDE_TEMPLATES.map((tmpl, idx) => (
            <button
              key={tmpl.name}
              onClick={() => setSelectedTemplateIndex(idx)}
              className={`px-3 py-1 rounded text-[10px] font-semibold tracking-wide transition-all cursor-pointer ${
                selectedTemplateIndex === idx
                  ? 'bg-indigo-550/15 text-indigo-400 border border-indigo-500/35 font-bold'
                  : 'bg-aet-field text-zinc-400 border border-white/5 hover:bg-zinc-800 hover:text-zinc-200'
              }`}
            >
              {tmpl.name}
            </button>
          ))}
        </div>

        {/* Code representation area */}
        <div className="flex-1 relative font-mono text-xs leading-5">
          <textarea
            value={code}
            onChange={(e) => setCode(e.target.value)}
            className="w-full h-full bg-aet-bg p-4 font-mono text-[11px] text-zinc-300 outline-none resize-none overflow-y-auto block leading-relaxed"
            style={{ tabSize: 4 }}
          />
        </div>

        {/* Running controllers */}
        <div className="p-3 bg-aet-sidebar border-t border-white/5 flex justify-between items-center">
          <p className="text-[10px] text-zinc-500 max-w-[60%] font-sans">
            Refine the directive parameters at left, or write custom orchestration logic above. Run compiles immediately into the live AET viewer frame.
          </p>
          <button
            onClick={handleRunCode}
            disabled={isRunning}
            className={`flex items-center gap-1.5 px-4 py-1.5 rounded text-xs font-bold tracking-wide transition-all shadow-sm cursor-pointer ${
              isRunning
                ? 'bg-indigo-600/30 text-indigo-300 cursor-not-allowed border border-white/5'
                : 'bg-indigo-600 hover:bg-indigo-500 text-white'
            }`}
          >
            <Play className={`w-3.5 h-3.5 ${isRunning ? 'animate-pulse' : ''}`} />
            {isRunning ? 'Running Session Simulation...' : 'Compile Simulation'}
          </button>
        </div>
      </div>

      {/* Console and Simulation Output */}
      <div className="w-full lg:w-96 flex flex-col bg-aet-bg border border-white/5 rounded-md overflow-hidden shrink-0">
        <div className="bg-aet-sidebar px-4 py-3 border-b border-white/5 flex items-center justify-between">
          <div className="flex items-center gap-1.5 text-zinc-200">
            <Terminal className="w-4 h-4 text-emerald-500" />
            <span className="text-xs font-semibold tracking-wide">Live AET Tunnel Sandbox Output</span>
          </div>
          <button
            onClick={() => {
              setConsoleLogs([]);
              setRenderedUI(null);
            }}
            className="text-[10px] text-zinc-500 hover:text-indigo-400 font-mono transition-colors"
          >
            Clear Output
          </button>
        </div>

        <div className="flex-1 flex flex-col bg-aet-bg">
          {/* Output window panel */}
          <div className="flex-1 p-3 font-mono text-[11px] overflow-y-auto space-y-2 bg-aet-bg border-b border-white/5 min-h-[160px] max-h-[300px]">
            {consoleLogs.length === 0 ? (
              <div className="text-zinc-650 flex flex-col items-center justify-center h-full py-8 text-center bg-aet-bg font-sans">
                <MonitorPlay className="w-10 h-10 text-zinc-700 mb-2 font-sans" />
                <p>No AET stream events captured yet.</p>
                <p className="text-[10px] mt-1 text-zinc-500">Press &quot;Compile Simulation&quot; to test network orchestration.</p>
              </div>
            ) : (
              consoleLogs.map((log, index) => (
                <div
                  key={index}
                  className={`p-1.5 rounded leading-normal border ${
                    log.type === 'error'
                      ? 'text-red-400 bg-red-950/20 border-red-900/30 font-mono'
                      : log.type === 'info'
                      ? 'text-indigo-450 bg-indigo-950/10 border-white/5 font-mono'
                      : log.type === 'print'
                      ? 'text-emerald-400 bg-aet-sidebar border-emerald-900/20 font-mono'
                      : 'text-zinc-300 bg-aet-sidebar border-white/5 font-mono'
                  }`}
                >
                  <span className="text-[9px] font-bold opacity-60 mr-1.5 uppercase font-sans tracking-wide">
                    {log.type === 'print' ? 'AET-Render' : log.type}:
                  </span>
                  {log.text}
                </div>
              ))
            )}
          </div>

          {/* Visual Canvas frame container */}
          <div className="h-64 bg-aet-bg p-3 flex flex-col">
            <div className="flex items-center gap-1.5 text-[10px] text-zinc-500 font-bold tracking-wider mb-2 select-none uppercase font-mono">
              <Sparkles className="w-3 h-3 text-indigo-400 animate-pulse" />
              Dynamic UI Print Area
            </div>
            <div className="flex-1 bg-aet-bg border border-white/5 rounded overflow-hidden relative">
              {renderedUI ? (
                <iframe
                  title="Dynamic Sandbox Output"
                  srcDoc={`
                    <html>
                      <head>
                        <style>
                          body { font-family: ui-sans-serif, system-ui, sans-serif; background: #0b0d10; color: #E4E4E7; padding: 12px; margin: 0; font-size: 13px; line-height: 1.5; }
                        </style>
                      </head>
                      <body>
                        ${renderedUI}
                      </body>
                    </html>
                  `}
                  className="w-full h-full border-none opacity-90"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center text-zinc-600 text-center text-[11px] p-4 bg-aet-bg font-sans">
                  <div className="w-2 h-2 rounded-full bg-indigo-500 mb-2 animate-ping"></div>
                  Applet UI or printed web components appear here line-by-line upon compilation.
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
