// STUB. Owned by the logic slice. Deterministic; runs before any LLM call.
import type { Risk } from './types.ts';

export type SafetyResult = { risk: Risk; abuse: boolean };

export function classify(_text: string): SafetyResult {
  return { risk: 'none', abuse: false };
}
