import { Terminal, ShieldCheck, Cpu, Code2, AlertCircle } from 'lucide-react';

export default function ApiReference() {
  return (
    <div className="bg-[#0A0A0B] border border-[#27272A] rounded-md overflow-hidden p-6 text-zinc-350 space-y-6">
      <div className="flex items-center gap-3 border-b border-[#27272A] pb-4 animate-fadeIn">
        <div className="bg-indigo-600/10 p-2 rounded text-indigo-400">
          <Terminal className="w-5 h-5" />
        </div>
        <div>
          <h2 className="text-sm font-semibold tracking-wide text-zinc-200">Puter.js V2 Serverless API Guide</h2>
          <p className="text-[11px] text-zinc-500 font-sans">Learn how to call state-of-the-art Anthropic models with zero backend setups.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Call methods */}
        <div className="space-y-3">
          <div className="flex items-center gap-2 text-xs font-semibold text-zinc-200">
            <Code2 className="w-4 h-4 text-indigo-455" />
            Standard Text Generation
          </div>
          <p className="text-[11px] text-zinc-400 leading-normal">
            To query any Anthropic Claude model listed in the registry, call <code className="font-mono bg-[#1C1C1F] text-indigo-400 px-1 py-0.5 rounded border border-[#27272A]">puter.ai.chat()</code>.
            Authentication is completely keyless and runs instantly in the client browser.
          </p>
          <pre className="font-mono text-[10px] bg-[#050505] p-3 rounded text-indigo-300 overflow-x-auto leading-relaxed border border-[#27272A]">
{`const answer = await puter.ai.chat(
    "Name three flagship features of Claude 4.8", 
    {
        model: "claude-opus-4.8",
        temperature: 0.7,
        system_prompt: "Write in modern concise prose."
    }
);
console.log(answer);`}
          </pre>
        </div>

        {/* Streaming iterator */}
        <div className="space-y-3">
          <div className="flex items-center gap-2 text-xs font-semibold text-zinc-200">
            <Cpu className="w-4 h-4 text-indigo-455" />
            Live Asynchronous Streaming
          </div>
          <p className="text-[11px] text-zinc-400 leading-normal">
            For low-latency interactions, leverage the asynchronous generator. By passing <code className="font-mono bg-[#1C1C1F] text-indigo-400 px-1 py-0.5 rounded border border-[#27272A]">stream: true</code>, we get an async iterable.
          </p>
          <pre className="font-mono text-[10px] bg-[#050505] p-3 rounded text-indigo-300 overflow-x-auto leading-relaxed border border-[#27272A]">
{`const responseStream = await puter.ai.chat(
    "Write a serverless guide for newbies.", 
    {
        model: "claude-sonnet-4.6",
        stream: true
    }
);

for await (const part of responseStream) {
    if (part.text) {
        process.stdout.write(part.text);
    }
}`}
          </pre>
        </div>
      </div>

      {/* Security notice */}
      <div className="bg-[#121214] p-4 border border-[#27272A] rounded flex items-start gap-3">
        <ShieldCheck className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <h4 className="text-xs font-medium text-zinc-200">Why are API Keys or Credentials not required?</h4>
          <p className="text-[11px] text-zinc-450 leading-relaxed">
            Puter.js acts as a secure cloud client proxy built directly for web browsers. Using secure user-pays token pools or browser storage signatures, applications can write zero-backend logic to call Claude, translate texts, generate layouts, store keys, and launch hosting setups natively.
          </p>
        </div>
      </div>

      {/* Models Reference Alert */}
      <div className="bg-[#121214] p-4 border border-[#27272A] rounded flex items-start gap-3">
        <AlertCircle className="w-5 h-5 text-indigo-455 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <h4 className="text-xs font-medium text-zinc-200">Claude V2 SDK Registry Highlights</h4>
          <div className="text-[11px] text-zinc-450 space-y-1.5 leading-relaxed">
            <p>Our simulator supports all officially registered Claude API identities of Puter:</p>
            <ul className="list-disc pl-4 space-y-1 font-mono text-[10px] text-indigo-400">
              <li>&quot;claude-opus-4.8&quot; / &quot;claude-opus-4.8-fast&quot;</li>
              <li>&quot;claude-opus-4.7&quot; / &quot;claude-opus-4.7-fast&quot;</li>
              <li>&quot;claude-sonnet-4.6&quot; / &quot;claude-sonnet-4.5&quot;</li>
              <li>&quot;claude-haiku-4.5&quot;</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
