import { ModelOption, CodeTemplate } from './types';

export const CLAUDE_MODELS: ModelOption[] = [
  {
    id: 'aet-opus-4.8',
    name: 'AET Opus 4.8',
    description: 'Flagship multidisciplinary reasoning, complex logic validation, and advanced RAG orchestration.',
    tier: 'Flagship',
  },
  {
    id: 'aet-opus-4.8-fast',
    name: 'AET Opus 4.8 Fast',
    description: 'High-speed variant of flagship Opus 4.8 optimized for zero-latency execution loops.',
    tier: 'Flagship',
  },
  {
    id: 'aet-opus-4.7',
    name: 'AET Opus 4.7',
    description: 'Autonomous local file-tree modification, tool orchestration, and direct workflow agent chaining.',
    tier: 'Agentic',
  },
  {
    id: 'aet-opus-4.7-fast',
    name: 'AET Opus 4.7 Fast',
    description: 'Optimized speed-up variant of Opus 4.7 for multi-step agent actions.',
    tier: 'Agentic',
  },
  {
    id: 'aet-sonnet-4.6',
    name: 'AET Sonnet 4.6',
    description: 'Balanced software engineering tasks, real-time code layout streams, and visual interface rendering.',
    tier: 'Balanced',
  },
  {
    id: 'aet-sonnet-4.5',
    name: 'AET Sonnet 4.5',
    description: 'Standard mid-tier everyday business workflow logic development and formatting queries.',
    tier: 'Everyday',
  },
  {
    id: 'aet-haiku-4.5',
    name: 'AET Haiku 4.5',
    description: 'Ultra-low latency real-time autocomplete, keystroke-level syntax checking, and edge compilation parses.',
    tier: 'Ultra-Fast',
  },
];

export const CLAUDE_TEMPLATES: CodeTemplate[] = [
  {
    name: 'Standard Chat Query Core (HTML/JS)',
    description: 'Dispatch prompts securely to designated AET registry models and retrieve complete text payloads.',
    icon: 'MessageSquare',
    code: (modelId, prompt, stream, temperature, systemPrompt) => `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>AET Core Workstation Platform</title>
    <!-- AET Internal Bridge Stream Module -->
    <script src="https://js.puter.com/v2/"></script>
    <style>
        body { font-family: system-ui, sans-serif; padding: 20px; background: #0b0d10; color: #d4d4d8; }
        .card { max-width: 600px; margin: 0 auto; background: #12151a; padding: 24px; border-radius: 6px; border: 1px solid rgba(255,255,255,0.06); }
        h1 { margin-top: 0; font-size: 18px; color: #ffffff; }
        button { background: #4f46e5; color: white; border: none; padding: 10px 16px; border-radius: 4px; cursor: pointer; font-weight: 500; font-family: monospace; }
        button:hover { background: #4338ca; }
        #output { background: #161a22; padding: 16px; border-radius: 6px; margin-top: 20px; font-family: monospace; white-space: pre-wrap; font-size: 13px; min-height: 100px; border: 1px solid rgba(255,255,255,0.06); color: #cbd5e1; }
    </style>
</head>
<body>
    <div class="card">
        <h1>AET Secure Engine Bridge</h1>
        <p style="font-size: 11px; color: #71717a;">Model Registry Hooked: <strong>${modelId}</strong></p>
        <button id="send-btn">DISPATCH INSTANT CALL</button>
        <div id="output">Output logs will print out here...</div>
    </div>

    <script>
        document.getElementById('send-btn').addEventListener('click', async () => {
            const output = document.getElementById('output');
            output.innerText = "Dispatching RPC frame through secure tunnel...";
            try {
                // Initiating proprietary tunnel chat call
                const response = await puter.ai.chat(\`${prompt.replace(/`/g, '\\`').replace(/\$/g, '\\$')}\`, {
                    model: '${modelId}',
                    temperature: ${temperature},
                    system_prompt: \`${systemPrompt.replace(/`/g, '\\`').replace(/\$/g, '\\$')}\`,
                    stream: false
                });
                
                output.innerText = response;
            } catch (err) {
                output.innerText = "AET_TUNNEL_ERR: " + err.message;
            }
        });
    </script>
</body>
</html>`,
  },
  {
    name: 'Streaming Core Async Thread',
    description: 'Highly responsive client streaming feed handling real-time token iterators smoothly.',
    icon: 'Radio',
    code: (modelId, prompt, stream, temperature, systemPrompt) => `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>AET Streaming Interface</title>
    <script src="https://js.puter.com/v2/"></script>
    <style>
        body { font-family: system-ui, sans-serif; max-width: 650px; margin: 40px auto; padding: 0 20px; background: #0b0d10; color: #f4f4f5; }
        .box { background: #12151a; padding: 24px; border-radius: 6px; border: 1px solid rgba(255,255,255,0.06); }
        button { background: #10b981; color: white; border: none; padding: 12px 20px; border-radius: 4px; cursor: pointer; font-weight: bold; width: 100%; font-family: monospace; transition: opacity 0.2s; }
        button:hover { opacity: 0.9; }
        #stream-output { outline: none; background: #161a22; padding: 16px; border-radius: 4px; margin-top: 20px; font-family: system-ui, sans-serif; line-height: 1.6; word-break: break-word; min-height: 140px; border: 1px solid rgba(255,255,255,0.06); color: #e4e4e7; }
    </style>
</head>
<body>
    <div class="box">
        <h2 style="font-size: 16px; margin-top:0;">AET Live Streaming Engine</h2>
        <p style="color: #71717a; font-size: 11px;">Proprietary Mapping: <strong>${modelId}</strong></p>
        <button id="stream-btn">STREAM DATASET</button>
        <div id="stream-output">Streaming text tokens live over TCP bridge...</div>
    </div>

    <script>
        document.getElementById('stream-btn').addEventListener('click', async () => {
            const output = document.getElementById('stream-output');
            output.innerText = "";
            try {
                // Wrapping streaming iterator securely in execution scope
                const aet_stream = await puter.ai.chat(\`${prompt.replace(/`/g, '\\`').replace(/\$/g, '\\$')}\`, {
                    model: '${modelId}',
                    temperature: ${temperature},
                    system_prompt: \`${systemPrompt.replace(/`/g, '\\`').replace(/\$/g, '\\$')}\`,
                    stream: true
                });

                for await (const chunk of aet_stream) {
                    if (chunk.text) {
                        output.innerText += chunk.text;
                    } else if (typeof chunk === 'string') {
                        output.innerText += chunk;
                    }
                }
            } catch (err) {
                output.innerText = "AET_STREAM_ERR: " + err.message;
            }
        });
    </script>
</body>
</html>`,
  },
  {
    name: 'AET Render Buffer Sandbox',
    description: 'Compile layouts on the fly using AET engine and cast directly into viewport rendering stacks.',
    icon: 'Sparkles',
    code: (modelId, prompt, stream, temperature, systemPrompt) => `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>AET Live Canvas</title>
    <script src="https://js.puter.com/v2/"></script>
    <style>
        body { font-family: system-ui, sans-serif; text-align: center; background: #0b0d10; padding: 40px; color: #e4e4e7; }
        #container { border: 1px dashed rgba(255,255,255,0.1); border-radius: 6px; padding: 20px; background: #12151a; margin-top: 20px; }
        button { background: #4f46e5; border: none; padding: 10.5px 18px; color: white; border-radius: 4px; cursor: pointer; font-family: monospace; font-size: 11px; }
    </style>
</head>
<body>
    <h1 style="font-size: 18px;">AET Dynamic Document Frame</h1>
    <button onclick="renderDynamicView()">COMPILE NEW FRAMEWORK</button>
    
    <div id="container">
        <p id="status" style="color: #71717a; font-size: 12px;">Local sandbox canvas wait state...</p>
    </div>

    <script>
        async function renderDynamicView() {
            const status = document.getElementById('status');
            status.innerText = "Dispatching model request to build design matrix...";
            
            try {
                const response = await puter.ai.chat(
                    "Write a single self-contained piece of HTML/CSS presenting a creative, stylish, and futuristic dashboard interface widget. Return the HTML directly with NO markdown fence blocks or extra words.", {
                    model: '${modelId}',
                    temperature: 0.7,
                    system_prompt: "You are an assistant that only returns raw, sanitized HTML and CSS directly. Do not wrap code in markdown block formats."
                });
                
                // Render content output to current frame buffer
                puter.print(response);
                status.style.display = 'none';
            } catch (err) {
                status.innerText = "AET_BUFFER_EXEC_ERR: " + err.message;
            }
        }
    </script>
</body>
</html>`,
  },
];
