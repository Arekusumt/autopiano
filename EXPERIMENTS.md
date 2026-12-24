# Experiment plan · Can a resting hand stay silent?

**Research question**. Can we remove unintended attacks while preserving a pianist’s quietest intentional notes?

## First comparison

1. Keep the existing detector and the library of reference performances fixed. Start from the baseline in [the development log](DEVELOPMENT.md).
2. Compare motion alone, microphone onset alone, and fused evidence. Report whether each algorithm can run causally and how long it waits before committing.
3. Include a still hand, isolated lift, return to rest, wrist shift, repeated pitch, held chord, soft scale, accented note and a tap with a neighbouring finger lifting.
4. Record the ground truth independently. Count chord onsets once. Annotate individual fingers only where contact can be verified. Use a held-out session and record uncertainty for ambiguous frames.
5. For each condition, report precision, recall, false attacks per minute of rest, missed quiet attacks, duplicate attacks, median signed and absolute timing error, and the 95th percentile of absolute error. Include counts and matching tolerance. Report capture latency separately from the error in aligning a finished recording.

## Engineering handoff

The reference implementation is [src/contact.js](src/contact.js). Call `update(hands, seconds, peak, sensitivity, requireTap)` once per observed frame. The method returns attacks, releases, per-finger state and a transient flag. The peak is the maximum absolute high-passed microphone amplitude since the last frame. Seconds must increase monotonically.

Experiment in a separate repository, [autopiano-contact](https://github.com/Arekusumt/autopiano-contact). Keep the original browser demo and baseline unchanged so that reviewers can reproduce both. Start by running `node test/run.mjs`. Include a single command for the new experiment, synthetic fixtures and a before/after table. Keep recordings, landmarks and machine-specific paths outside the public tree.

## Audition

Use the same piano samples, gain and pedal in both versions. Compare one variable at a time. Include a failure alongside a successful example. The pianist should be able to switch without losing the position in the phrase.

A promising target is fewer than one unintended onset per minute of rest and a median absolute error below 30 ms on independently annotated audio. These are targets. Ten video samples per second cannot establish this timing accuracy on their own. A reduction in false positives at the cost of most quiet notes is a trade-off to report.
