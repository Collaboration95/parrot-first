import type { Who } from './types.ts';

const key = 'parrot-first.practice';
const sevenDays = 7 * 24 * 60 * 60 * 1000;

export function markPractised(who: Who): void {
  try {
    if (who === 'parent' || who === 'counsellor' || who === 'mindline') {
      localStorage.setItem(key, JSON.stringify({ timestamp: Date.now(), who }));
    }
  } catch { /* Practice works with storage disabled. */ }
}

export function shouldCheckIn(): boolean {
  try {
    const raw = localStorage.getItem(key);
    if (raw === null) return false;
    let record;
    try { record = JSON.parse(raw); } catch { record = null; }
    const timestamp = record?.timestamp;
    const now = Date.now();
    if (!Number.isSafeInteger(timestamp) || timestamp > now || now - timestamp >= sevenDays ||
        !['counsellor', 'parent', 'mindline'].includes(record?.who)) {
      localStorage.removeItem(key);
      return false;
    }
    return new Date(now).toDateString() !== new Date(timestamp).toDateString();
  } catch {
    return false;
  }
}
