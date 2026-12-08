import type { Turn, Who } from './types.ts';
import type { PracticeRequest } from './prompts.ts';
import { scriptedBestLine, scriptedReply, userSentences } from './script.ts';
import { classify } from './safety.ts';

export { pipOpener, starter } from './script.ts';

let failed = false;

export function isDemoMode(): boolean {
  return failed || new URLSearchParams(globalThis.location?.search).get('demo') === '1';
}

function shouldPause(text: string): boolean {
  const { risk, abuse } = classify(text);
  return risk !== 'none' || abuse;
}

async function modelResult(
  request: PracticeRequest,
  validate: (result: Record<string, unknown>) => string | undefined,
): Promise<string | undefined> {
  if (isDemoMode()) return;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 6000);
  let payload: string;
  try {
    const response = await fetch('/api/llm', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(request),
      signal: controller.signal,
      cache: 'no-store',
    });
    if (!response.ok) throw new Error();
    payload = await response.text();
  } catch {
    failed = true;
    return;
  } finally {
    clearTimeout(timer);
  }

  // A successful request can still contain an unusable selection. Return
  // an empty live result and let the next turn try the model again.
  try {
    const body = JSON.parse(payload);
    if (typeof body?.text !== 'string') return '';
    const value = JSON.parse(body.text);
    if (!value || typeof value !== 'object' || Array.isArray(value)) return '';
    return validate(value) ?? '';
  } catch {
    return '';
  }
}

export async function pipReply(who: Who, turns: Turn[]): Promise<string> {
  if (turns.some(turn => shouldPause(turn.text))) return 'Practice is paused. Support options are here.';
  if (!turns.some(turn => turn.from === 'you' && turn.text.trim())) return scriptedReply(turns);
  const result = await modelResult({ task: 'pipReply', who, turns }, ({ reply }) => {
    if (typeof reply !== 'string') return;
    const line = reply.trim();
    if (!/^[^.!?\r\n]+\?$/.test(line) || line.split(/\s+/).length > 18 || shouldPause(line)) return;
    return line;
  });
  return result || scriptedReply(turns);
}

export async function bestLine(turns: Turn[]): Promise<string> {
  if (turns.some(turn => shouldPause(turn.text))) return '';
  const lines = userSentences(turns);
  if (lines.length <= 1) return lines[0] ?? '';
  const sentences = lines.map((text, index) => ({ index, text }));
  const result = await modelResult({ task: 'bestLine', sentences }, selection => {
    if (Object.keys(selection).length !== 1) return;
    const { index } = selection;
    if (typeof index !== 'number' || !Number.isInteger(index) || index < 0 || index >= lines.length) return;
    const line = lines[index];
    if (line && turns.some(turn => turn.from === 'you' && turn.text.includes(line))) return line;
  });
  return result ?? scriptedBestLine(lines);
}
