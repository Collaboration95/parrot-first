import type { Turn, Who } from './types.ts';
import type { PracticeRequest } from './prompts.ts';
import { scriptedBestLine, scriptedReply, userSentences } from './script.ts';
import { classify } from './safety.ts';

export { pipOpener, starter } from './script.ts';

let failed = false;

export function isDemoMode(): boolean {
  return failed || new URLSearchParams(globalThis.location?.search).get('demo') === '1';
}

function hasRisk(turns: Turn[]): boolean {
  return turns.some(({ text }) => classify(text).risk !== 'none');
}

async function modelResult<T>(
  request: PracticeRequest,
  validate: (result: Record<string, unknown>) => T | undefined,
): Promise<T | undefined> {
  if (isDemoMode()) return;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 6000);
  try {
    const response = await fetch('/api/llm', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(request),
      signal: controller.signal,
      cache: 'no-store',
    });
    if (!response.ok) throw new Error();
    const body = await response.json();
    if (typeof body?.text !== 'string') throw new Error();
    const value = JSON.parse(body.text);
    if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error();
    const result = validate(value);
    if (result === undefined) throw new Error();
    return result;
  } catch {
    failed = true;
    return;
  } finally {
    clearTimeout(timer);
  }
}

export async function pipReply(who: Who, turns: Turn[]): Promise<string> {
  if (hasRisk(turns)) return 'Practice is paused. Support options are here.';
  if (!turns.some(turn => turn.from === 'you' && turn.text.trim())) return scriptedReply(turns);
  const result = await modelResult({ task: 'pipReply', who, turns }, ({ reply }) => {
    if (typeof reply !== 'string') return;
    const line = reply.trim();
    if (!/^[^.!?\r\n]+\?$/.test(line) || line.split(/\s+/).length > 18 || classify(line).risk !== 'none') return;
    return line;
  });
  return result ?? scriptedReply(turns);
}

export async function bestLine(turns: Turn[]): Promise<string> {
  if (hasRisk(turns)) return '';
  const lines = userSentences(turns);
  if (lines.length <= 1) return lines[0] ?? '';
  const sentences = lines.map((text, index) => ({ index, text }));
  const result = await modelResult({ task: 'bestLine', sentences }, ({ index }) => {
    if (typeof index !== 'number' || !Number.isInteger(index)) return;
    const line = lines[index];
    if (line && turns.some(turn => turn.from === 'you' && turn.text.includes(line))) return line;
  });
  return result ?? scriptedBestLine(lines);
}
