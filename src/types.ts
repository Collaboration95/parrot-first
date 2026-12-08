// Shared contract. Change only with the orchestrator's agreement.

export type Who = 'counsellor' | 'parent' | 'mindline';

export type Screen =
  | 'pick'      // 1. who do you want to reach
  | 'cards'     // 2. what happens next (3 swipe cards)
  | 'practice'  // 3+4. practise with Pip (2-3 turns, wing starter)
  | 'echo'      // 5. Pip repeats your best line (the wow, part 1)
  | 'send'      // 6. copy & open the real channel (the wow, part 2)
  | 'composer'  // 6b. labelled demo composer (scripted mode only)
  | 'checkin';  // 7. next day: did you send it?

export type Turn = { from: 'pip' | 'you'; text: string };

export type Risk = 'none' | 'ambiguous' | 'clear';

export type PipPose =
  | 'perched'   // idle on the pick screen
  | 'headset'   // listening in practice
  | 'wing'      // offering a starter
  | 'echo'      // proudly repeating your line
  | 'ready'     // cheering on the send screen
  | 'wave'      // small send-off
  | 'still';    // safety: no motion, no jokes

export type Channel = {
  who: Who;
  label: string;        // e.g. "school counsellor"
  cta: string;          // e.g. "copy & open counsellor email"
  href: string;         // real channel; never contains the user's text
};

export type Session = {
  who: Who | null;
  turns: Turn[];
  firstTry: string;     // the user's first message, verbatim
  bestLine: string;     // the user's own best sentence, verbatim (may be lightly edited BY THE USER)
};
