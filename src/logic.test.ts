// @ts-ignore -- This browser project does not install Node development types.
import test from 'node:test';
// @ts-ignore -- Provided by the Node test runner.
import assert from 'node:assert/strict';
import { CHANNELS } from './channels.ts';
import { bestLine, isDemoMode, pipOpener, pipReply, starter } from './llm.ts';
import { markPractised, shouldCheckIn } from './store.ts';
import { scriptedBestLine, scriptedReply, userSentences } from './script.ts';
import type { Turn } from './types.ts';

const hero = "Hi, I haven't been sleeping well before exams and I'd like to talk to someone.";
const history: Turn[] = [
  { from: 'you', text: 'idk just super stressed lah cant sleep' },
  { from: 'pip', text: 'What feels easiest to start with?' },
  { from: 'you', text: hero },
];

test('demo copy has the contracted starters and clean channel links', () => {
  assert.equal(pipOpener('parent'), 'Eat already?');
  assert.equal(starter('counsellor'), "Lately I haven't been sleeping…");
  assert.equal(CHANNELS.counsellor.href, 'mailto:');
  assert.equal(CHANNELS.parent.href, 'https://wa.me/');
  assert.equal(CHANNELS.mindline.href, 'https://wa.me/6566691771');
  for (const channel of Object.values(CHANNELS)) {
    assert.equal(starter(channel.who).split(/\s+/).length, 5);
    assert.ok(starter(channel.who).endsWith('…'));
    assert.ok(channel.cta.split(/\s+/).length <= 4);
  }
});

test('script recognises both storyboard turns and extracts only student-authored sentences', () => {
  assert.notEqual(scriptedReply(history), scriptedReply(history.slice(0, 1)));
  assert.deepEqual(userSentences(history), [history[0].text, hero]);
  assert.equal(scriptedBestLine(userSentences(history)), hero);
  const text = 'First try. Hi, I would like to meet this week! Later.';
  assert.equal(scriptedBestLine(userSentences([{ from: 'you', text }])), 'Hi, I would like to meet this week!');
  assert.equal(scriptedBestLine(['ok', 'quite tired']), 'quite tired');
});

test('risk in earlier turns blocks both network calls and echo', async () => {
  const original = globalThis.fetch;
  let calls = 0;
  try {
    globalThis.fetch = async () => { calls++; throw new Error(); };
    for (const text of ['kms', 'want to die lah', 'dad hits me']) {
      const turns: Turn[] = [{ from: 'you', text }, ...history];
      assert.match(await pipReply('parent', turns), /paused/);
      assert.equal(await bestLine(turns), '');
    }
    assert.equal(calls, 0);
  } finally { globalThis.fetch = original; }
});

test('invalid live selections suppress the echo and the next valid selection still works', async () => {
  const original = globalThis.fetch;
  let calls = 0;
  let output: unknown = { reply: 'What would you like to share?' };
  try {
    globalThis.fetch = async (_url, init) => {
      calls++;
      const data = JSON.parse(String(init?.body));
      if (data.task === 'bestLine') assert.deepEqual(data.sentences, [
        { index: 0, text: history[0].text }, { index: 1, text: hero },
      ]);
      return Response.json({ text: JSON.stringify(output) });
    };
    assert.equal(await pipReply('counsellor', history), 'What would you like to share?');
    output = { index: 0 };
    assert.equal(await bestLine(history), history[0].text);
    const invalid = [null, [], {}, { text: 'invented' }, { index: '1' },
      { index: -1 }, { index: 2 }, { index: 0.5 }, { index: 0, text: 'invented' }];
    for (output of invalid) assert.equal(await bestLine(history), '');
    output = { index: 1 };
    assert.equal(await bestLine(history), hero);
    assert.equal(calls, invalid.length + 3);
    for (const response of [new Response('bad json'), Response.json({}), Response.json({ text: 'bad json' })]) {
      globalThis.fetch = async () => response;
      assert.equal(await bestLine(history), '');
      assert.equal(isDemoMode(), false);
    }
  } finally { globalThis.fetch = original; }
});

test('check-in stores just time and recipient, and deletes expired markers', () => {
  const storage = new Map<string, string>();
  const previous = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  const now = Date.now;
  let clock = new Date(2026, 11, 7, 22).getTime();
  try {
    Date.now = () => clock;
    Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: {
      getItem: (key: string) => storage.get(key) ?? null,
      setItem: (key: string, value: string) => storage.set(key, value),
      removeItem: (key: string) => storage.delete(key),
    } });
    assert.equal(shouldCheckIn(), false);
    markPractised('parent');
    assert.deepEqual(JSON.parse([...storage.values()][0]), { who: 'parent', timestamp: clock });
    assert.equal(shouldCheckIn(), false);
    clock += 3 * 3600000;
    assert.equal(shouldCheckIn(), true);
    clock += (7 * 24 - 3) * 3600000;
    assert.equal(shouldCheckIn(), false);
    assert.equal(storage.size, 0);
    Object.defineProperty(globalThis, 'localStorage', { configurable: true, get() { throw new Error(); } });
    markPractised('mindline');
    assert.equal(shouldCheckIn(), false);
  } finally {
    Date.now = now;
    if (previous) Object.defineProperty(globalThis, 'localStorage', previous);
    else Reflect.deleteProperty(globalThis, 'localStorage');
  }
});

test('forced demo skips the server, and a missing key disables later attempts', async () => {
  const previous = Object.getOwnPropertyDescriptor(globalThis, 'location');
  const original = globalThis.fetch;
  let calls = 0;
  try {
    const url = new URL('https://example.invalid/?demo=1');
    Object.defineProperty(globalThis, 'location', { configurable: true, value: url });
    // An independent module instance represents a new page load.
    const path = './llm.ts?new-page';
    const adapter: typeof import('./llm.ts') = await import(path);
    globalThis.fetch = async () => {
      calls++;
      return Response.json({ error: 'no-key' }, { status: 503 });
    };
    assert.equal(adapter.isDemoMode(), true);
    assert.equal(await adapter.bestLine(history), hero);
    assert.equal(calls, 0);
    url.search = '';
    assert.equal(adapter.isDemoMode(), false);
    assert.equal(await adapter.pipReply('parent', history), scriptedReply(history));
    assert.equal(await adapter.bestLine(history), hero);
    assert.equal(adapter.isDemoMode(), true);
    assert.equal(calls, 1);
  } finally {
    globalThis.fetch = original;
    if (previous) Object.defineProperty(globalThis, 'location', previous);
    else Reflect.deleteProperty(globalThis, 'location');
  }
});

test('a dropped connection uses the scripted pick', async () => {
  const original = globalThis.fetch;
  try {
    globalThis.fetch = async () => { throw new TypeError('offline'); };
    const path = './llm.ts?offline-page';
    const adapter: typeof import('./llm.ts') = await import(path);
    assert.equal(await adapter.bestLine(history), hero);
    assert.equal(adapter.isDemoMode(), true);
  } finally { globalThis.fetch = original; }
});
