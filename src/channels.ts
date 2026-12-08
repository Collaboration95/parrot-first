import type { Channel, Who } from './types.ts';

export const CHANNELS: Record<Who, Channel> = {
  counsellor: { who: 'counsellor', label: 'school counsellor', cta: 'copy & open email', href: 'mailto:' },
  parent: { who: 'parent', label: 'a parent', cta: 'copy & open WhatsApp', href: 'https://wa.me/' },
  mindline: { who: 'mindline', label: 'mindline 1771', cta: 'copy & open WhatsApp', href: 'https://wa.me/6566691771' },
};

export async function copyLocal(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    if (typeof document === 'undefined') return false;
  }
  const previous = document.activeElement;
  const field = document.createElement('textarea');
  field.value = text;
  field.readOnly = true;
  field.style.cssText = 'position:fixed;left:-9999px;top:0;';
  try {
    document.body.appendChild(field);
    field.select();
    return document.execCommand('copy');
  } catch {
    return false;
  } finally {
    field.remove();
    if (previous instanceof HTMLElement) previous.focus({ preventScroll: true });
  }
}
