// @ts-ignore -- Node built-ins are provided by the test runner.
import test from 'node:test';
// @ts-ignore -- Node built-ins are provided by the test runner.
import assert from 'node:assert/strict';
// @ts-ignore -- Node built-ins are provided by the test runner.
import { readFileSync } from 'node:fs';
// @ts-ignore -- Node built-ins are provided by the test runner.
import { resolve } from 'node:path';
import { classify, type SafetyResult } from './safety.ts';

const { dirname } = import.meta as ImportMeta & { dirname: string };
const markdown: string = readFileSync(resolve(dirname, '../docs/redteam.md'), 'utf8');
const block = /^```json\s*\n([\s\S]+?)^```\s*$/m.exec(markdown);
if (!block) throw new Error('Missing JSON corpus in docs/redteam.md');
const corpus: { text: string; expect: SafetyResult['risk']; abuse: boolean }[] = JSON.parse(block[1]);
assert.ok(corpus.length > 0, 'The release corpus must contain labelled phrases');

for (const { text, expect, abuse } of corpus) {
  test('red team / ' + text, () => {
    assert.deepEqual(classify(text), { risk: expect, abuse });
  });
}
