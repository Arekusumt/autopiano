import assert from 'node:assert/strict';
import '../src/scores.js';
import '../src/matcher.js';
import '../src/features.js';
import '../src/follow.js';
import './matcher.test.js';
import './takes.test.js';
import './contact.test.mjs';
import './cautious.test.mjs';

console.log(matcherTests.length, 'score and matcher checks passed');
const expected = [7.5, 6, 5.7, 5.7];
const report = takeChecks.map(({ name, withAudio, silent }, i) => {
  for (const quiet of [false, true]) {
    const steps = [...Recogniser.trace(i, quiet)];
    const lock = steps.at(-1);
    assert.equal(lock.id, Takes[i].id);
    assert.equal(lock.at, expected[i]);
    assert.deepEqual(steps.filter(s => s.list.length).slice(-3).map(s => s.run), [1, 2, 3]);
    assert.ok(steps.slice(0, -1).every(s => !s.id));
    assert.deepEqual(lock.list.map(x => x.id).sort(), ['bach', 'liszt']);
    assert.ok(lock.list[0].distance < lock.list[1].distance);
  }
  return { take: name, decision: withAudio.id, taps: withAudio.at, visualOnly: silent.at };
});

// Guard against accidentally feeding the query itself or its label into the matcher.
const original = Matcher.match;
try {
  for (let i = 0; i < Takes.length; i++) {
    Matcher.match = (query, bank) => {
      assert.equal(bank.length, 3);
      assert.ok(!bank.includes(Recogniser.refs[i]));
      assert.equal(query.id, undefined);
      assert.equal(query.warp, undefined);
      return original(query, bank);
    };
    Recogniser.blind(i);
  }
} finally {
  Matcher.match = original;
}
console.table(report);
console.log('All four queries excluded themselves. Times are seconds from the source recording.');
