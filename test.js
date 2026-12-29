const assert = require('node:assert/strict');
const D = require('./engine.js');

// Exact comparisons agree with decimal magnitudes throughout the supported range.
for (let n = 0; n < 10000; n++) {
  const a = '0.' + String(n).padStart(4, '0');
  const b = '0.' + String(9999 - n).padStart(4, '0');
  assert.equal(D.compare(a, b), Math.sign(Number(a) - Number(b)));
  assert.equal(D.compare(a, a), 0);
}
assert.equal(D.compare('0.4', '0.40'), 0);
assert.equal(D.compare('0.04', '0.4'), -1);
assert.equal(D.compare('0.307', '0.37'), -1);
assert.equal(D.firstDifference('0.307', '0.37'), 1);
assert.equal(D.firstDifference('0.6', '0.60'), -1);
for (const bad of ['.4', '1.0', '0.', '0.12345', '0.x', '', '<script>']) {
  assert.equal(D.valid(bad), false);
  assert.throws(() => D.probe('whole', bad, '0.4'));
}
for (const rule of ['whole', 'short', 'tenths']) {
  const p = D.probe(rule, ...D.examples[rule]);
  assert.equal(p.counterexample, true, rule);
}
assert.equal(D.probe('place', ...D.examples.place).counterexample, false);
assert.equal(D.probe('unsure', ...D.examples.unsure).model, null);
assert.equal(D.diagnose('short', 1).correct, true);
assert.equal(D.diagnose('short', 1).matches, true);
assert.equal(D.diagnose('whole', 1).matches, false);
assert.equal(D.diagnose('whole', -1).correct, false);

let s = D.create();
const send = (event, time) => { s = D.reduce(s, event, time); };
const initial = s;
send({ type: 'TRANSFER' }, 1);
assert.equal(s, initial);
send({ type: 'PREDICT', prediction: 1, rule: 'short' }, 1000);
assert.equal(s.stage, 'probe');
send({ type: 'TRANSFER' }, 1100);
assert.equal(s.stage, 'probe');
send({ type: 'PROBE', a: '0.8', b: '0.45' }, 1500);
assert.equal(s.firstCounterexampleAt, null);
send({ type: 'PROBE', a: '0.2', b: '0.81' }, 2500);
send({ type: 'TRANSFER' }, 2600);
assert.equal(s.stage, 'transfer');
for (const q of D.transfer) {
  const before = s;
  send({ type: 'REASON', reason: q.reasonAnswer }, 2700);
  assert.equal(s, before);
  send({ type: 'ANSWER', answer: q.answer }, 3000);
  send({ type: 'ANSWER', answer: 0 }, 3100);
  assert.equal(s.pendingAnswer, q.answer);
  send({ type: 'REASON', reason: q.reasonAnswer }, 4000);
}
assert.equal(s.stage, 'done');
assert.equal(D.score(s), 3);
assert.equal(D.jointScore(s), 3);
assert.equal(D.record(s).secondsToFirstCounterexample, 1.5);
assert.equal(D.record(s).sessionSeconds, 3);
send({ type: 'RESET' }, 5000);
assert.deepEqual(s, D.create());
console.log('Decimal comparisons, rules, transitions, scoring and timing passed.');
