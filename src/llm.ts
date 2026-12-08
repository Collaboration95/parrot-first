// STUB. Owned by the logic slice.
import type { Turn, Who } from './types.ts';

/** True when scripted demo mode is on (?demo=1, or /api/llm returned 503). */
export function isDemoMode(): boolean {
  return true;
}

/** Pip's opening line for the chosen contact (e.g. parent → "Eat already?"). */
export function pipOpener(who: Who): string {
  return who === 'parent' ? 'Eat already?' : 'Pretend I\'m your counsellor. Say it however it comes out.';
}

/** Pip's next short practice reply. Never writes the user's message for them. */
export async function pipReply(_who: Who, _turns: Turn[]): Promise<string> {
  return 'Thanks. What would you want them to know?';
}

/** A 5-word starter when the user taps Pip's wing. */
export function starter(_who: Who): string {
  return 'Lately I haven\'t been sleeping…';
}

/** The user's own best sentence, VERBATIM from their turns. */
export async function bestLine(turns: Turn[]): Promise<string> {
  const mine = turns.filter((t) => t.from === 'you');
  return mine[mine.length - 1]?.text ?? '';
}
