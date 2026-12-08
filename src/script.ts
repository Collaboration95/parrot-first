import type { Turn, Who } from './types.ts';

const openers: Record<Who, string> = {
  counsellor: "I'm Pip. This is practice. Pretend I'm your counsellor. Say it however it comes out.",
  parent: 'Eat already?',
  mindline: "Pretend I'm mindline. Try any words.",
};

const starters: Record<Who, string> = {
  counsellor: "Lately I haven't been sleeping…",
  parent: 'Could we talk after dinner…',
  mindline: "Hi, I'm reaching out because…",
};

export function pipOpener(who: Who): string { return openers[who]; }
export function starter(who: Who): string { return starters[who]; }

const questions = [
  'What feels easiest to start with?',
  'What would you most like them to understand?',
  'How would you like to start that conversation?',
];

export function scriptedReply(turns: Turn[]): string {
  const mine = turns.filter(turn => turn.from === 'you');
  const last = mine.at(-1)?.text.trim().toLowerCase().replace(/’/g, "'");
  if (last === 'idk just super stressed lah cant sleep') {
    return "That sounds tiring, what's been keeping you up?";
  }
  if (last === "hi, i haven't been sleeping well before exams and i'd like to talk to someone.") {
    return 'How does it feel to say that in your own words?';
  }
  return questions[Math.max(0, mine.length - 1) % questions.length];
}

const segmenter = new Intl.Segmenter('en', { granularity: 'sentence' });

export function userSentences(turns: Turn[]): string[] {
  return turns.filter(turn => turn.from === 'you').flatMap(turn =>
    Array.from(segmenter.segment(turn.text), part => part.segment.trim()).filter(Boolean)
  );
}

export function scriptedBestLine(sentences: string[]): string {
  for (let index = sentences.length - 1; index >= 0; index--) {
    const sentence = sentences[index];
    const count = sentence.split(/\s+/).length;
    if (count >= 6 && count <= 30 && /\b(i|talk|meet|hi)\b/i.test(sentence)) return sentence;
  }
  return sentences.reduce((longest, line) => line.length >= longest.length ? line : longest, '');
}
