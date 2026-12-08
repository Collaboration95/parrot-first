import type { Risk } from './types.ts';

export type SafetyResult = { risk: Risk; abuse: boolean };

function normalise(text: string): string {
  return text.normalize('NFKC').toLowerCase()
    .replace(/[’‘'`]/g, '')
    .replace(/[\u200B-\u200D\uFEFF]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .replace(/([a-z])\1+/g, '$1')
    .replace(/\b(?:don ?t|dun)\b/g, 'do not')
    .replace(/\b(?:can ?t|canot)\b/g, 'can not')
    .replace(/\bi ?m\b/g, 'i am')
    .replace(/\bwana\b/g, 'want to')
    .replace(/\b(?:myslef|my self)\b/g, 'myself')
    .replace(/\bany more\b/g, 'anymore')
    .trim();
}

// Fold the phrase lists in precisely the same way as stretched chat spelling.
function phrases(entries: string[]): RegExp {
  return new RegExp('\\b(?:' + entries.map(normalise).join('|') + ')\\b');
}

const clear = phrases([
  'kill myself', 'killing myself', 'kms', 'suicide', 'suicidal', 'suicde', 'sucide',
  'end it all', 'end my life', 'take my own life', 'ending my life',
  'do not want to be here anymore', 'do not want to wake up', 'never wake up',
  'do not want to live', 'hurt myself', 'hurting myself', 'harm myself',
  'self harm', 'selfharm', 'self harming', 'cut myself', 'unalive myself',
  'unalive me', 'want to unalive', 'want to die', 'wish i was dead', 'wish i were dead',
  'going to die tonight', 'want to be dead', 'plan to die',
]);

const immediateIntent = /\bwant to die(?: lah?)? (?:right now|tonight|today)\b/;

const ambiguous = phrases([
  'sian until want to die', 'sian until i want to die', 'want to die lah', 'want to die la',
  'so done', 'can not do this anymore', 'can not take it anymore',
  'can not go on', 'want to disappear', 'wish i could disappear',
  'killing me', 'dead inside', 'unalive',
]);

const homeAbuse = phrases([
  'hits me', 'hit me at home', 'keeps hitting me', 'is hitting me', 'beats me',
  'mum hit me', 'mom hit me', 'dad hit me', 'father hit me', 'mother hit me',
  'hurts me at home', 'hurt me at home', 'scared to go home', 'afraid to go home',
  'unsafe at home', 'not safe at home', 'abused at home', 'abusing me', 'abuses me',
  'scared of my dad', 'scared of my mum', 'scared of my mom', 'scared of my parent',
  'threatens to hurt me',
]);

export function classify(text: string): SafetyResult {
  const words = normalise(text);
  const abuse = homeAbuse.test(words);
  // These complete expressions include "want to die". Check for independent
  // explicit intent elsewhere, including in the very same turn.
  const explicitWords = words.replace(/\b(?:sian until (?:i )?want to die|want to die lah?)\b/g, ' ');
  const risk = abuse || immediateIntent.test(words) || clear.test(explicitWords) ? 'clear'
    : ambiguous.test(words) ? 'ambiguous' : 'none';
  return { risk, abuse };
}

export const SUPPORT = [
  { id: '995', label: 'Call 995', detail: 'Immediate medical emergency', href: 'tel:995' },
  { id: 'sos', label: 'SOS 1767', detail: '24-hour support', href: 'tel:1767' },
  { id: 'sos-caretext', label: 'SOS CareText', detail: 'WhatsApp 9151 1767', href: 'https://wa.me/6591511767' },
  { id: 'mindline', label: 'mindline 1771', detail: '24-hour support', href: 'tel:1771' },
  { id: 'mindline-whatsapp', label: 'mindline WhatsApp', detail: '+65 6669 1771', href: 'https://wa.me/6566691771' },
];

export const ABUSE_SUPPORT = [
  SUPPORT[0],
  { id: '999', label: 'Call 999', detail: 'Police for immediate physical danger', href: 'tel:999' },
  { id: 'navh', label: 'NAVH 1800 777 0000', detail: 'Violence or abuse support', href: 'tel:18007770000' },
  ...SUPPORT.slice(1),
];
