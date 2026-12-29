# Evaluation plan

## Question and design

Does prediction plus counterexample testing improve decimal transfer more than matched practice with answer feedback? Recruit roughly 24–40 learners who have begun decimal place value. Obtain the appropriate school and participant permissions before collecting data. Randomly assign learners within a class to the lab or to a time-matched worksheet with the same practice content and worked answers. Keep facilitator instructions and time available consistent. This is a feasibility pilot, with limited precision for group comparisons.

## Measures

Give an independent pretest and posttest without hints or feedback. Counterbalance forms A and B across learners and use the opposite form at posttest. Keep all assessment items out of the practice set. Each item asks for an answer and a short explanation. The examples below are proposed items and should be checked for comparable difficulty in a pilot.

| Construct | Form A | Form B | Scoring key |
| --- | --- | --- | --- |
| Unequal lengths | Greater of 0.9 and 0.62 | Greater of 0.7 and 0.53 | 0.9 / 0.7, with tenths reasoning |
| Shared tenths | Greater of 0.284 and 0.28 | Greater of 0.346 and 0.34 | 0.284 / 0.346, with thousandths reasoning |
| Equivalence | Compare 0.30 and 0.3 | Compare 0.70 and 0.7 | Equal, with trailing-zero reasoning |
| Interval | Which of 0.28, 0.305, 0.41 is between 0.3 and 0.4? | Which of 0.48, 0.507, 0.61 is between 0.5 and 0.6? | 0.305 / 0.507, with bounds reasoning |

Score each answer 0 or 1. Score explanations separately as 1 when they identify the relevant place value, equivalence, or interval bounds and apply it correctly, otherwise 0. A joint score requires both. Have two reviewers independently score a subset of explanations, resolve disagreements, and report agreement. Record missing responses separately.

**Misconception resolution rate** is the proportion of learners with a consistent pretest shortcut who give correct answers and place-value explanations on both posttest items that challenge that shortcut. Classify a shortcut only when at least two relevant pretest responses and their explanations support it. Report ambiguous cases and the eligible denominator. The four-item forms may not identify every shortcut, so add targeted probes for tenths-only reasoning if that subgroup is of interest.

**Time to insight** is a process measure. In a facilitated subset, start the clock when the learner sees the diagnostic and stop when they correctly explain the place-value distinction and solve a fresh probe without help. Mark learners who never do so as not observed within the session. The app's time to first counterexample is a weaker proxy and can be shortened by loading an example. Do not report it as proof of insight.

## Analysis

Report pre/post joint scores and individual changes by group, with sample sizes, missingness, and uncertainty intervals where feasible. Compare posttest scores accounting for baseline and report the size and uncertainty of the difference. Report resolution rates with denominators and summarize time-to-insight observations. If possible, repeat a new transfer form after one week. Avoid claims of efficacy from a small convenience sample.

The app exports an optional local JSON record with the stated rule, probes, transfer answers and reasons, and elapsed times. It contains no learner name. Use a separate study ID if linking sessions, store records according to the study plan, and collect only with permission. The app's embedded transfer items are practice evidence and should not replace the independent posttest.

## Three limitations

1. A selected rule can be a guess or a post-hoc explanation. The diagnostic is a hypothesis and needs independent evidence.
2. The model covers only decimals from 0 to 0.9999 and a small set of shortcuts. It can miss mixed strategies and cannot generalize to negative numbers or values above one.
3. A loaded counterexample and multiple-choice reasons can be recognized without understanding. The immediate transfer check can overestimate retention and should be followed by an unprompted delayed task.
