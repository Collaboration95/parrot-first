// STUB. Owned by the logic slice. Hrefs NEVER contain the user's text.
import type { Channel, Who } from './types.ts';

export const CHANNELS: Record<Who, Channel> = {
  counsellor: { who: 'counsellor', label: 'school counsellor', cta: 'copy & open email', href: 'mailto:' },
  parent: { who: 'parent', label: 'a parent', cta: 'copy & open WhatsApp', href: 'https://wa.me/' },
  mindline: { who: 'mindline', label: 'mindline 1771', cta: 'copy & open WhatsApp', href: 'https://wa.me/6566691771' },
};

/** Copies text to the clipboard locally. Resolves false if blocked. */
export async function copyLocal(text: string): Promise<boolean> {
  try { await navigator.clipboard.writeText(text); return true; } catch { return false; }
}
