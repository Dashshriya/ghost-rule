# Ghost Rule

A two-step decimal reasoning lab for ConstructEd 2026. A learner predicts which decimal is greater, states the rule used, and tests that rule against a pair of decimals. Three new problems then ask for both an answer and a reason.

## Run

Open `index.html` in a modern browser. Keep `styles.css`, `engine.js`, and `app.js` beside it. No login, build, server, or network connection is required.

For a local server, run `python -m http.server 8765 --bind 127.0.0.1` in this folder and open `http://127.0.0.1:8765/`.

Run `node test.js` to check the comparison model, shortcut rules, state transitions, scoring, and timing.

## Files

- `index.html`, `styles.css`, `app.js` provide the responsive notebook interface.
- `engine.js` holds the rule taxonomy, decimal arithmetic, probe logic, transfer items, and state transitions.
- `PEDAGOGY.md` explains the learning failure and design choice with sources.
- `EVALUATION.md` gives a pilot study plan, scoring rules, and limitations.
- `DEVPOST.md` contains the submission draft.

## Demo path

Choose **0.8** and **The decimal with fewer digits is larger**, then inspect the reasoning. Load the example in the counterexample lab and test it. Continue to the three transfer items and select a reason after each answer. The results distinguish answer accuracy from answer-and-reason accuracy.

The diagnostic uses the learner's stated rule as a hypothesis. It can report a mismatch or uncertainty. It does not infer a hidden mental state from one answer. Supported inputs run from 0.0 to 0.9999. The model compares integers scaled to 10,000 to avoid floating-point rounding in the rule checks.

The session exists in memory until restart or reload. The final button downloads a JSON record locally. The page sends no learner responses to a server. The old `#control` route was removed because it did not provide a matched comparison condition. The proposed study uses a separately administered, time-matched control.
