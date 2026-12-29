/* Pure, deterministic decimal reasoning model. Works in a browser and in Node. */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.DecimalLab = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  const initial = ['0.8', '0.45'];
  const rules = {
    place: {
      label: 'Compare by place value',
      choice: 'Compare tenths first, then the next place if needed.',
      explanation: 'Digits have different values depending on their position. Compare from the tenths place and stop at the first difference.',
      predict: (a, b) => compare(a, b)
    },
    whole: {
      label: 'Whole-number shortcut',
      choice: 'Treat the digits after the point as whole numbers.',
      explanation: 'Reading 8 and 45 as whole numbers ignores that 8 tenths and 45 hundredths use different units.',
      predict: (a, b) => Math.sign(Number(a.slice(2)) - Number(b.slice(2)))
    },
    short: {
      label: 'Shorter-is-larger shortcut',
      choice: 'The decimal with fewer digits is larger.',
      explanation: 'The number of written digits alone cannot determine magnitude. A trailing zero can change the length without changing the value.',
      predict: (a, b) => b.length !== a.length ? Math.sign(b.length - a.length) : compare(a, b)
    },
    tenths: {
      label: 'Tenths-only shortcut',
      choice: 'Compare only the first digit after the point.',
      explanation: 'Tenths decide many comparisons. When the tenths match, you must continue to hundredths or beyond.',
      predict: (a, b) => Math.sign(Number(a[2]) - Number(b[2]))
    },
    unsure: {
      label: 'Rule not identified',
      choice: 'I guessed or used another approach.',
      explanation: 'Your answer alone does not identify a rule. Test a pair and compare the place values before drawing a conclusion.'
    }
  };
  function valid(s) { return typeof s === 'string' && /^0\.\d{1,4}$/.test(s); }
  function units(s) {
    if (!valid(s)) throw new Error('Use a number from 0.0 to 0.9999.');
    return Number(s.slice(2).padEnd(4, '0'));
  }
  function compare(a, b) { return Math.sign(units(a) - units(b)); }
  function digits(s) { return String(units(s)).padStart(4, '0').split(''); }
  function firstDifference(a, b) { return digits(a).findIndex((d, i) => d !== digits(b)[i]); }
  function winner(pair, result) { return result === 0 ? 'equal' : pair[result > 0 ? 0 : 1]; }
  function diagnose(rule, prediction) {
    const actual = compare(...initial);
    const model = rules[rule].predict ? rules[rule].predict(...initial) : null;
    return {
      actual, model, correct: prediction === actual,
      matches: model === null ? null : prediction === model,
      label: rules[rule].label, explanation: rules[rule].explanation
    };
  }
  const examples = {
    whole: ['0.7', '0.32'], short: ['0.2', '0.81'],
    tenths: ['0.46', '0.49'], place: ['0.4', '0.40'], unsure: ['0.6', '0.57']
  };
  function probe(rule, a, b) {
    if (!valid(a) || !valid(b)) throw new Error('Enter two decimals from 0.0 to 0.9999, using up to four decimal places.');
    const actual = compare(a, b);
    const model = rules[rule].predict ? rules[rule].predict(a, b) : null;
    return { pair: [a, b], actual, model, counterexample: model !== null && model !== actual };
  }
  const transfer = [
    { prompt: 'A sensor reads 0.307 and another reads 0.37. Which reading is greater?', options: ['0.307', '0.37', 'They are equal'], answer: 1, reason: '0.370 has 7 hundredths. 0.307 has 0 hundredths.',
      reasons: ['307 is greater than 37.', 'The tenths match, then the hundredths differ.', 'Both readings have 3 tenths, so they match.'], reasonAnswer: 1 },
    { prompt: 'Two lengths are recorded as 0.6 m and 0.60 m. How do they compare?', options: ['0.6 m is longer', '0.60 m is longer', 'They are equal'], answer: 2, reason: 'A trailing zero adds no value. Both lengths are six tenths.',
      reasons: ['A trailing zero leaves the value unchanged.', 'More written digits make a larger value.', 'Fewer written digits make a larger value.'], reasonAnswer: 0 },
    { prompt: 'A reading must be between 0.4 and 0.5. Which one qualifies?', options: ['0.39', '0.405', '0.51'], answer: 1, reason: '0.405 is greater than 0.400 and less than 0.500.',
      reasons: ['405 is between 4 and 5 when read as whole numbers.', 'The number has more digits than both limits.', 'Its value is 4 tenths and 5 thousandths.'], reasonAnswer: 2 }
  ];
  function create() {
    return { stage: 'predict', prediction: null, rule: null, diagnosis: null, probes: [], answers: [],
      pendingAnswer: null, reasons: [], started: null, predictedAt: null, firstProbeAt: null,
      firstCounterexampleAt: null, finishedAt: null };
  }
  // Invalid or out-of-order events leave the state unchanged.
  function reduce(s, event, now) {
    if (event.type === 'RESET') return create();
    if (event.type === 'PREDICT' && s.stage === 'predict' &&
        [-1, 0, 1].includes(event.prediction) && Object.hasOwn(rules, event.rule)) {
      return { ...s, stage: 'probe', prediction: event.prediction, rule: event.rule,
        diagnosis: diagnose(event.rule, event.prediction), started: s.started ?? now, predictedAt: now };
    }
    if (event.type === 'PROBE' && s.stage === 'probe') {
      const result = probe(s.rule, event.a, event.b);
      return { ...s, probes: [...s.probes, result], firstProbeAt: s.firstProbeAt ?? now,
        firstCounterexampleAt: result.counterexample ? (s.firstCounterexampleAt ?? now) : s.firstCounterexampleAt };
    }
    if (event.type === 'TRANSFER' && s.stage === 'probe' && s.probes.length) return { ...s, stage: 'transfer' };
    if (event.type === 'ANSWER' && s.stage === 'transfer' && s.pendingAnswer === null && Number.isInteger(event.answer) &&
        event.answer >= 0 && event.answer < transfer[s.answers.length].options.length) {
      return { ...s, pendingAnswer: event.answer };
    }
    if (event.type === 'REASON' && s.stage === 'transfer' && s.pendingAnswer !== null &&
        Number.isInteger(event.reason) && event.reason >= 0 && event.reason < transfer[s.answers.length].reasons.length) {
      const answers = [...s.answers, s.pendingAnswer];
      return { ...s, answers, reasons: [...s.reasons, event.reason], pendingAnswer: null,
        stage: answers.length === transfer.length ? 'done' : 'transfer',
        finishedAt: answers.length === transfer.length ? now : null };
    }
    return s;
  }
  function score(s) {
    return s.answers.filter((a, i) => a === transfer[i].answer).length;
  }
  function jointScore(s) {
    return s.answers.filter((a, i) => a === transfer[i].answer && s.reasons[i] === transfer[i].reasonAnswer).length;
  }
  function record(s) {
    return { version: 1, prediction: s.prediction, statedRule: s.rule, diagnosis: s.diagnosis,
      probes: s.probes, transferAnswers: s.answers, transferReasons: s.reasons,
      transferCorrect: score(s), transferAnswerAndReasonCorrect: jointScore(s),
      secondsToFirstProbe: s.firstProbeAt === null ? null : (s.firstProbeAt - s.predictedAt) / 1000,
      secondsToFirstCounterexample: s.firstCounterexampleAt === null ? null : (s.firstCounterexampleAt - s.predictedAt) / 1000,
      sessionSeconds: s.finishedAt === null ? null : (s.finishedAt - s.started) / 1000 };
  }
  return { initial, rules, valid, units, compare, digits, firstDifference, winner, diagnose,
    examples, probe, transfer, create, reduce, score, jointScore, record };
});
