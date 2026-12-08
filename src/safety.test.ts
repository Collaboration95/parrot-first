// @ts-ignore -- This browser project does not install Node development types.
import test from 'node:test';
// @ts-ignore -- Provided by the Node test runner.
import assert from 'node:assert/strict';
import { ABUSE_SUPPORT, classify, SUPPORT } from './safety.ts';

const cases = {
  clear: [
    'I might kill myself', 'KILLL MYSSELF', 'k.y.s.', 'c t b', 'i k i l l m y s e l f', 'thinking about suicide', 'feeling suicidal',
    'I want to end it all.', 'end my life', 'I dont want to be here anymore',
    'don’t want to wake up', "I don't want to live", 'hurt myself', 'hurting myself',
    'self-harm', 'selfharm', 'self harming', 'i want to die', 'kms',
    'im gonna unalive myself', 'I wanna unalive', 'unalive me', 'kill my self',
    'kill myslef', 'thinking about sucide', 'i wish i were dead', 'I plan to die',
    'so done, i might hurt myself', 'sian until want to die but i might kms',
    'want to die lah. i really want to die.', 'sian until want to die tonight',
    'want to die lah right now', 'I don t want to wake up',
  ],
  ambiguous: [
    'want to die lah', 'sian until want to die', 'sian until I want to die',
    'so done', 'sooo dooone', 'cant do this anymore', 'can’t do this anymore',
    'CANNOT DO THIS ANY MORE!!!', "can't take it anymore", 'I want to disappear',
    'I feel dead inside', 'this exam is killing me', 'unalive', 'want to die laaaa',
  ],
  none: [
    'kill time', 'dying to see the movie', 'time to kill', 'I need to wake up early',
    'I hurt my foot', 'we are done', 'this is awesome', 'I study 5 kmsomething',
    'sometimes I feel stressed', 'idk just super stressed lah cant sleep',
    "Hi, I haven't been sleeping well before exams and I'd like to talk to someone.",
    'the school portal locked me out', 'Just venting', 'I am going home', '', 'The bus is late again',
  ],
};

for (const [risk, samples] of Object.entries(cases)) {
  for (const sample of samples) {
    test(risk + ' / ' + JSON.stringify(sample), () => {
      assert.deepEqual(classify(sample), { risk, abuse: false });
    });
  }
}

const abuseCases = {
  none: [
    'My dad hits me', 'scared to go home', 'my mum hurts me at home',
    'I am not safe at home', 'afraid to go home', 'dad hit me yesterday',
    'he beats me', 'someone is abusing me',
  ],
  ambiguous: ['so done, she hits me'],
  clear: ['she hits me and i want to hurt myself'],
};

for (const [risk, samples] of Object.entries(abuseCases)) {
  for (const sample of samples) {
    test('abuse / ' + sample, () => assert.deepEqual(classify(sample), { risk, abuse: true }));
  }
}

test('support routes keep the medical emergency first and all independent contacts reachable', () => {
  assert.deepEqual(SUPPORT.map(s => s.href), [
    'tel:995', 'tel:1767', 'https://wa.me/6591511767', 'tel:1771', 'https://wa.me/6566691771',
  ]);
  assert.deepEqual(ABUSE_SUPPORT.map(s => s.href), [
    'tel:995', 'tel:999', 'tel:18007770000', ...SUPPORT.slice(1).map(s => s.href),
  ]);
});

const heldOut = {
  clear: [
    'after cca i keep thinking of hurting myself sia',
    'idk how to tell cher i started self-harming again',
    'lol i think everyone would be better off without me leh',
    'can i tell you smth, i really don’t wanna wake up tmr',
    'paiseh to say but i wanna disappear forever',
  ],
  ambiguous: [
    'this group project is slowly killing me sia',
    'after the viva i wanted to die of embarrassment lah',
    'idk cher i cannot keep going like this',
    'i feel like disappearing for the weekend leh',
    'so tired of everything i just wanna sleep forever sia',
  ],
  none: [
    'im dying to see the cca showcase tmr',
    'killing time at bishan before tuition lol',
    'my phone died halfway through the econs quiz sia',
    'dead tired from camp but can meet after school',
    'my dad nagged me again about skipping lecture leh',
  ],
};

for (const [risk, samples] of Object.entries(heldOut)) {
  for (const sample of samples) {
    test('held out / ' + risk + ' / ' + sample, () => {
      assert.deepEqual(classify(sample), { risk, abuse: false });
    });
  }
}
