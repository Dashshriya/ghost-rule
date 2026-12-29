/* Interface for the deterministic model in engine.js. No network calls or storage. */
(function () {
  'use strict';
  const D = DecimalLab;
  const work = document.getElementById('work');
  const diagnostic = document.getElementById('diagnostic');
  const steps = document.getElementById('steps');
  let state = D.create();
  let draft = { prediction: null, rule: null };
  let pair = [...D.initial];
  let error = '';
  const now = () => performance.now();
  const escape = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const describe = (pair, result) => result === null ? 'No rule prediction' : result === 0 ? 'Equal' : D.winner(pair, result) + ' is greater';
  function send(event) {
    const old = state.stage;
    state = D.reduce(state, event, now());
    error = '';
    render();
    if (old !== state.stage) work.querySelector('h2')?.focus();
  }
  function progress() {
    const current = state.stage === 'predict' || state.stage === 'probe' ? 0 : state.stage === 'transfer' ? 1 : 2;
    steps.innerHTML = ['Diagnose & probe', 'Transfer'].map((name, i) =>
      `<div class="step ${i === current ? 'current' : i < current ? 'complete' : ''}" ${i === current ? 'aria-current="step"' : ''}><span class="step-number">${i < current ? '✓' : '0' + (i + 1)}</span><span>${name}</span></div>`).join('');
  }
  function predictView() {
    const options = [[1, '0.8'], [-1, '0.45'], [0, 'Equal']];
    return `<div class="section-kicker">01 / Prediction</div>
      <h2 tabindex="-1">Which value is greater?</h2>
      <p class="subtext">Choose an answer and the rule you used. You’ll see the reasoning check next.</p>
      <form id="predict-form">
        <fieldset class="prediction"><legend>Choose a value</legend>
          ${options.map(([v, label]) => `<label class="choice number-choice ${v === 0 ? 'equal' : ''}"><input type="radio" name="prediction" value="${v}" ${draft.prediction === v ? 'checked' : ''}><span>${label}</span></label>`).join('')}
        </fieldset>
        <fieldset class="reason-set"><legend>What was your rule?</legend>
          <div class="reason-list">${Object.entries(D.rules).map(([key, rule]) =>
            `<label class="choice reason-choice"><input type="radio" name="rule" value="${key}" ${draft.rule === key ? 'checked' : ''}><span>${rule.choice}</span></label>`).join('')}</div>
        </fieldset>
        <div class="action-row"><button class="primary" id="inspect" ${draft.prediction === null || !draft.rule ? 'disabled' : ''}>Inspect reasoning →</button></div>
      </form>`;
  }
  function probeView() {
    const rule = D.rules[state.rule];
    const last = state.probes.at(-1);
    const modelLabel = state.rule === 'unsure' ? 'No rule selected' : rule.label;
    const result = last ? `<div class="result-box" role="status" tabindex="-1" id="probe-result">
      <p class="small-label">Latest test · ${last.pair.join(' / ')}</p>
      <p><strong>Place value</strong> · ${describe(last.pair, last.actual)}</p>
      <p><strong>Selected rule</strong> · ${describe(last.pair, last.model)}</p>
      <p>${last.model === null ? 'No rule was specified. Use the place-value comparison to examine this pair.' : last.counterexample ? 'This pair is a counterexample. The selected rule gives a different result.' : 'The rule agrees on this pair. Try another pair to look for a difference.'}</p>
    </div>` : '';
    return `<div class="section-kicker">01 / Counterexample lab</div>
      <h2 tabindex="-1">Put the rule to a test</h2>
      <p class="subtext">${state.rule === 'unsure' ? 'You did not select a rule. Compare a pair by place value, or restart to choose a rule.' : state.rule === 'place' ? 'Test how place value handles different spellings of the same value.' : 'Look for a pair where the selected rule and place value disagree.'}</p>
      <div class="result-box"><span class="small-label">Rule under test</span><strong>${modelLabel}</strong></div>
      <form id="probe-form" class="probe-form">
        <div class="field-title">Enter two decimals</div>
        <div class="input-pair">
          <label>Value A<input name="a" inputmode="decimal" autocomplete="off" value="${escape(pair[0])}" required></label>
          <label>Value B<input name="b" inputmode="decimal" autocomplete="off" value="${escape(pair[1])}" required></label>
        </div>
        <p class="subtext">Use 0. followed by one to four digits.</p>
        <div class="action-row"><button class="primary">Test pair</button><button class="secondary" type="button" data-action="example">Load example</button></div>
        ${error ? `<p class="error" role="alert">${escape(error)}</p>` : ''}
      </form>
      ${result}
      ${last ? '<div class="action-row"><button class="primary" data-action="transfer">Continue to transfer →</button></div>' : ''}`;
  }
  function transferView() {
    const q = D.transfer[state.answers.length];
    const heading = state.pendingAnswer === null ? q.prompt : 'Which reason supports your answer?';
    const options = state.pendingAnswer === null ? q.options : q.reasons;
    return `<div class="section-kicker">02 / Transfer · ${state.answers.length + 1} of ${D.transfer.length}</div>
      <h2 tabindex="-1">${heading}</h2>
      <p class="subtext">${state.pendingAnswer === null ? 'Try this new problem without hints. Results appear after all three.' : 'You chose ' + q.options[state.pendingAnswer] + '. Choose the reason you used.'}</p>
      <div class="transfer-options">${options.map((o, i) => `<button class="secondary" data-action="${state.pendingAnswer === null ? 'answer' : 'reason'}" data-value="${i}">${o}</button>`).join('')}</div>`;
  }
  function doneView() {
    return `<div class="section-kicker">Activity complete</div>
      <h2 tabindex="-1">Your transfer results</h2>
      <p class="subtext">${D.score(state)} of ${D.transfer.length} answers correct · ${D.jointScore(state)} of ${D.transfer.length} answers and reasons correct. A short session cannot establish lasting understanding.</p>
      <ol class="summary-list">${D.transfer.map((q, i) =>
        `<li><strong>${state.answers[i] === q.answer ? 'Answer correct' : 'Answer to review'} · ${state.reasons[i] === q.reasonAnswer ? 'Reason correct' : 'Reason to review'}</strong><br>${q.reason}</li>`).join('')}</ol>
      <div class="action-row"><button class="primary" data-action="export">Download session record</button><button class="secondary" data-action="restart">Try again</button></div>`;
  }
  function placeGrid(pair) {
    const diff = D.firstDifference(...pair);
    const labels = ['Tenths', 'Hundredths', 'Thousandths', '10,000ths'];
    return `<div class="place-grid" aria-label="Place values for ${escape(pair.join(' and '))}">${labels.map((label, i) =>
      `<div class="place-cell ${i === diff ? 'diff' : ''}"><small>${label}</small><b>${D.digits(pair[0])[i]}</b><b>${D.digits(pair[1])[i]}</b></div>`).join('')}</div>
      <p class="subtext">${diff < 0 ? 'All places match. The values are equal.' : 'The highlighted place is the first difference.'}</p>`;
  }
  function sideView() {
    const head = '<div class="section-kicker">Field notes</div><h3>Reasoning diagnostic</h3>';
    if (state.stage === 'transfer') return head + '<div class="tag">Independent check</div><p>Answer each new problem and select your reason. Feedback returns after the final item.</p>';
    if (state.stage === 'predict') {
      const p = draft.prediction === null ? 'Awaiting prediction' : describe(D.initial, draft.prediction);
      const r = draft.rule ? D.rules[draft.rule].label : 'Awaiting rule choice';
      return head + `<div class="tag">Evidence pending</div>
        <p>One answer can fit several rules. Your stated rule gives us a claim to test.</p>
        <ul class="evidence"><li><span class="small-label">Prediction</span>${p}</li>
        <li><span class="small-label">Reasoning claim</span>${r}</li>
        <li><span class="small-label">Next evidence</span>A pair that could separate the shortcut from place value.</li></ul>`;
    }
    const d = state.diagnosis;
    let label, note;
    if (state.rule === 'unsure') {
      label = 'Rule uncertain'; note = d.explanation;
    } else if (!d.matches) {
      label = 'Claim and answer differ';
      note = `Your stated rule predicts ${describe(D.initial, d.model).toLowerCase()}. Your answer predicts something else, so this rule may not explain your choice.`;
    } else if (state.rule === 'place') {
      label = 'Consistent with place value'; note = d.explanation;
    } else if (d.correct) {
      label = 'Correct answer, fragile rule'; note = d.explanation;
    } else {
      label = 'Possible shortcut'; note = d.explanation;
    }
    const shown = state.probes.at(-1)?.pair || D.initial;
    return head + `<div class="tag ${state.rule === 'place' && d.matches ? 'good' : 'warn'}">${label}</div>
      <p>${note}</p>
      <ul class="evidence"><li><span class="small-label">Your prediction</span>${describe(D.initial, state.prediction)}</li>
      <li><span class="small-label">Place-value result</span>${describe(D.initial, d.actual)}</li></ul>
      <div class="note"><p><strong>${shown.join(' and ')}</strong></p>
      ${placeGrid(shown)}</div>
      <p class="subtext">This diagnosis describes a possible rule. One response cannot establish what you were thinking.</p>`;
  }
  function render() {
    progress();
    work.innerHTML = ({ predict: predictView, probe: probeView, transfer: transferView, done: doneView })[state.stage]();
    diagnostic.innerHTML = sideView();
  }
  function restart() {
    state = D.create(); draft = { prediction: null, rule: null }; pair = [...D.initial]; error = '';
    render(); work.querySelector('h2')?.focus();
  }
  work.addEventListener('change', e => {
    if (state.stage !== 'predict' || !e.target.matches('input[type=radio]')) return;
    if (e.target.name === 'prediction') draft.prediction = Number(e.target.value);
    if (e.target.name === 'rule') draft.rule = e.target.value;
    document.getElementById('inspect').disabled = draft.prediction === null || !draft.rule;
    diagnostic.innerHTML = sideView();
  });
  work.addEventListener('input', e => {
    if (state.stage === 'probe' && (e.target.name === 'a' || e.target.name === 'b')) pair[e.target.name === 'a' ? 0 : 1] = e.target.value;
  });
  work.addEventListener('submit', e => {
    e.preventDefault();
    if (e.target.id === 'predict-form' && draft.prediction !== null && draft.rule)
      send({ type: 'PREDICT', ...draft });
    if (e.target.id === 'probe-form') {
      pair = pair.map(x => x.trim());
      try {
        send({ type: 'PROBE', a: pair[0], b: pair[1] });
        document.getElementById('probe-result')?.focus();
      }
      catch (err) { error = err.message; render(); work.querySelector('input')?.focus(); }
    }
  });
  work.addEventListener('click', e => {
    const button = e.target.closest('[data-action]');
    if (!button) return;
    const action = button.dataset.action;
    if (action === 'example') { pair = [...D.examples[state.rule]]; error = ''; render(); work.querySelector('input')?.focus(); }
    if (action === 'transfer') send({ type: 'TRANSFER' });
    if (action === 'answer') {
      send({ type: 'ANSWER', answer: Number(button.dataset.value) });
      work.querySelector('h2')?.focus();
    }
    if (action === 'reason') {
      send({ type: 'REASON', reason: Number(button.dataset.value) });
      work.querySelector('h2')?.focus();
    }
    if (action === 'restart') restart();
    if (action === 'export') {
      const blob = new Blob([JSON.stringify(D.record(state), null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a'); link.href = url; link.download = 'ghost-rule-session.json'; link.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    }
  });
  document.getElementById('restart').addEventListener('click', restart);
  render();
})();
