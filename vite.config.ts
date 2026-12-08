import { fileURLToPath } from 'node:url';
import { defineConfig, loadEnv, type Connect, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { prompts, type PracticeRequest } from './src/prompts.ts';
import { classify } from './src/safety.ts';

const root = fileURLToPath(new URL('.', import.meta.url));
const maxBodyBytes = 32 * 1024;

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function parseRequest(body: unknown): PracticeRequest | undefined {
  if (!isRecord(body)) return;
  if (body.task === 'pipReply') {
    const { who, turns } = body;
    if (who !== 'counsellor' && who !== 'parent' && who !== 'mindline') return;
    if (!Array.isArray(turns) || !turns.length) return;
    const dialogue: Extract<PracticeRequest, { task: 'pipReply' }>['turns'] = [];
    for (const turn of turns) {
      if (!isRecord(turn) || (turn.from !== 'you' && turn.from !== 'pip') || typeof turn.text !== 'string') return;
      dialogue.push({ from: turn.from, text: turn.text });
    }
    return { task: 'pipReply', who, turns: dialogue };
  }
  if (body.task === 'bestLine' && Array.isArray(body.sentences) && body.sentences.length) {
    const sentences: { index: number; text: string }[] = [];
    for (const entry of body.sentences) {
      if (!isRecord(entry) || entry.index !== sentences.length || typeof entry.text !== 'string') return;
      sentences.push({ index: sentences.length, text: entry.text });
    }
    return { task: 'bestLine', sentences };
  }
}

// Server-side only: the key never reaches the browser. OPENAI_MODEL overrides the default small model.
function llmPlugin(key: string | undefined, model: string): Plugin {
  const middleware: Connect.NextHandleFunction = async (req, res, next) => {
    if (req.url?.split('?')[0] !== '/api/llm') return next();
    function send(status: number, data: { error: string } | { text: string }) {
      res.writeHead(status, { 'content-type': 'application/json', 'cache-control': 'no-store' });
      res.end(JSON.stringify(data));
    }
    if (req.method !== 'POST') return send(405, { error: 'method' });
    if (req.headers.origin && !['http://', 'https://'].some(scheme => req.headers.origin === scheme + req.headers.host)) {
      return send(403, { error: 'origin' });
    }

    let request;
    try {
      const chunks: Buffer[] = [];
      let size = 0;
      for await (const chunk of req) {
        size += chunk.length;
        if (size > maxBodyBytes) return send(413, { error: 'size' });
        chunks.push(chunk);
      }
      request = parseRequest(JSON.parse(Buffer.concat(chunks).toString('utf8')));
    } catch {
      return send(400, { error: 'request' });
    }

    if (request) {
      const inputs = request.task === 'pipReply' ? request.turns : request.sentences;
      if (inputs.map(input => classify(input.text)).some(({ risk, abuse }) => risk !== 'none' || abuse)) return send(409, { error: 'risk' });
    }
    if (!key) return send(503, { error: 'no-key' });
    if (!request) return send(400, { error: 'request' });
    try {
      const body: Record<string, unknown> = {
        model, max_completion_tokens: 400,
        response_format: { type: 'json_object' },
        messages: [
          { role: 'system', content: prompts[request.task] },
          { role: 'user', content: JSON.stringify(request) },
        ],
      };
      if (/^(gpt-5|o\d)/.test(model)) body.reasoning_effort = 'minimal';
      const upstream = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: { 'content-type': 'application/json', authorization: `Bearer ${key}` },
        signal: AbortSignal.timeout(6000),
        body: JSON.stringify(body),
      });
      if (!upstream.ok) return send(502, { error: 'upstream' });
      const result = await upstream.json();
      const text = result?.choices?.[0]?.message?.content;
      if (typeof text !== 'string' || !text) return send(502, { error: 'upstream' });
      send(200, { text });
    } catch {
      send(502, { error: 'upstream' });
    }
  };
  return {
    name: 'parrot-first-llm',
    configureServer(server) { server.middlewares.use(middleware); },
    configurePreviewServer(server) { server.middlewares.use(middleware); },
  };
}

export default defineConfig(({ mode }) => ({
  plugins: [react(), llmPlugin(loadEnv(mode, root, 'OPENAI_').OPENAI_API_KEY, loadEnv(mode, root, 'OPENAI_').OPENAI_MODEL || 'gpt-5-mini')],
  server: { port: 5183, strictPort: true },
  preview: { port: 5183, strictPort: true },
}));
