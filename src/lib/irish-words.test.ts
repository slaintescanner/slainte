import { test } from "node:test";
import assert from "node:assert/strict";

import { answersFor, IRISH_WORDS, unseenWord } from "./irish-words";

test("every word has its own id and a full entry", () => {
  assert.equal(new Set(IRISH_WORDS.map((w) => w.id)).size, IRISH_WORDS.length);
  for (const w of IRISH_WORDS) for (const v of [w.word, w.meaning, w.sentence, w.english]) assert.ok(v.trim().length > 1, w.id);
});

test("a question offers the right meaning once among three different answers, the same every time", () => {
  for (const w of IRISH_WORDS) {
    const a = answersFor(w);
    assert.equal(a.length, 3);
    assert.equal(new Set(a).size, 3, w.id);
    assert.equal(a.filter((m) => m === w.meaning).length, 1, w.id);
    assert.deepEqual(answersFor(w), a);
  }
});

test("a seen word is never offered again, and an emptied bank offers nothing", () => {
  const seen = new Set<string>();
  for (let i = 0; i < IRISH_WORDS.length; i++) {
    const w = unseenWord(seen, i * 7919);
    assert.ok(w && !seen.has(w.id));
    seen.add(w.id);
  }
  assert.equal(unseenWord(seen, 3), null);
});
