# Development log

[Watch the original demo](https://arekusumt.github.io/autopiano/) · [Read the method](METHOD.md) · [Run the checks](README.md#reproduce-the-result)

## Contact · Which of these touches are notes?

![Eight seconds of Bach. 39 attacks were played. The current tracker finds 34 and adds 19 false ones. The new detector finds 38 and adds 2.](research/contact/docs/eight-seconds.svg)

The contact tracker described further down plays notes I never meant and loses quiet ones. A second detector now weighs what the camera sees against what the microphone hears. I kept the eleven excerpts of session 02 aside, froze the code and ran both detectors on them once.

**The share of attacks found and placed within 50 ms, balanced against false ones, rose from 74 % to 96 % (F1).** If the current tracker also demands a knock before it plays, it reaches 85 %. In the pause between bars four and five of Bach, with both hands in view, the current tracker played three notes. The new detector stayed silent.

Two results went against me. In a quiet room the microphone alone does slightly better, at 98 %. And I still cannot say how often a resting hand triggers a note, because my hands were in view for only nine seconds between excerpts. The next recording is designed to measure that.

The detector also corrected me. It played five notes where I had marked rest. Two of them were the opening of the first Bach, which I had marked almost a second late.

Then I labelled 44 moments without knowing which detector they came from. In seven of the eight false notes sampled from the current tracker, my finger was lifting. From above, a finger that strikes gets shorter and one that lifts gets longer. Teaching that rule to the current tracker cut its false notes from 513 to 124, but it also lost more quiet ones. It stays switched off until I have heard both.

The labels also set the next problem. The new detector finds the moment and the hand, but it named the finger I had confirmed in only 7 of 11 strikes.

[Method, failures and full table](research/contact/README.md) · [Try both detectors in your browser](https://arekusumt.github.io/autopiano/research/contact/)

## Session 02 · What happens when I stop playing?

In the fourth bar of Bach I kept my hands almost still. There were **3.69 seconds between the last tap and the next one**. A score player can carry on through that gap. An instrument has to wait for me.

I recorded eleven excerpts in one continuous session. I marked their boundaries by hand and kept the four original performances as the entire reference library. Here is what happened when I ran the same two-piece matcher on the new recording.

| Performance | Original rule | Revised rule | Revised, video only |
|---|---:|---:|---:|
| Bach at my usual tempo | 3.3 s | 5.4 s | 5.4 s |
| Bach, faster | 3.6 s | 5.4 s | 5.4 s |
| Bach, with a pause | 4.5 s | 6.6 s | 6.6 s |
| Liszt, cantabile | 4.8 s | 6.9 s | 6.9 s |
| Liszt, rubato | 11.4 s | 11.4 s | 11.7 s |
| Liszt, wider dynamics | Undecided | 7.5 s | 9.3 s |
| Scriabin, Poème Op. 32 No. 1 | Undecided | Undecided | Undecided |
| Improvisation | Undecided | Undecided | Undecided |
| Chopin, Étude Op. 10 No. 2 | **Incorrectly identified as Liszt at 3.6 s** | Undecided | Undecided |
| Beethoven, Für Elise | Undecided | Undecided | Undecided |
| Chopin, Étude Op. 10 No. 4 | Undecided | Undecided | Undecided |

Times measure the amount of recorded input before a decision, including preparation. The last clip lasted 4.9 seconds. The revised rule needs at least 5.4 seconds, so that last abstention tells us nothing about discrimination.

### The mistake that changed the matcher

The original matcher accepted a single close Liszt reference for Chopin. Tightening the distance threshold removed that error but still missed the most emphatic Liszt. I added a second route for cases where two takes of the same piece both beat the nearest rival by a substantial margin. This costs a few seconds of listening in the easier cases. The [revised decision rule](src/cautious.js) runs alongside the original experiment so the comparison stays reproducible.

**I tuned the rule on this session.** The six correct in-library decisions are a development result. I also moved each cut half a second in either direction and the decisions stayed the same. A fresh recording in an unknown order is the next test. The additional openings were labelled after the experiment. They are single examples in a separate local collection.

### Listening to the timing

The two uninterrupted Bach readings averaged about 75 and 99 quarter notes per minute. In the Liszt recordings, the difference between the 90th and 10th percentiles of tap levels grew from 25.0 to 32.2 to 39.4 dB. These are microphone measurements. I cannot infer an exact piano hammer velocity from them.

On listening back to a 51-second edit I noticed that some attacks sounded late. Matching the lengths of the audio and video streams was insufficient. I revisited the weak taps, allowed the first Liszt bass note to precede the melody in two readings, and placed the review audio on the same media timeline as the picture. The score still supplies pitches and some timing anchors are manual.

### A lifted finger can fool a camera

Try tapping your middle finger and watching the ring finger. A change of direction alone can look like an attack. The [contact detector](src/contact.js) subtracts shared motion across the fingers, checks the direction of the approach and remembers which fingers are already held. In confirmation mode it also requires a nearby microphone transient. A single transient cannot be reused for a second attack.

I replayed four previous recordings with 20 Hz landmarks and short audio windows. The comparison pairs a detected onset with at most one annotated score time within 90 ms. Chords count once. The reference times were prepared with the help of the same recordings, so they are only an alignment proxy.

| Detector | Detected onsets | Paired with a reference time out of 640 | Outside the playing interval |
|---|---:|---:|---:|
| Previous | 620 | 475 | 40 |
| Revised, visual fallback | 597 | 427 | 31 |
| Revised, tap required | 321 | 290 | 12 |

The conservative setting loses many quiet attacks. A lower count outside the playing interval alone cannot establish that the detector recognises intent. The next recording should include silent lifts, a resting palm, genuine soft repeats and a neighbouring finger moving involuntarily during a real attack.

[Next experiment and evaluation criteria](EXPERIMENTS.md)

### Reproducibility

Run `node test/run.mjs` to check the original four holdouts, the cautious variant and synthetic rest, lift, repeated-note and microphone timing cases. The public browser still runs the original four-take experiment. The longer recording, its landmarks and the revised edit remain local. The table above documents that experiment and cannot be regenerated from the four public takes alone.
