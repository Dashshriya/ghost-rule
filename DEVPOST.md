# Ghost Rule

## The failure I noticed

A learner can choose 0.8 over 0.45 and get the point for the wrong reason. If their rule is “the shorter decimal wins,” the answer looks good until they meet 0.2 and 0.81. I wanted to make that gap visible while the learner could still test the idea.

## Why the usual quiz misses it

A score tells me which choices matched the key. It leaves me guessing about the rule that produced them. Even a learner who can follow a familiar procedure may struggle when the question changes.

## How it works

I ask for a prediction and the rule the learner used. The lab checks that claim against a small set of explicit rules. Then the learner can enter a pair of decimals or load an example and see where the rule and place value disagree. A place-value grid shows the first differing digit. Three new problems ask for an answer and a reason before showing the results.

The comparison engine uses integers scaled to 10,000, so the same inputs always give the same result. I keep the session in the page and offer a local JSON download for a study facilitator. There is no account or language model in the loop.

## What broke and what I would test next

My first version tried to name a ghost from the pattern of answers. A learner could be right for the wrong reason, and a short answer pattern could fit more than one rule. I changed the diagnostic to treat the learner's stated rule as a claim and added a way to report uncertainty.

I have tested the code paths and walked through the demo in a browser. I have not run a learner study. Next I would compare the lab with time-matched practice, score explanations on unseen items, and check again a week later. I would also watch for learners who can select a reason without being able to explain it themselves.
